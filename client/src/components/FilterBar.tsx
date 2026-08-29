import React from 'react';
import { Search, Filter, ArrowDownUp } from 'lucide-react';
import { StatusFilterOption } from '../types/reconciliation';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: StatusFilterOption;
  onStatusFilterChange: (status: StatusFilterOption) => void;
  sortBy: 'score_desc' | 'score_asc' | 'amount_desc' | 'amount_asc' | 'date_desc';
  onSortByChange: (sort: 'score_desc' | 'score_asc' | 'amount_desc' | 'amount_asc' | 'date_desc') => void;
  totalFilteredCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  totalFilteredCount
}) => {
  const filterOptions: { label: string; value: StatusFilterOption }[] = [
    { label: 'All Items', value: 'ALL' },
    { label: 'Matched', value: 'MATCHED' },
    { label: 'Review', value: 'REVIEW' },
    { label: 'Amount Mismatch', value: 'AMOUNT_MISMATCH' },
    { label: 'Missing Internal', value: 'MISSING_INTERNAL' },
    { label: 'Missing Bank', value: 'MISSING_BANK' },
    { label: 'Duplicate', value: 'DUPLICATE' }
  ];

  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by Tx ID, Reference, Date, Amount, Reason..."
          className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-800/80 border border-slate-700/80 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-200"
          >
            Clear
          </button>
        )}
      </div>

      {/* Filter and Sort Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1.5 rounded-xl border border-slate-700/80">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as StatusFilterOption)}
            className="bg-transparent text-xs text-slate-200 focus:outline-none font-medium cursor-pointer"
          >
            {filterOptions.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-200">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1.5 rounded-xl border border-slate-700/80">
          <ArrowDownUp className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as any)}
            className="bg-transparent text-xs text-slate-200 focus:outline-none font-medium cursor-pointer"
          >
            <option value="score_desc" className="bg-slate-900 text-slate-200">Confidence: High to Low</option>
            <option value="score_asc" className="bg-slate-900 text-slate-200">Confidence: Low to High</option>
            <option value="amount_desc" className="bg-slate-900 text-slate-200">Amount: High to Low</option>
            <option value="amount_asc" className="bg-slate-900 text-slate-200">Amount: Low to High</option>
            <option value="date_desc" className="bg-slate-900 text-slate-200">Date: Newest First</option>
          </select>
        </div>

        <span className="text-xs text-slate-400 px-2 font-mono">
          Showing <strong className="text-white">{totalFilteredCount}</strong> items
        </span>
      </div>
    </div>
  );
};
