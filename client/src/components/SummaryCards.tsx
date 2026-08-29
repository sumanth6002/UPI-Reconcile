import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  FileQuestion,
  FileMinus,
  DollarSign,
  Copy,
  BarChart3,
  TrendingUp,
  Wallet
} from 'lucide-react';
import { ReconciliationSummary, StatusFilterOption } from '../types/reconciliation';
import { formatCurrency } from '../utils/formatters';

interface SummaryCardsProps {
  summary: ReconciliationSummary;
  activeFilter: StatusFilterOption;
  onSelectFilter: (filter: StatusFilterOption) => void;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  summary,
  activeFilter,
  onSelectFilter
}) => {
  const cards = [
    {
      id: 'ALL' as StatusFilterOption,
      title: 'Total Processed',
      count: summary.totalProcessed,
      subtitle: `${summary.totalBankTransactions} Bank / ${summary.totalInternalTransactions} Internal`,
      icon: <BarChart3 className="w-5 h-5" />,
      colorClass: 'text-slate-200 border-slate-700 bg-slate-900/60 hover:border-slate-500',
      activeClass: 'ring-2 ring-slate-400 border-slate-400 bg-slate-850',
      badgeBg: 'bg-slate-800 text-slate-300'
    },
    {
      id: 'MATCHED' as StatusFilterOption,
      title: 'Matched',
      count: summary.matched,
      subtitle: `${formatCurrency(summary.matchedVolume)} settled`,
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
      colorClass: 'text-emerald-400 border-emerald-900/50 bg-emerald-950/20 hover:border-emerald-700',
      activeClass: 'ring-2 ring-emerald-500 border-emerald-500 bg-emerald-950/40',
      badgeBg: 'bg-emerald-500/20 text-emerald-300'
    },
    {
      id: 'REVIEW' as StatusFilterOption,
      title: 'Review Required',
      count: summary.review,
      subtitle: 'Date or subtle variance',
      icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
      colorClass: 'text-amber-400 border-amber-900/50 bg-amber-950/20 hover:border-amber-700',
      activeClass: 'ring-2 ring-amber-500 border-amber-500 bg-amber-950/40',
      badgeBg: 'bg-amber-500/20 text-amber-300'
    },
    {
      id: 'AMOUNT_MISMATCH' as StatusFilterOption,
      title: 'Amount Mismatch',
      count: summary.amountMismatch,
      subtitle: 'Ref matched, amount differs',
      icon: <DollarSign className="w-5 h-5 text-orange-400" />,
      colorClass: 'text-orange-400 border-orange-900/50 bg-orange-950/20 hover:border-orange-700',
      activeClass: 'ring-2 ring-orange-500 border-orange-500 bg-orange-950/40',
      badgeBg: 'bg-orange-500/20 text-orange-300'
    },
    {
      id: 'MISSING_INTERNAL' as StatusFilterOption,
      title: 'Missing Internal',
      count: summary.missingInternal,
      subtitle: 'In Bank, not in Ledger',
      icon: <FileQuestion className="w-5 h-5 text-rose-400" />,
      colorClass: 'text-rose-400 border-rose-900/50 bg-rose-950/20 hover:border-rose-700',
      activeClass: 'ring-2 ring-rose-500 border-rose-500 bg-rose-950/40',
      badgeBg: 'bg-rose-500/20 text-rose-300'
    },
    {
      id: 'MISSING_BANK' as StatusFilterOption,
      title: 'Missing Bank',
      count: summary.missingBank,
      subtitle: 'In Ledger, not in Bank',
      icon: <FileMinus className="w-5 h-5 text-red-400" />,
      colorClass: 'text-red-400 border-red-900/50 bg-red-950/20 hover:border-red-700',
      activeClass: 'ring-2 ring-red-500 border-red-500 bg-red-950/40',
      badgeBg: 'bg-red-500/20 text-red-300'
    },
    {
      id: 'DUPLICATE' as StatusFilterOption,
      title: 'Duplicates',
      count: summary.duplicates,
      subtitle: 'Duplicate entries found',
      icon: <Copy className="w-5 h-5 text-purple-400" />,
      colorClass: 'text-purple-400 border-purple-900/50 bg-purple-950/20 hover:border-purple-700',
      activeClass: 'ring-2 ring-purple-500 border-purple-500 bg-purple-950/40',
      badgeBg: 'bg-purple-500/20 text-purple-300'
    }
  ];

  const matchRate = summary.totalProcessed > 0
    ? Math.round((summary.matched / summary.totalProcessed) * 100)
    : 0;

  return (
    <div className="space-y-4">
      {/* Financial Health Overview Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Total Bank Volume</p>
            <p className="text-base font-bold text-slate-100">{formatCurrency(summary.totalBankVolume)}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Total Internal Volume</p>
            <p className="text-base font-bold text-slate-100">{formatCurrency(summary.totalInternalVolume)}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Reconciliation Match Rate</span>
              <span className="font-semibold text-emerald-400">{matchRate}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 mt-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full transition-all duration-500"
                style={{ width: `${matchRate}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {cards.map((card) => {
          const isSelected = activeFilter === card.id;
          return (
            <button
              key={card.id}
              onClick={() => onSelectFilter(card.id)}
              className={`p-3.5 rounded-xl border text-left transition-all duration-150 relative cursor-pointer ${
                isSelected ? card.activeClass : card.colorClass
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="p-1.5 rounded-lg bg-slate-800/80">{card.icon}</div>
                <span className={`text-xs px-1.5 py-0.5 rounded font-mono font-medium ${card.badgeBg}`}>
                  {card.count}
                </span>
              </div>
              <p className="text-xs font-medium text-slate-300 truncate">{card.title}</p>
              <p className="text-xl font-bold text-white tracking-tight mt-0.5">{card.count}</p>
              <p className="text-[10px] text-slate-400 truncate mt-1">{card.subtitle}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
