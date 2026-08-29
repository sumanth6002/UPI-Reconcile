export type DiscrepancyType =
  | 'MATCHED'
  | 'REVIEW'
  | 'MISSING_INTERNAL'
  | 'MISSING_BANK'
  | 'AMOUNT_MISMATCH'
  | 'DUPLICATE';

export interface NormalizedTransaction {
  id: string;
  source: 'bank' | 'internal';
  rawTransactionId: string;
  normalizedTransactionId: string;
  rawDate: string;
  normalizedDate: string;
  rawAmount: string;
  normalizedAmount: number;
  rawReference: string;
  normalizedReference: string;
  rawStatus: string;
  normalizedStatus: string;
  rowIndex: number;
}

export interface ScoreBreakdown {
  referenceScore: number;
  amountScore: number;
  dateScore: number;
  txIdScore: number;
  totalScore: number;
}

export interface ReconciliationItem {
  id: string;
  status: DiscrepancyType;
  confidenceScore: number;
  scoreBreakdown?: ScoreBreakdown;
  reason: string;
  explanation: string;
  bankTransaction?: NormalizedTransaction;
  internalTransaction?: NormalizedTransaction;
  duplicateOfId?: string;
  createdAt: string;
}

export interface ReconciliationSummary {
  totalBankTransactions: number;
  totalInternalTransactions: number;
  totalProcessed: number;
  matched: number;
  review: number;
  missingInternal: number;
  missingBank: number;
  amountMismatch: number;
  duplicates: number;
  totalBankVolume: number;
  totalInternalVolume: number;
  matchedVolume: number;
  discrepancyVolume: number;
}

export interface ReconciliationResponse {
  summary: ReconciliationSummary;
  results: ReconciliationItem[];
  meta: {
    bankFilename?: string;
    internalFilename?: string;
    processedAt: string;
    processingTimeMs: number;
  };
}

export type StatusFilterOption = 'ALL' | DiscrepancyType;
