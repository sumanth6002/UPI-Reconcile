import React from 'react';
import { History, ArrowRight, Clock, ArrowUpRight } from 'lucide-react';
import { ReconciliationResponse } from '../types/reconciliation';
import { formatCurrency } from '../utils/formatters';

export interface HistoryEntry {
  id: string;
  timestamp: string;
  data: ReconciliationResponse;
}

interface HistoryViewProps {
  history: HistoryEntry[];
  onSelectRun: (entry: HistoryEntry) => void;
  onNewRun: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onSelectRun,
  onNewRun
}) => {
  if (history.length === 0) {
    return (
      <div className="bg-[#181B21] rounded-lg border border-[#2A2F38] p-12 text-center max-w-xl mx-auto my-6">
        <div className="w-10 h-10 rounded bg-[#111318] border border-[#2A2F38] text-gray-400 flex items-center justify-center mx-auto mb-3">
          <History className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-semibold text-[#F3F4F6] mb-1">No Reconciliation History</h3>
        <p className="text-xs text-gray-400 mb-5">
          Runs performed during this session will appear here for comparison and review.
        </p>
        <button
          onClick={onNewRun}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#1E2229] hover:bg-[#2A2F38] text-gray-200 border border-[#2A2F38] text-xs font-medium transition-colors cursor-pointer"
        >
          <span>Start Reconciliation</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#F3F4F6]">Session Reconciliation History</h2>
          <p className="text-xs text-gray-400">
            Review past reconciliation runs executed during the active browser session.
          </p>
        </div>
        <button
          onClick={onNewRun}
          className="px-3 py-1.5 rounded bg-[#1E2229] hover:bg-[#2A2F38] text-gray-200 border border-[#2A2F38] text-xs font-medium transition-colors cursor-pointer"
        >
          New Reconciliation
        </button>
      </div>

      <div className="bg-[#181B21] rounded-lg border border-[#2A2F38] overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#111318] text-gray-400 uppercase tracking-wider font-semibold border-b border-[#2A2F38]">
            <tr>
              <th className="py-2.5 px-3">Run ID</th>
              <th className="py-2.5 px-3">Files</th>
              <th className="py-2.5 px-3">Total Records</th>
              <th className="py-2.5 px-3">Match Rate</th>
              <th className="py-2.5 px-3">Matched Volume</th>
              <th className="py-2.5 px-3">Discrepancies</th>
              <th className="py-2.5 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A2F38] text-gray-200">
            {history.map((entry) => {
              const summary = entry.data.summary;
              const meta = entry.data.meta;
              const matchRate = summary.totalProcessed > 0
                ? Math.round((summary.matched / summary.totalProcessed) * 100)
                : 0;

              return (
                <tr key={entry.id} className="hover:bg-[#1E2229]/60 transition-colors">
                  <td className="py-3 px-3 font-mono">
                    <div className="font-medium text-[#F3F4F6]">{entry.id}</div>
                    <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="text-gray-200 truncate max-w-[160px]">
                      {meta.bankFilename || 'bank.csv'}
                    </div>
                    <div className="text-[10px] text-gray-400 truncate max-w-[160px]">
                      {meta.internalFilename || 'internal.csv'}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono font-medium">
                    {summary.totalProcessed}
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-mono font-medium text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-800/40 text-[11px]">
                      {matchRate}%
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono">
                    {formatCurrency(summary.matchedVolume)}
                  </td>
                  <td className="py-3 px-3 font-mono text-gray-400">
                    {summary.review + summary.missingInternal + summary.missingBank + summary.amountMismatch + summary.duplicates} items
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => onSelectRun(entry)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#111318] hover:bg-[#1E2229] text-gray-200 border border-[#2A2F38] text-[11px] transition-colors cursor-pointer"
                    >
                      <span>Inspect</span>
                      <ArrowUpRight className="w-3 h-3 text-gray-400" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
