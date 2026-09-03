import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Layers,
  ArrowRightLeft,
  DollarSign,
  FileQuestion,
  FileMinus,
  Copy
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
  const totalDiscrepancies =
    summary.amountMismatch +
    summary.missingInternal +
    summary.missingBank +
    summary.duplicates;

  const matchRate =
    summary.totalProcessed > 0
      ? Math.round((summary.matched / summary.totalProcessed) * 100)
      : 0;

  const primaryCards = [
    {
      id: 'ALL' as StatusFilterOption,
      title: 'Total Records',
      count: summary.totalProcessed,
      subtitle: `${summary.totalBankTransactions} Bank / ${summary.totalInternalTransactions} Internal`,
      icon: Layers,
    },
    {
      id: 'MATCHED' as StatusFilterOption,
      title: 'Matched',
      count: summary.matched,
      subtitle: `${formatCurrency(summary.matchedVolume)} settled`,
      icon: CheckCircle2,
      accent: 'text-emerald-400',
      activeBorder: 'border-emerald-600/60',
    },
    {
      id: 'REVIEW' as StatusFilterOption,
      title: 'Review Required',
      count: summary.review,
      subtitle: 'Date or tolerance drift',
      icon: AlertTriangle,
      accent: 'text-amber-400',
      activeBorder: 'border-amber-600/60',
    },
    {
      id: 'DISCREPANCIES' as any,
      title: 'Discrepancies',
      count: totalDiscrepancies,
      subtitle: `${formatCurrency(summary.discrepancyVolume)} at risk`,
      icon: AlertOctagon,
      accent: 'text-rose-400',
      activeBorder: 'border-rose-600/60',
    },
  ];

  const secondaryCategories = [
    {
      id: 'AMOUNT_MISMATCH' as StatusFilterOption,
      label: 'Amount Mismatch',
      count: summary.amountMismatch,
      color: 'bg-orange-400',
      textColor: 'text-orange-400',
      bgPill: 'bg-orange-950/30 border-orange-800/40',
    },
    {
      id: 'MISSING_INTERNAL' as StatusFilterOption,
      label: 'Missing Internal',
      count: summary.missingInternal,
      color: 'bg-rose-400',
      textColor: 'text-rose-400',
      bgPill: 'bg-rose-950/30 border-rose-800/40',
    },
    {
      id: 'MISSING_BANK' as StatusFilterOption,
      label: 'Missing Bank',
      count: summary.missingBank,
      color: 'bg-rose-500',
      textColor: 'text-rose-400',
      bgPill: 'bg-rose-950/30 border-rose-800/40',
    },
    {
      id: 'DUPLICATE' as StatusFilterOption,
      label: 'Duplicates',
      count: summary.duplicates,
      color: 'bg-purple-400',
      textColor: 'text-purple-400',
      bgPill: 'bg-purple-950/30 border-purple-800/40',
    },
  ];

  const total = summary.totalProcessed || 1;

  return (
    <div className="space-y-4">
      {/* 1. Primary Metrics Row (4 Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {primaryCards.map((card) => {
          const isSelected = activeFilter === card.id;
          const Icon = card.icon;

          return (
            <button
              key={card.title}
              onClick={() => {
                if (card.id === 'DISCREPANCIES') {
                  onSelectFilter('AMOUNT_MISMATCH');
                } else {
                  onSelectFilter(card.id);
                }
              }}
              className={`p-4 rounded-lg border text-left transition-colors bg-[#181B21] cursor-pointer ${
                isSelected
                  ? card.activeBorder || 'border-gray-400 ring-1 ring-gray-400'
                  : 'border-[#2A2F38] hover:border-[#3B4252]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-gray-400">{card.title}</span>
                <Icon className={`w-4 h-4 ${card.accent || 'text-gray-400'}`} />
              </div>
              <p className="text-2xl font-bold font-mono text-[#F3F4F6] tracking-tight">{card.count}</p>
              <p className="text-[11px] text-gray-400 truncate mt-1">{card.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* 2. Unified Financial Summary & Status Distribution Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Financial Reconciliation Summary (7 cols) */}
        <div className="lg:col-span-7 bg-[#181B21] p-4 rounded-lg border border-[#2A2F38] flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-[#2A2F38] pb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Financial Reconciliation Summary
            </h3>
            <span className="text-xs font-mono font-medium text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40">
              {matchRate}% Match Rate
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <p className="text-gray-400 text-[11px]">Bank Volume</p>
              <p className="font-mono font-bold text-[#F3F4F6] text-sm mt-0.5">
                {formatCurrency(summary.totalBankVolume)}
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-[11px]">Internal Volume</p>
              <p className="font-mono font-bold text-[#F3F4F6] text-sm mt-0.5">
                {formatCurrency(summary.totalInternalVolume)}
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-[11px]">Settled Volume</p>
              <p className="font-mono font-bold text-emerald-400 text-sm mt-0.5">
                {formatCurrency(summary.matchedVolume)}
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-[11px]">Unmatched / At-Risk</p>
              <p className="font-mono font-bold text-rose-400 text-sm mt-0.5">
                {formatCurrency(summary.discrepancyVolume)}
              </p>
            </div>
          </div>

          <div className="w-full bg-[#111318] rounded h-1.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-1.5 rounded transition-all duration-500"
              style={{ width: `${matchRate}%` }}
            />
          </div>
        </div>

        {/* Status Distribution & Secondary Discrepancy Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-[#181B21] p-4 rounded-lg border border-[#2A2F38] flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between border-b border-[#2A2F38] pb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Discrepancy Breakdown
            </h3>
            <span className="text-xs font-mono text-gray-400">
              {totalDiscrepancies} Exceptions
            </span>
          </div>

          {/* Stacked distribution bar */}
          <div className="h-2.5 w-full bg-[#111318] rounded flex overflow-hidden border border-[#2A2F38]">
            {summary.matched > 0 && (
              <div
                style={{ width: `${(summary.matched / total) * 100}%` }}
                className="bg-emerald-600 transition-all cursor-pointer"
                onClick={() => onSelectFilter('MATCHED')}
                title={`Matched: ${summary.matched}`}
              />
            )}
            {summary.review > 0 && (
              <div
                style={{ width: `${(summary.review / total) * 100}%` }}
                className="bg-amber-500 transition-all cursor-pointer"
                onClick={() => onSelectFilter('REVIEW')}
                title={`Review Required: ${summary.review}`}
              />
            )}
            {summary.amountMismatch > 0 && (
              <div
                style={{ width: `${(summary.amountMismatch / total) * 100}%` }}
                className="bg-orange-500 transition-all cursor-pointer"
                onClick={() => onSelectFilter('AMOUNT_MISMATCH')}
                title={`Amount Mismatch: ${summary.amountMismatch}`}
              />
            )}
            {summary.missingInternal > 0 && (
              <div
                style={{ width: `${(summary.missingInternal / total) * 100}%` }}
                className="bg-rose-500 transition-all cursor-pointer"
                onClick={() => onSelectFilter('MISSING_INTERNAL')}
                title={`Missing Internal: ${summary.missingInternal}`}
              />
            )}
            {summary.missingBank > 0 && (
              <div
                style={{ width: `${(summary.missingBank / total) * 100}%` }}
                className="bg-red-600 transition-all cursor-pointer"
                onClick={() => onSelectFilter('MISSING_BANK')}
                title={`Missing Bank: ${summary.missingBank}`}
              />
            )}
            {summary.duplicates > 0 && (
              <div
                style={{ width: `${(summary.duplicates / total) * 100}%` }}
                className="bg-purple-500 transition-all cursor-pointer"
                onClick={() => onSelectFilter('DUPLICATE')}
                title={`Duplicates: ${summary.duplicates}`}
              />
            )}
          </div>

          {/* Secondary Filter Buttons */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {secondaryCategories.map((cat) => {
              const isSelected = activeFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => onSelectFilter(cat.id)}
                  className={`px-2 py-1 rounded text-left flex items-center justify-between border transition-colors ${
                    isSelected
                      ? 'border-gray-400 bg-[#1E2229] text-white font-medium'
                      : 'border-[#2A2F38] bg-[#111318] text-gray-300 hover:border-[#3B4252]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <span className={`w-1.5 h-1.5 rounded-full ${cat.color} flex-shrink-0`} />
                    <span className="truncate text-[11px]">{cat.label}</span>
                  </div>
                  <span className="font-mono text-[11px] text-gray-400 font-semibold ml-1">
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
