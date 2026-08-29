import React from 'react';
import { X, Building2, Layers, ShieldCheck, AlertCircle, ArrowRight, Calendar, Hash, Tag, IndianRupee } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl animate-scaleUp">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">Transaction Audit Details</h3>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${badge.badgeClass}`}>
                  {badge.label}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">ID: {item.id}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Discrepancy & Reason Banner */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <AlertCircle className="w-4 h-4 text-emerald-400" />
              <span>Audit Findings & Explanation</span>
            </div>
            <p className="text-sm font-semibold text-slate-200">{item.reason}</p>
            <p className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg border border-slate-800 font-mono leading-relaxed">
              {item.explanation}
            </p>
          </div>

          {/* Confidence Score & Breakdown */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Confidence Scoring Breakdown
              </span>
              <span className="text-base font-bold font-mono text-emerald-400">
                {item.confidenceScore} / 100
              </span>
            </div>

            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${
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
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-center text-xs">
                <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                  <p className="text-[10px] text-slate-400">Reference Match</p>
                  <p className="font-bold text-slate-200 mt-0.5">+{scoreBreakdown.referenceScore} / 50</p>
                </div>
                <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                  <p className="text-[10px] text-slate-400">Amount Match</p>
                  <p className="font-bold text-slate-200 mt-0.5">+{scoreBreakdown.amountScore} / 30</p>
                </div>
                <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                  <p className="text-[10px] text-slate-400">Date Match</p>
                  <p className="font-bold text-slate-200 mt-0.5">+{scoreBreakdown.dateScore} / 20</p>
                </div>
                <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                  <p className="text-[10px] text-slate-400">Tx ID Match</p>
                  <p className="font-bold text-slate-200 mt-0.5">+{scoreBreakdown.txIdScore || 0}</p>
                </div>
              </div>
            )}
          </div>

          {/* Side-by-side comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Bank Statement Card */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-blue-500/20 space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <Building2 className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  Bank / UPI Record
                </span>
              </div>

              {bank ? (
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-1.5"><Hash className="w-3 h-3" /> Transaction ID:</span>
                    <span className="font-mono text-slate-200 font-medium">{bank.rawTransactionId}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-1.5"><IndianRupee className="w-3 h-3" /> Amount:</span>
                    <span className="font-bold text-slate-100">{formatCurrency(bank.normalizedAmount)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-1.5"><Calendar className="w-3 h-3" /> Date:</span>
                    <span className="font-mono text-slate-200">{bank.normalizedDate || bank.rawDate}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-1.5"><Tag className="w-3 h-3" /> Reference:</span>
                    <span className="font-mono text-slate-200">{bank.rawReference || '—'}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Statement Row:</span>
                    <span className="font-mono text-slate-300">#{bank.rowIndex}</span>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-slate-500 italic">
                  No corresponding Bank transaction record found.
                </div>
              )}
            </div>

            {/* Internal Ledger Card */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-purple-500/20 space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <Layers className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
                  Internal Ledger Record
                </span>
              </div>

              {internal ? (
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-1.5"><Hash className="w-3 h-3" /> Transaction ID:</span>
                    <span className="font-mono text-slate-200 font-medium">{internal.rawTransactionId}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-1.5"><IndianRupee className="w-3 h-3" /> Amount:</span>
                    <span className={`font-bold ${item.status === 'AMOUNT_MISMATCH' ? 'text-orange-400' : 'text-slate-100'}`}>
                      {formatCurrency(internal.normalizedAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-1.5"><Calendar className="w-3 h-3" /> Date:</span>
                    <span className="font-mono text-slate-200">{internal.normalizedDate || internal.rawDate}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-1.5"><Tag className="w-3 h-3" /> Reference:</span>
                    <span className="font-mono text-slate-200">{internal.rawReference || '—'}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Ledger Row:</span>
                    <span className="font-mono text-slate-300">#{internal.rowIndex}</span>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-slate-500 italic">
                  No corresponding Internal ledger record found.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/70 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Close Audit Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
