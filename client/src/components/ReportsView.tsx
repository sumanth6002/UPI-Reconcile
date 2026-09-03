import React from 'react';
import { BarChart3 } from 'lucide-react';
import { ReconciliationResponse } from '../types/reconciliation';
import { formatCurrency } from '../utils/formatters';

interface ReportsViewProps {
  data: ReconciliationResponse | null;
  onGoToUpload: () => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ data, onGoToUpload }) => {
  if (!data) {
    return (
      <div className="bg-[#181B21] rounded-lg border border-[#2A2F38] p-12 text-center max-w-xl mx-auto my-6">
        <div className="w-10 h-10 rounded bg-[#111318] border border-[#2A2F38] text-gray-400 flex items-center justify-center mx-auto mb-3">
          <BarChart3 className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-semibold text-[#F3F4F6] mb-1">No Reconciliation Data</h3>
        <p className="text-xs text-gray-400 mb-5">
          Run a reconciliation to view summary audit metrics and discrepancy reports.
        </p>
        <button
          onClick={onGoToUpload}
          className="px-3.5 py-1.5 rounded bg-[#1E2229] hover:bg-[#2A2F38] text-gray-200 border border-[#2A2F38] text-xs font-medium transition-colors cursor-pointer"
        >
          Upload Transactions
        </button>
      </div>
    );
  }

  const { summary, meta } = data;
  const matchRate = summary.totalProcessed > 0
    ? Math.round((summary.matched / summary.totalProcessed) * 100)
    : 0;

  const discrepancyCount =
    summary.review +
    summary.missingInternal +
    summary.missingBank +
    summary.amountMismatch +
    summary.duplicates;

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <div className="border-b border-[#2A2F38] pb-3">
        <h2 className="text-sm font-semibold text-[#F3F4F6]">Reconciliation Audit Report</h2>
        <p className="text-xs text-gray-400 mt-0.5">
          Processed on {new Date(meta.processedAt).toLocaleString()} ({meta.processingTimeMs}ms)
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#181B21] p-3.5 rounded-lg border border-[#2A2F38]">
          <p className="text-xs text-gray-400 uppercase tracking-wider">Match Rate</p>
          <p className="text-xl font-bold font-mono text-[#F3F4F6] mt-1">{matchRate}%</p>
          <p className="text-[11px] text-emerald-400 mt-0.5">{summary.matched} / {summary.totalProcessed} matched</p>
        </div>

        <div className="bg-[#181B21] p-3.5 rounded-lg border border-[#2A2F38]">
          <p className="text-xs text-gray-400 uppercase tracking-wider">Settled Volume</p>
          <p className="text-xl font-bold font-mono text-emerald-400 mt-1">{formatCurrency(summary.matchedVolume)}</p>
          <p className="text-[11px] text-gray-400 mt-0.5">Matched records</p>
        </div>

        <div className="bg-[#181B21] p-3.5 rounded-lg border border-[#2A2F38]">
          <p className="text-xs text-gray-400 uppercase tracking-wider">At-Risk Volume</p>
          <p className="text-xl font-bold font-mono text-rose-400 mt-1">{formatCurrency(summary.discrepancyVolume)}</p>
          <p className="text-[11px] text-gray-400 mt-0.5">Unmatched variances</p>
        </div>

        <div className="bg-[#181B21] p-3.5 rounded-lg border border-[#2A2F38]">
          <p className="text-xs text-gray-400 uppercase tracking-wider">Total Exceptions</p>
          <p className="text-xl font-bold font-mono text-[#F3F4F6] mt-1">{discrepancyCount}</p>
          <p className="text-[11px] text-amber-400 mt-0.5">Requiring review</p>
        </div>
      </div>

      {/* Breakdown List */}
      <div className="bg-[#181B21] rounded-lg border border-[#2A2F38] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#2A2F38] bg-[#111318] flex items-center justify-between">
          <h3 className="text-xs font-semibold text-[#F3F4F6] uppercase tracking-wider">
            Discrepancy Breakdown
          </h3>
          <span className="text-xs font-mono text-gray-400">{discrepancyCount} Total</span>
        </div>

        <div className="divide-y divide-[#2A2F38] text-xs">
          <div className="p-3.5 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-200">Review Required</p>
              <p className="text-gray-400 text-[11px]">Matches with date difference or minor variance</p>
            </div>
            <span className="font-mono font-semibold text-amber-400">{summary.review} records</span>
          </div>

          <div className="p-3.5 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-200">Amount Mismatch</p>
              <p className="text-gray-400 text-[11px]">Matching reference with differing amounts</p>
            </div>
            <span className="font-mono font-semibold text-orange-400">{summary.amountMismatch} records</span>
          </div>

          <div className="p-3.5 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-200">Missing in Internal Ledger</p>
              <p className="text-gray-400 text-[11px]">Recorded in Bank statement but absent in internal records</p>
            </div>
            <span className="font-mono font-semibold text-rose-400">{summary.missingInternal} records</span>
          </div>

          <div className="p-3.5 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-200">Missing in Bank Statement</p>
              <p className="text-gray-400 text-[11px]">Recorded in internal database but absent in bank statement</p>
            </div>
            <span className="font-mono font-semibold text-rose-400">{summary.missingBank} records</span>
          </div>

          <div className="p-3.5 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-200">Duplicate Transactions</p>
              <p className="text-gray-400 text-[11px]">Repeated transaction references detected</p>
            </div>
            <span className="font-mono font-semibold text-purple-400">{summary.duplicates} records</span>
          </div>
        </div>
      </div>
    </div>
  );
};
