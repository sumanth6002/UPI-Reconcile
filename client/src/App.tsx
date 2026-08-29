import React, { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { UploadSection } from './components/UploadSection';
import { SummaryCards } from './components/SummaryCards';
import { FilterBar } from './components/FilterBar';
import { ResultsTable } from './components/ResultsTable';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { LoadingOverlay } from './components/LoadingOverlay';
import { ExportButton } from './components/ExportButton';
import { runReconciliation } from './services/api';
import {
  ReconciliationItem,
  ReconciliationResponse,
  StatusFilterOption
} from './types/reconciliation';
import { AlertCircle, FileCheck2, Zap, ArrowUpDown, Clock } from 'lucide-react';

export function App() {
  const [bankFile, setBankFile] = useState<File | null>(null);
  const [internalFile, setInternalFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [reconcileData, setReconcileData] = useState<ReconciliationResponse | null>(null);
  const [selectedItem, setSelectedItem] = useState<ReconciliationItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filters and Sorting
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterOption>('ALL');
  const [sortBy, setSortBy] = useState<'score_desc' | 'score_asc' | 'amount_desc' | 'amount_asc' | 'date_desc'>('score_desc');

  const handleStartReconcile = async () => {
    if (!bankFile || !internalFile) return;

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const result = await runReconciliation(bankFile, internalFile);
      setReconcileData(result);
      setStatusFilter('ALL');
      setSearchQuery('');
    } catch (err: any) {
      console.error('Reconciliation execution error:', err);
      setErrorMessage(err.message || 'Failed to process files. Please check file format and server status.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setReconcileData(null);
    setBankFile(null);
    setInternalFile(null);
    setSelectedItem(null);
    setErrorMessage(null);
    setStatusFilter('ALL');
    setSearchQuery('');
  };

  // Filter & Sort results
  const filteredAndSortedResults = useMemo(() => {
    if (!reconcileData) return [];

    let items = [...reconcileData.results];

    // Status filter
    if (statusFilter !== 'ALL') {
      items = items.filter((item) => item.status === statusFilter);
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      items = items.filter((item) => {
        const bankId = item.bankTransaction?.rawTransactionId.toLowerCase() || '';
        const internalId = item.internalTransaction?.rawTransactionId.toLowerCase() || '';
        const bankRef = item.bankTransaction?.rawReference.toLowerCase() || '';
        const internalRef = item.internalTransaction?.rawReference.toLowerCase() || '';
        const reason = item.reason.toLowerCase();
        const expl = item.explanation.toLowerCase();
        const date = (item.bankTransaction?.normalizedDate || item.internalTransaction?.normalizedDate || '').toLowerCase();
        const bankAmt = String(item.bankTransaction?.normalizedAmount || '');
        const internalAmt = String(item.internalTransaction?.normalizedAmount || '');

        return (
          bankId.includes(q) ||
          internalId.includes(q) ||
          bankRef.includes(q) ||
          internalRef.includes(q) ||
          reason.includes(q) ||
          expl.includes(q) ||
          date.includes(q) ||
          bankAmt.includes(q) ||
          internalAmt.includes(q)
        );
      });
    }

    // Sorting
    items.sort((a, b) => {
      if (sortBy === 'score_desc') {
        return b.confidenceScore - a.confidenceScore;
      }
      if (sortBy === 'score_asc') {
        return a.confidenceScore - b.confidenceScore;
      }
      if (sortBy === 'amount_desc') {
        const amtA = a.bankTransaction?.normalizedAmount || a.internalTransaction?.normalizedAmount || 0;
        const amtB = b.bankTransaction?.normalizedAmount || b.internalTransaction?.normalizedAmount || 0;
        return amtB - amtA;
      }
      if (sortBy === 'amount_asc') {
        const amtA = a.bankTransaction?.normalizedAmount || a.internalTransaction?.normalizedAmount || 0;
        const amtB = b.bankTransaction?.normalizedAmount || b.internalTransaction?.normalizedAmount || 0;
        return amtA - amtB;
      }
      if (sortBy === 'date_desc') {
        const dateA = a.bankTransaction?.normalizedDate || a.internalTransaction?.normalizedDate || '';
        const dateB = b.bankTransaction?.normalizedDate || b.internalTransaction?.normalizedDate || '';
        return dateB.localeCompare(dateA);
      }
      return 0;
    });

    return items;
  }, [reconcileData, statusFilter, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header onReset={handleReset} hasResults={!!reconcileData} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Error Alert Banner */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300">
            <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-rose-200">Reconciliation Error</h4>
              <p className="text-xs text-rose-300/90 mt-0.5">{errorMessage}</p>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-xs font-semibold text-rose-400 hover:text-rose-200 underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Upload Section (visible when no results or when user wants to upload new files) */}
        {!reconcileData && (
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto mb-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium mb-3">
                <Zap className="w-3.5 h-3.5" />
                <span>Automated Financial Audit & Discrepancy Detection</span>
              </div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">
                Simulate Realistic UPI Reconciliation
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                Upload your Bank/UPI settlement report and Internal ledger to detect matched transactions, amount variances, missing entries, and duplicate records.
              </p>
            </div>

            <UploadSection
              bankFile={bankFile}
              internalFile={internalFile}
              onBankFileSelect={setBankFile}
              onInternalFileSelect={setInternalFile}
              onBankFileRemove={() => setBankFile(null)}
              onInternalFileRemove={() => setInternalFile(null)}
              onStartReconcile={handleStartReconcile}
              isProcessing={isProcessing}
            />
          </div>
        )}

        {/* Reconciliation Dashboard (visible after processing) */}
        {reconcileData && (
          <div className="space-y-6 animate-fadeIn">
            {/* Meta Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Reconciliation Report</h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-0.5">
                    <span>Bank: <strong className="text-slate-200">{reconcileData.meta.bankFilename || 'bank.csv'}</strong></span>
                    <span>•</span>
                    <span>Internal: <strong className="text-slate-200">{reconcileData.meta.internalFilename || 'internal.csv'}</strong></span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      Completed in {reconcileData.meta.processingTimeMs}ms
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ExportButton data={reconcileData} />
              </div>
            </div>

            {/* Metric Cards */}
            <SummaryCards
              summary={reconcileData.summary}
              activeFilter={statusFilter}
              onSelectFilter={setStatusFilter}
            />

            {/* Filter and Search Bar */}
            <FilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              totalFilteredCount={filteredAndSortedResults.length}
            />

            {/* Reconciled Results Table */}
            <ResultsTable
              items={filteredAndSortedResults}
              onSelectRow={(item) => setSelectedItem(item)}
            />
          </div>
        )}
      </main>

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />

      {/* Loading Overlay during async processing */}
      {isProcessing && <LoadingOverlay />}

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-6 text-center text-xs text-slate-500 mt-auto">
        <p>UPI Reconcile — High-Performance Deterministic Financial Reconciliation Platform</p>
      </footer>
    </div>
  );
}

export default App;
