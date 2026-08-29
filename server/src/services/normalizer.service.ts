import { NormalizedTransaction, RawTransactionRow, TransactionSource } from '../types/transaction.types';
import { normalizeDate } from '../utils/dateUtils';

/**
 * Normalizes amount string/number to clean numeric float with 2 decimals.
 */
export function normalizeAmount(amountVal: any): { amount: number; valid: boolean; raw: string } {
  if (amountVal === undefined || amountVal === null) {
    return { amount: 0, valid: false, raw: '' };
  }

  const raw = String(amountVal).trim();
  if (!raw) {
    return { amount: 0, valid: false, raw: '' };
  }

  // Remove currency symbols (₹, $, €, £, Rs, INR, etc.), commas, and extra whitespace
  const sanitized = raw
    .replace(/[₹$€£,]/g, '')
    .replace(/\b(INR|Rs\.?|USD|EUR)\b/gi, '')
    .replace(/\s+/g, '')
    .trim();

  const num = parseFloat(sanitized);
  if (isNaN(num)) {
    return { amount: 0, valid: false, raw };
  }

  // Round to 2 decimal places
  const rounded = Math.round(num * 100) / 100;
  return { amount: rounded, valid: true, raw };
}

/**
 * Normalizes reference IDs (UPI Ref / RRN / UTR).
 */
export function normalizeReference(ref: any): string {
  if (ref === undefined || ref === null) return '';
  return String(ref)
    .trim()
    .toUpperCase()
    .replace(/^#+/, '') // remove leading hashtags if any
    .replace(/\s+/g, '');
}

/**
 * Normalizes transaction IDs.
 */
export function normalizeTransactionId(txId: any): string {
  if (txId === undefined || txId === null) return '';
  return String(txId).trim().toUpperCase();
}

/**
 * Normalizes status string.
 */
export function normalizeStatus(status: any): string {
  if (!status) return 'SUCCESS';
  const s = String(status).trim().toUpperCase();
  if (s.includes('SUCCESS') || s.includes('COMPLETED') || s.includes('SETTLED') || s.includes('PAID')) {
    return 'SUCCESS';
  }
  if (s.includes('FAIL') || s.includes('DECLINED') || s.includes('REJECTED')) {
    return 'FAILED';
  }
  if (s.includes('PEND') || s.includes('PROCESS')) {
    return 'PENDING';
  }
  return s;
}

/**
 * Maps and normalizes a raw parsed row into a NormalizedTransaction.
 */
export function normalizeTransaction(
  row: RawTransactionRow,
  source: TransactionSource,
  index: number
): NormalizedTransaction {
  // Candidate field extractors for various column header aliases
  const rawTxId = findFieldValue(row, [
    'transaction_id',
    'transactionid',
    'txn_id',
    'tx_id',
    'txnid',
    'id',
    'order_id',
    'orderid'
  ]);

  const rawDate = findFieldValue(row, [
    'date',
    'txn_date',
    'transaction_date',
    'created_at',
    'timestamp',
    'time',
    'value_date'
  ]);

  const rawAmount = findFieldValue(row, [
    'amount',
    'txn_amount',
    'transaction_amount',
    'amt',
    'total',
    'paid_amount'
  ]);

  const rawRef = findFieldValue(row, [
    'reference',
    'reference_id',
    'ref_id',
    'ref_no',
    'rrn',
    'upi_ref',
    'utr',
    'upi_reference',
    'reference_number'
  ]);

  const rawStatus = findFieldValue(row, [
    'status',
    'txn_status',
    'transaction_status',
    'payment_status',
    'state'
  ]);

  const { amount: normalizedAmount } = normalizeAmount(rawAmount);
  const { normalized: normalizedDate } = normalizeDate(rawDate);
  const normalizedReference = normalizeReference(rawRef);
  const normalizedTxId = normalizeTransactionId(rawTxId);
  const normalizedStat = normalizeStatus(rawStatus);

  return {
    id: `${source}_${index + 1}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    source,
    rawTransactionId: rawTxId || `AUTO_${source.toUpperCase()}_${index + 1}`,
    normalizedTransactionId: normalizedTxId || `AUTO_${source.toUpperCase()}_${index + 1}`,
    rawDate: rawDate || '',
    normalizedDate: normalizedDate || '',
    rawAmount: rawAmount || '0',
    normalizedAmount,
    rawReference: rawRef || '',
    normalizedReference,
    rawStatus: rawStatus || 'SUCCESS',
    normalizedStatus: normalizedStat,
    rowIndex: index + 1
  };
}

function findFieldValue(row: RawTransactionRow, candidateKeys: string[]): string {
  const rowKeys = Object.keys(row);
  for (const candidate of candidateKeys) {
    // Exact match
    if (row[candidate] !== undefined && row[candidate] !== null) {
      return String(row[candidate]).trim();
    }

    // Case-insensitive / normalized key match
    const foundKey = rowKeys.find(
      (k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === candidate.toLowerCase().replace(/[^a-z0-9]/g, '')
    );
    if (foundKey && row[foundKey] !== undefined && row[foundKey] !== null) {
      return String(row[foundKey]).trim();
    }
  }
  return '';
}
