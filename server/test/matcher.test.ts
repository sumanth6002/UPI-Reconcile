import fs from 'fs';
import path from 'path';
import { parseCSV } from '../src/services/parser.service';
import { reconcileTransactions } from '../src/services/matcher.service';

function runTests() {
  console.log('🧪 Starting Backend Reconciliation Engine Tests...\n');

  const bankCsvPath = path.resolve(__dirname, '../../samples/bank_transactions_sample.csv');
  const internalCsvPath = path.resolve(__dirname, '../../samples/internal_transactions_sample.csv');

  console.log(`Reading Bank CSV: ${bankCsvPath}`);
  console.log(`Reading Internal CSV: ${internalCsvPath}`);

  const bankContent = fs.readFileSync(bankCsvPath, 'utf-8');
  const internalContent = fs.readFileSync(internalCsvPath, 'utf-8');

  // Test 1: Parser
  const bankParsed = parseCSV(bankContent, 'bank');
  const internalParsed = parseCSV(internalContent, 'internal');

  console.log(`\n1. Parser Results:`);
  console.log(`   Bank rows parsed: ${bankParsed.transactions.length}, errors: ${bankParsed.errors.length}`);
  console.log(`   Internal rows parsed: ${internalParsed.transactions.length}, errors: ${internalParsed.errors.length}`);

  if (bankParsed.errors.length > 0 || internalParsed.errors.length > 0) {
    throw new Error('CSV Parsing failed with errors');
  }

  // Test 2: Normalization verification
  console.log(`\n2. Normalization Verification:`);
  const formattedSample = internalParsed.transactions.find((t) => t.rawTransactionId === 'ORD_INT_2002');
  console.log(`   Raw Amount '₹1,250.50' -> Normalized Amount: ${formattedSample?.normalizedAmount}`);
  console.log(`   Raw Date '15/08/2026' -> Normalized Date: ${formattedSample?.normalizedDate}`);
  console.log(`   Raw Reference 'upi/9981273612/gpay' -> Normalized Ref: ${formattedSample?.normalizedReference}`);

  if (formattedSample?.normalizedAmount !== 1250.5 || formattedSample?.normalizedDate !== '2026-08-15') {
    throw new Error('Normalization assertion failed!');
  }

  // Test 3: Reconciliation Engine Execution
  console.log(`\n3. Running Reconciliation Engine...`);
  const reconciliation = reconcileTransactions(bankParsed.transactions, internalParsed.transactions);

  console.log('\n--- Reconciliation Summary ---');
  console.table(reconciliation.summary);

  console.log(`\n--- Reconciled Results Breakdown ---`);
  const statusCounts: Record<string, number> = {};
  reconciliation.results.forEach((r) => {
    statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
    console.log(`[${r.status.padEnd(16)}] Score: ${String(r.confidenceScore).padStart(3)}% | Reason: ${r.reason}`);
  });

  // Assertions
  if (reconciliation.summary.matched === 0) {
    throw new Error('Expected matched transactions > 0');
  }
  if (reconciliation.summary.amountMismatch === 0) {
    throw new Error('Expected amountMismatch > 0');
  }
  if (reconciliation.summary.duplicates === 0) {
    throw new Error('Expected duplicates > 0');
  }
  if (reconciliation.summary.missingInternal === 0) {
    throw new Error('Expected missingInternal > 0');
  }
  if (reconciliation.summary.missingBank === 0) {
    throw new Error('Expected missingBank > 0');
  }

  console.log('\n✅ All Reconciliation Engine Tests Passed Successfully!\n');
}

try {
  runTests();
} catch (err) {
  console.error('❌ Test failed:', err);
  process.exit(1);
}
