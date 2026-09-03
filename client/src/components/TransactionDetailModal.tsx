import React from 'react';
import { X, Building2, Layers, AlertCircle, Calendar, Hash, Tag, IndianRupee } from 'lucide-react';
import { ReconciliationItem } from '../types/reconciliation';
import { formatCurrency, getStatusBadgeConfig } from '../utils/formatters';

interface TransactionDetailModalProps {
  item: ReconciliationItem | null;
  onClose: () => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({ item, onClose }) => {
  if (!item) return null;

  const badge = getStatusBadgeConfig(item.status);
  const bank = item.bankTransaction;
  const internal = item.internalTransaction;
  const scoreBreakdown = item.scoreBreakdown;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-[#181B21] border border-[#2A2F38] rounded-lg w-full max-w-2xl overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-[#2A2F38] flex items-center justify-between bg-[#111318]">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-semibold text-[#F3F4F6]">Transaction Details</h3>
            <span className={`text-[10px] px-2 py-0.5 rounded font-semibold border ${badge.badgeClass}`}>
              {badge.label}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#1E2229] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Side-by-side comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Bank Statement Record */}
            <div className="p-3.5 rounded bg-[#111318] border border-[#2A2F38] space-y-2.5">
              <div className="flex items-center gap-2 pb-2 border-b border-[#2A2F38]">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                  Bank Record
                </span>
              </div>

              {bank ? (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between py-0.5">
                    <span className="text-gray-400">Transaction ID:</span>
                    <span className="font-mono text-gray-200 font-medium">{bank.rawTransactionId}</span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-gray-400">Amount:</span>
                    <span className="font-bold font-mono text-white">{formatCurrency(bank.normalizedAmount)}</span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-gray-400">Date:</span>
                    <span className="font-mono text-gray-200">{bank.normalizedDate || bank.rawDate}</span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-gray-400">Reference:</span>
                    <span className="font-mono text-gray-200">{bank.rawReference || '—'}</span>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-gray-400 italic">
                  No corresponding Bank record.
                </div>
              )}
            </div>

            {/* Internal Ledger Record */}
            <div className="p-3.5 rounded bg-[#111318] border border-[#2A2F38] space-y-2.5">
              <div className="flex items-center gap-2 pb-2 border-b border-[#2A2F38]">
                <Layers className="w-4 h-4 text-gray-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                  Internal Record
                </span>
              </div>

              {internal ? (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between py-0.5">
                    <span className="text-gray-400">Transaction ID:</span>
                    <span className="font-mono text-gray-200 font-medium">{internal.rawTransactionId}</span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-gray-400">Amount:</span>
                    <span className={`font-bold font-mono ${item.status === 'AMOUNT_MISMATCH' ? 'text-orange-400' : 'text-white'}`}>
                      {formatCurrency(internal.normalizedAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-gray-400">Date:</span>
                    <span className="font-mono text-gray-200">{internal.normalizedDate || internal.rawDate}</span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-gray-400">Reference:</span>
                    <span className="font-mono text-gray-200">{internal.rawReference || '—'}</span>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-gray-400 italic">
                  No corresponding Internal record.
                </div>
              )}
            </div>
          </div>

          {/* Match Score & Breakdown */}
          <div className="p-3.5 rounded bg-[#111318] border border-[#2A2F38] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-gray-300">
                Match Confidence Score
              </span>
              <span className="font-bold font-mono text-white bg-[#1E2229] px-2 py-0.5 rounded border border-[#2A2F38]">
                {item.confidenceScore} / 100
              </span>
            </div>

            <div className="w-full bg-[#1E2229] rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-1.5 rounded-full ${
                  item.confidenceScore >= 90
                    ? 'bg-emerald-500'
                    : item.confidenceScore >= 60
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${item.confidenceScore}%` }}
              />
            </div>

            {scoreBreakdown && (
              <div className="grid grid-cols-4 gap-2 pt-1 text-center text-xs">
                <div className="bg-[#181B21] p-1.5 rounded border border-[#2A2F38]">
                  <p className="text-[10px] text-gray-400">Reference</p>
                  <p className="font-mono text-gray-200 font-semibold mt-0.5">+{scoreBreakdown.referenceScore}/50</p>
                </div>
                <div className="bg-[#181B21] p-1.5 rounded border border-[#2A2F38]">
                  <p className="text-[10px] text-gray-400">Amount</p>
                  <p className="font-mono text-gray-200 font-semibold mt-0.5">+{scoreBreakdown.amountScore}/30</p>
                </div>
                <div className="bg-[#181B21] p-1.5 rounded border border-[#2A2F38]">
                  <p className="text-[10px] text-gray-400">Date</p>
                  <p className="font-mono text-gray-200 font-semibold mt-0.5">+{scoreBreakdown.dateScore}/20</p>
                </div>
                <div className="bg-[#181B21] p-1.5 rounded border border-[#2A2F38]">
                  <p className="text-[10px] text-gray-400">Tx ID</p>
                  <p className="font-mono text-gray-200 font-semibold mt-0.5">+{scoreBreakdown.txIdScore || 0}</p>
                </div>
              </div>
            )}
          </div>

          {/* Explanation */}
          <div className="p-3.5 rounded bg-[#111318] border border-[#2A2F38] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-200">
              <AlertCircle className="w-3.5 h-3.5 text-gray-400" />
              <span>Explanation</span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              {item.explanation}
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-[#2A2F38] bg-[#111318] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium rounded bg-[#1E2229] hover:bg-[#2A2F38] text-gray-200 border border-[#2A2F38] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
