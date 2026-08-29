import Papa from 'papaparse';
import { NormalizedTransaction, RawTransactionRow, TransactionSource } from '../types/transaction.types';
import { normalizeTransaction } from './normalizer.service';

export interface ParseResult {
  transactions: NormalizedTransaction[];
  totalRows: number;
  warnings: string[];
  errors: string[];
}

/**
 * Parses CSV buffer or text and returns normalized transactions.
 */
export function parseCSV(
  fileContent: string | Buffer,
  source: TransactionSource
): ParseResult {
  const content = typeof fileContent === 'string' ? fileContent : fileContent.toString('utf-8');
  const warnings: string[] = [];
  const errors: string[] = [];

  if (!content || !content.trim()) {
    return {
      transactions: [],
      totalRows: 0,
      warnings,
      errors: [`The ${source} CSV file is empty.`]
    };
  }

  const parsed = Papa.parse<RawTransactionRow>(content, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header: string) => header.trim().toLowerCase()
  });

  if (parsed.errors && parsed.errors.length > 0) {
    for (const err of parsed.errors) {
      if (err.type === 'FieldMismatch') {
        warnings.push(`Row ${err.row}: ${err.message}`);
      } else {
        errors.push(`Parse error on row ${err.row}: ${err.message}`);
      }
    }
  }

  const rows = parsed.data;
  if (!rows || rows.length === 0) {
    return {
      transactions: [],
      totalRows: 0,
      warnings,
      errors: [`No data rows found in the ${source} CSV file.`]
    };
  }

  // Validate headers to ensure basic reconciliation fields exist
  const headers = Object.keys(rows[0] || {});
  const hasAmount = headers.some((h) =>
    ['amount', 'txn_amount', 'transaction_amount', 'amt', 'total', 'paid_amount'].includes(h.replace(/[^a-z0-9]/g, ''))
  );
  const hasRefOrId = headers.some((h) =>
    [
      'reference',
      'reference_id',
      'ref_id',
      'ref_no',
      'rrn',
      'upi_ref',
      'utr',
      'transaction_id',
      'transactionid',
      'txn_id',
      'tx_id',
      'id'
    ].includes(h.replace(/[^a-z0-9]/g, ''))
  );

  if (!hasAmount && !hasRefOrId) {
    errors.push(
      `The ${source} CSV is missing essential columns. Required at least: 'amount' and either 'reference' or 'transaction_id'. Found columns: [${headers.join(', ')}]`
    );
    return {
      transactions: [],
      totalRows: rows.length,
      warnings,
      errors
    };
  }

  const transactions: NormalizedTransaction[] = [];
  rows.forEach((row, idx) => {
    // Skip completely empty rows
    const hasValues = Object.values(row).some((val) => val && String(val).trim().length > 0);
    if (!hasValues) return;

    const normalized = normalizeTransaction(row, source, idx);
    transactions.push(normalized);
  });

  return {
    transactions,
    totalRows: transactions.length,
    warnings,
    errors
  };
}
