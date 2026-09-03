import React, { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { Sidebar, NavTab } from './components/Sidebar';
import { UploadSection } from './components/UploadSection';
import { SummaryCards } from './components/SummaryCards';
import { FilterBar } from './components/FilterBar';
import { ResultsTable } from './components/ResultsTable';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { LoadingOverlay } from './components/LoadingOverlay';
import { ExportButton } from './components/ExportButton';
import { HistoryView, HistoryEntry } from './components/HistoryView';
import { ReportsView } from './components/ReportsView';
import { runReconciliation } from './services/api';
import {
  ReconciliationItem,
  ReconciliationResponse,
  StatusFilterOption
} from './types/reconciliation';
import { AlertCircle, FileCheck, Clock } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const [bankFile, setBankFile] = useState<File | null>(null);
  const [internalFile, setInternalFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [reconcileData, setReconcileData] = useState<ReconciliationResponse | null>(null);
  const [selectedItem, setSelectedItem] = useState<ReconciliationItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Session History
  const [history, setHistory] = useState<HistoryEntry[]>([]);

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
      setActiveTab('dashboard');

      const newEntry: HistoryEntry = {
        id: `RUN-${Date.now().toString().slice(-6)}`,
        timestamp: new Date().toISOString(),
        data: result
      };
      setHistory((prev) => [newEntry, ...prev]);
    } catch (err: any) {
      console.error('Reconciliation error:', err);
      setErrorMessage(err.message || 'Failed to process files. Please verify CSV files.');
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
    setActiveTab('upload');
  };

  const handleSelectHistoryRun = (entry: HistoryEntry) => {
    setReconcileData(entry.data);
    setStatusFilter('ALL');
    setSearchQuery('');
    setActiveTab('dashboard');
  };

  // Filter & Sort results
  const filteredAndSortedResults = useMemo(() => {
    if (!reconcileData) return [];

    let items = [...reconcileData.results];

    if (statusFilter !== 'ALL') {
      items = items.filter((item) => item.status === statusFilter);
    }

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

    items.sort((a, b) => {
      if (sortBy === 'score_desc') return b.confidenceScore - a.confidenceScore;
      if (sortBy === 'score_asc') return a.confidenceScore - b.confidenceScore;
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
    <div className="min-h-screen bg-[#0B0D10] text-[#F3F4F6] flex">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        hasActiveResults={!!reconcileData}
        totalHistoryCount={history.length}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        <Header
          onReset={handleReset}
          hasResults={!!reconcileData}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          activeTab={activeTab}
        />

        <main className="flex-1 p-4 sm:p-6 space-y-4 max-w-7xl w-full mx-auto">
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-lg bg-rose-950/40 border border-rose-800/50 flex items-start gap-2.5 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-semibold text-rose-200">Reconciliation Error: </span>
                <span>{errorMessage}</span>
              </div>
              <button
                onClick={() => setErrorMessage(null)}
                className="text-rose-400 hover:text-rose-200 underline font-medium cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* VIEW: New Reconciliation Upload */}
          {activeTab === 'upload' && (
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
          )}

          {/* VIEW: Dashboard */}
          {activeTab === 'dashboard' && (
            <>
              {!reconcileData ? (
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
              ) : (
                <div className="space-y-4">
                  {/* Results Header Bar */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#181B21] p-3.5 rounded-lg border border-[#2A2F38]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded bg-[#111318] border border-[#2A2F38] text-gray-300 flex items-center justify-center">
                        <FileCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-xs font-semibold text-[#F3F4F6]">Current Reconciliation Summary</h2>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-400 mt-0.5">
                          <span>Bank: <strong className="text-gray-200 font-mono">{reconcileData.meta.bankFilename || 'bank.csv'}</strong></span>
                          <span>•</span>
                          <span>Internal: <strong className="text-gray-200 font-mono">{reconcileData.meta.internalFilename || 'internal.csv'}</strong></span>
                          <span>•</span>
                          <span className="flex items-center gap-1 font-mono">
                            <Clock className="w-3 h-3 text-gray-400" />
                            {reconcileData.meta.processingTimeMs}ms
                          </span>
                        </div>
                      </div>
                    </div>

                    <ExportButton data={reconcileData} />
                  </div>

                  {/* Metrics & Unified Summary */}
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

                  {/* Results Table */}
                  <ResultsTable
                    items={filteredAndSortedResults}
                    onSelectRow={(item) => setSelectedItem(item)}
                  />
                </div>
              )}
            </>
          )}

          {/* VIEW: History */}
          {activeTab === 'history' && (
            <HistoryView
              history={history}
              onSelectRun={handleSelectHistoryRun}
              onNewRun={() => setActiveTab('upload')}
            />
          )}

          {/* VIEW: Reports */}
          {activeTab === 'reports' && (
            <ReportsView
              data={reconcileData}
              onGoToUpload={() => setActiveTab('upload')}
            />
          )}
        </main>
      </div>

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />

      {/* Loading Overlay */}
      {isProcessing && <LoadingOverlay />}
    </div>
  );
}

export default App;
