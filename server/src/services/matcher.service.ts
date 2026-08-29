import {
  DiscrepancyType,
  NormalizedTransaction,
  ReconciliationItem,
  ReconciliationResponse,
  ReconciliationSummary,
  ScoreBreakdown
} from '../types/transaction.types';
import { getDayDifference } from '../utils/dateUtils';

export interface MatchOptions {
  toleranceAmount?: number; // allowed amount difference (default 0 for exact)
  dateToleranceDays?: number; // days difference tolerance for date (default 1)
}

/**
 * Main reconciliation matching engine.
 */
export function reconcileTransactions(
  bankTransactions: NormalizedTransaction[],
  internalTransactions: NormalizedTransaction[],
  options: MatchOptions = {}
): ReconciliationResponse {
  const startTime = Date.now();
  const dateToleranceDays = options.dateToleranceDays ?? 1;

  const results: ReconciliationItem[] = [];
  const matchedBankIds = new Set<string>();
  const matchedInternalIds = new Set<string>();

  // 1. Detect Duplicates within Bank Dataset
  const bankDuplicateMap = new Map<string, NormalizedTransaction[]>();
  bankTransactions.forEach((tx) => {
    const key = tx.normalizedReference || `${tx.normalizedAmount}_${tx.normalizedDate}_${tx.normalizedTransactionId}`;
    if (!bankDuplicateMap.has(key)) {
      bankDuplicateMap.set(key, []);
    }
    bankDuplicateMap.get(key)!.push(tx);
  });

  const duplicateBankTxIds = new Set<string>();
  bankDuplicateMap.forEach((txList, key) => {
    if (txList.length > 1 && key.length > 0) {
      // First is primary, subsequent are duplicates
      for (let i = 1; i < txList.length; i++) {
        const dup = txList[i];
        duplicateBankTxIds.add(dup.id);
        results.push({
          id: `dup_bank_${dup.id}`,
          status: 'DUPLICATE',
          confidenceScore: 100,
          reason: 'Duplicate Bank Transaction',
          explanation: `Duplicate record detected in Bank statement sharing reference '${dup.rawReference || dup.rawTransactionId}' with transaction #${txList[0].rowIndex}.`,
          bankTransaction: dup,
          duplicateOfId: txList[0].id,
          createdAt: new Date().toISOString()
        });
      }
    }
  });

  // 2. Detect Duplicates within Internal Dataset
  const internalDuplicateMap = new Map<string, NormalizedTransaction[]>();
  internalTransactions.forEach((tx) => {
    const key = tx.normalizedReference || `${tx.normalizedAmount}_${tx.normalizedDate}_${tx.normalizedTransactionId}`;
    if (!internalDuplicateMap.has(key)) {
      internalDuplicateMap.set(key, []);
    }
    internalDuplicateMap.get(key)!.push(tx);
  });

  const duplicateInternalTxIds = new Set<string>();
  internalDuplicateMap.forEach((txList, key) => {
    if (txList.length > 1 && key.length > 0) {
      for (let i = 1; i < txList.length; i++) {
        const dup = txList[i];
        duplicateInternalTxIds.add(dup.id);
        results.push({
          id: `dup_internal_${dup.id}`,
          status: 'DUPLICATE',
          confidenceScore: 100,
          reason: 'Duplicate Internal Record',
          explanation: `Duplicate record detected in Internal ledger sharing reference '${dup.rawReference || dup.rawTransactionId}' with entry #${txList[0].rowIndex}.`,
          internalTransaction: dup,
          duplicateOfId: txList[0].id,
          createdAt: new Date().toISOString()
        });
      }
    }
  });

  // Filter out duplicates for matching engine candidates
  const eligibleBank = bankTransactions.filter((tx) => !duplicateBankTxIds.has(tx.id));
  const eligibleInternal = internalTransactions.filter((tx) => !duplicateInternalTxIds.has(tx.id));

  // Build lookup index for internal transactions by Reference
  const internalByRef = new Map<string, NormalizedTransaction[]>();
  eligibleInternal.forEach((tx) => {
    if (tx.normalizedReference) {
      if (!internalByRef.has(tx.normalizedReference)) {
        internalByRef.set(tx.normalizedReference, []);
      }
      internalByRef.get(tx.normalizedReference)!.push(tx);
    }
  });

  // PASS 1: Exact Reference Match
  eligibleBank.forEach((bankTx) => {
    if (matchedBankIds.has(bankTx.id)) return;
    if (!bankTx.normalizedReference) return;

    const candidates = internalByRef.get(bankTx.normalizedReference);
    if (!candidates || candidates.length === 0) return;

    // Find best candidate among available
    const available = candidates.filter((c) => !matchedInternalIds.has(c.id));
    if (available.length === 0) return;

    // Prefer exact amount & closest date
    let bestCandidate: NormalizedTransaction = available[0];
    let bestCandidateScore = -1;
    let bestBreakdown: ScoreBreakdown = { referenceScore: 50, amountScore: 0, dateScore: 0, txIdScore: 0, totalScore: 50 };

    for (const internalTx of available) {
      const breakdown = calculateMatchScore(bankTx, internalTx, true);
      if (breakdown.totalScore > bestCandidateScore) {
        bestCandidateScore = breakdown.totalScore;
        bestCandidate = internalTx;
        bestBreakdown = breakdown;
      }
    }

    // Determine status
    const isAmountEqual = Math.abs(bankTx.normalizedAmount - bestCandidate.normalizedAmount) < 0.001;
    let status: DiscrepancyType;
    let reason: string;
    let explanation: string;

    if (!isAmountEqual) {
      status = 'AMOUNT_MISMATCH';
      reason = 'Amount Discrepancy on Matching Reference';
      explanation = `Reference ID '${bankTx.rawReference}' matched, but amounts differ. Bank: ₹${bankTx.normalizedAmount.toLocaleString('en-IN')}, Internal: ₹${bestCandidate.normalizedAmount.toLocaleString('en-IN')}.`;
    } else if (bestCandidateScore >= 90) {
      status = 'MATCHED';
      reason = 'Exact Reference & Amount Match';
      explanation = `Fully verified match with identical reference ID (${bankTx.rawReference}), amount (₹${bankTx.normalizedAmount}), and matching date.`;
    } else if (bestCandidateScore >= 60) {
      status = 'REVIEW';
      reason = 'Reference Match with Date Variance';
      explanation = `Reference ID and amount matched, but settlement date differs by ${getDayDifference(bankTx.normalizedDate, bestCandidate.normalizedDate)} day(s). Requires supervisor review.`;
    } else {
      status = 'REVIEW';
      reason = 'Partial Match on Reference';
      explanation = `Reference ID matched, but additional metadata requires manual confirmation.`;
    }

    matchedBankIds.add(bankTx.id);
    matchedInternalIds.add(bestCandidate.id);

    results.push({
      id: `match_ref_${bankTx.id}_${bestCandidate.id}`,
      status,
      confidenceScore: bestCandidateScore,
      scoreBreakdown: bestBreakdown,
      reason,
      explanation,
      bankTransaction: bankTx,
      internalTransaction: bestCandidate,
      createdAt: new Date().toISOString()
    });
  });

  // PASS 2: Transaction ID Match (for cases where reference was missing or mapped to tx_id)
  const internalByTxId = new Map<string, NormalizedTransaction[]>();
  eligibleInternal.forEach((tx) => {
    if (!matchedInternalIds.has(tx.id) && tx.normalizedTransactionId) {
      if (!internalByTxId.has(tx.normalizedTransactionId)) {
        internalByTxId.set(tx.normalizedTransactionId, []);
      }
      internalByTxId.get(tx.normalizedTransactionId)!.push(tx);
    }
  });

  eligibleBank.forEach((bankTx) => {
    if (matchedBankIds.has(bankTx.id)) return;
    if (!bankTx.normalizedTransactionId) return;

    const candidates = internalByTxId.get(bankTx.normalizedTransactionId);
    if (!candidates || candidates.length === 0) return;

    const available = candidates.filter((c) => !matchedInternalIds.has(c.id));
    if (available.length === 0) return;

    const internalTx = available[0];
    const isAmountEqual = Math.abs(bankTx.normalizedAmount - internalTx.normalizedAmount) < 0.001;
    const breakdown = calculateMatchScore(bankTx, internalTx, false, true);

    let status: DiscrepancyType;
    let reason: string;
    let explanation: string;

    if (!isAmountEqual) {
      status = 'AMOUNT_MISMATCH';
      reason = 'Amount Discrepancy on Matching Transaction ID';
      explanation = `Transaction ID '${bankTx.rawTransactionId}' matched, but amounts differ. Bank: ₹${bankTx.normalizedAmount}, Internal: ₹${internalTx.normalizedAmount}.`;
    } else if (breakdown.totalScore >= 90) {
      status = 'MATCHED';
      reason = 'Transaction ID & Amount Match';
      explanation = `Matched on Transaction ID '${bankTx.rawTransactionId}' and exact amount.`;
    } else {
      status = 'REVIEW';
      reason = 'Transaction ID Match (Potential Review)';
      explanation = `Matched on Transaction ID '${bankTx.rawTransactionId}', but date or reference is not identical.`;
    }

    matchedBankIds.add(bankTx.id);
    matchedInternalIds.add(internalTx.id);

    results.push({
      id: `match_tx_${bankTx.id}_${internalTx.id}`,
      status,
      confidenceScore: breakdown.totalScore,
      scoreBreakdown: breakdown,
      reason,
      explanation,
      bankTransaction: bankTx,
      internalTransaction: internalTx,
      createdAt: new Date().toISOString()
    });
  });

  // PASS 3: Fuzzy / Amount + Date Matching for remaining unmatched records
  const remainingInternal = eligibleInternal.filter((tx) => !matchedInternalIds.has(tx.id));
  const internalByAmountDate = new Map<string, NormalizedTransaction[]>();

  remainingInternal.forEach((tx) => {
    const key = `${tx.normalizedAmount}_${tx.normalizedDate}`;
    if (!internalByAmountDate.has(key)) {
      internalByAmountDate.set(key, []);
    }
    internalByAmountDate.get(key)!.push(tx);
  });

  eligibleBank.forEach((bankTx) => {
    if (matchedBankIds.has(bankTx.id)) return;

    const exactKey = `${bankTx.normalizedAmount}_${bankTx.normalizedDate}`;
    const candidates = internalByAmountDate.get(exactKey);

    if (candidates && candidates.length > 0) {
      const available = candidates.filter((c) => !matchedInternalIds.has(c.id));
      if (available.length > 0) {
        const internalTx = available[0];
        const breakdown: ScoreBreakdown = {
          referenceScore: 10,
          amountScore: 30,
          dateScore: 20,
          txIdScore: 5,
          totalScore: 65
        };

        matchedBankIds.add(bankTx.id);
        matchedInternalIds.add(internalTx.id);

        results.push({
          id: `match_fuzzy_${bankTx.id}_${internalTx.id}`,
          status: 'REVIEW',
          confidenceScore: 65,
          scoreBreakdown: breakdown,
          reason: 'Amount & Date Match (Unverified Reference)',
          explanation: `Exact amount (₹${bankTx.normalizedAmount}) and transaction date (${bankTx.normalizedDate}) match, but reference numbers differ ('${bankTx.rawReference}' vs '${internalTx.rawReference}'). Manual review required.`,
          bankTransaction: bankTx,
          internalTransaction: internalTx,
          createdAt: new Date().toISOString()
        });
      }
    }
  });

  // PASS 4: Unmatched Bank Transactions -> MISSING_INTERNAL
  bankTransactions.forEach((bankTx) => {
    if (duplicateBankTxIds.has(bankTx.id)) return;
    if (!matchedBankIds.has(bankTx.id)) {
      results.push({
        id: `missing_internal_${bankTx.id}`,
        status: 'MISSING_INTERNAL',
        confidenceScore: 0,
        reason: 'Missing from Internal Records',
        explanation: `Transaction of ₹${bankTx.normalizedAmount} with ref '${bankTx.rawReference || bankTx.rawTransactionId}' exists on Bank/UPI statement on ${bankTx.rawDate || 'unknown date'} but has no corresponding internal business ledger entry.`,
        bankTransaction: bankTx,
        createdAt: new Date().toISOString()
      });
    }
  });

  // PASS 5: Unmatched Internal Transactions -> MISSING_BANK
  internalTransactions.forEach((internalTx) => {
    if (duplicateInternalTxIds.has(internalTx.id)) return;
    if (!matchedInternalIds.has(internalTx.id)) {
      results.push({
        id: `missing_bank_${internalTx.id}`,
        status: 'MISSING_BANK',
        confidenceScore: 0,
        reason: 'Missing from Bank / UPI Statement',
        explanation: `Internal order/ledger record #${internalTx.rawTransactionId} for ₹${internalTx.normalizedAmount} on ${internalTx.rawDate} was not found in Bank/UPI transaction settlement records. Payment may have failed or remained unsettled.`,
        internalTransaction: internalTx,
        createdAt: new Date().toISOString()
      });
    }
  });

  // Calculate Summary Metrics
  const summary: ReconciliationSummary = {
    totalBankTransactions: bankTransactions.length,
    totalInternalTransactions: internalTransactions.length,
    totalProcessed: results.length,
    matched: 0,
    review: 0,
    missingInternal: 0,
    missingBank: 0,
    amountMismatch: 0,
    duplicates: 0,
    totalBankVolume: 0,
    totalInternalVolume: 0,
    matchedVolume: 0,
    discrepancyVolume: 0
  };

  bankTransactions.forEach((tx) => {
    summary.totalBankVolume += tx.normalizedAmount || 0;
  });
  internalTransactions.forEach((tx) => {
    summary.totalInternalVolume += tx.normalizedAmount || 0;
  });

  results.forEach((item) => {
    switch (item.status) {
      case 'MATCHED':
        summary.matched++;
        summary.matchedVolume += item.bankTransaction?.normalizedAmount || item.internalTransaction?.normalizedAmount || 0;
        break;
      case 'REVIEW':
        summary.review++;
        summary.discrepancyVolume += item.bankTransaction?.normalizedAmount || item.internalTransaction?.normalizedAmount || 0;
        break;
      case 'MISSING_INTERNAL':
        summary.missingInternal++;
        summary.discrepancyVolume += item.bankTransaction?.normalizedAmount || 0;
        break;
      case 'MISSING_BANK':
        summary.missingBank++;
        summary.discrepancyVolume += item.internalTransaction?.normalizedAmount || 0;
        break;
      case 'AMOUNT_MISMATCH':
        summary.amountMismatch++;
        summary.discrepancyVolume += Math.abs(
          (item.bankTransaction?.normalizedAmount || 0) - (item.internalTransaction?.normalizedAmount || 0)
        );
        break;
      case 'DUPLICATE':
        summary.duplicates++;
        summary.discrepancyVolume += item.bankTransaction?.normalizedAmount || item.internalTransaction?.normalizedAmount || 0;
        break;
    }
  });

  // Round summary volumes
  summary.totalBankVolume = Math.round(summary.totalBankVolume * 100) / 100;
  summary.totalInternalVolume = Math.round(summary.totalInternalVolume * 100) / 100;
  summary.matchedVolume = Math.round(summary.matchedVolume * 100) / 100;
  summary.discrepancyVolume = Math.round(summary.discrepancyVolume * 100) / 100;

  return {
    summary,
    results,
    meta: {
      processedAt: new Date().toISOString(),
      processingTimeMs: Date.now() - startTime
    }
  };
}

/**
 * Calculates score breakdown between a bank and internal transaction.
 */
function calculateMatchScore(
  bank: NormalizedTransaction,
  internal: NormalizedTransaction,
  isRefMatch: boolean = false,
  isTxIdMatch: boolean = false
): ScoreBreakdown {
  let referenceScore = 0;
  let amountScore = 0;
  let dateScore = 0;
  let txIdScore = 0;

  // 1. Reference matching (up to 50 pts)
  if (isRefMatch || (bank.normalizedReference && bank.normalizedReference === internal.normalizedReference)) {
    referenceScore = 50;
  } else if (
    bank.normalizedReference &&
    internal.normalizedReference &&
    (bank.normalizedReference.includes(internal.normalizedReference) ||
      internal.normalizedReference.includes(bank.normalizedReference))
  ) {
    referenceScore = 30;
  }

  // 2. Amount matching (up to 30 pts)
  const amountDiff = Math.abs(bank.normalizedAmount - internal.normalizedAmount);
  if (amountDiff < 0.001) {
    amountScore = 30;
  } else if (amountDiff <= 1.0) {
    amountScore = 15; // minor rounding difference
  } else {
    amountScore = 0;
  }

  // 3. Date matching (up to 20 pts)
  if (bank.normalizedDate && internal.normalizedDate) {
    const dayDiff = getDayDifference(bank.normalizedDate, internal.normalizedDate);
    if (dayDiff === 0) {
      dateScore = 20;
    } else if (dayDiff === 1) {
      dateScore = 10;
    } else if (dayDiff <= 3) {
      dateScore = 5;
    } else {
      dateScore = 0;
    }
  }

  // 4. TxID matching (bonus / alternative if reference was absent)
  if (isTxIdMatch || (bank.normalizedTransactionId && bank.normalizedTransactionId === internal.normalizedTransactionId)) {
    txIdScore = 40;
  }

  // Compute total capped at 100
  const rawTotal = referenceScore + amountScore + dateScore + (referenceScore === 0 ? txIdScore : 0);
  const totalScore = Math.min(100, rawTotal);

  return {
    referenceScore,
    amountScore,
    dateScore,
    txIdScore,
    totalScore
  };
}
