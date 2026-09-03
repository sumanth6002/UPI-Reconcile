import React from 'react';
import { Search, Filter, ArrowDownUp, X } from 'lucide-react';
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
    { label: 'All Statuses', value: 'ALL' },
    { label: 'Matched', value: 'MATCHED' },
    { label: 'Review Required', value: 'REVIEW' },
    { label: 'Amount Mismatch', value: 'AMOUNT_MISMATCH' },
    { label: 'Missing Internal', value: 'MISSING_INTERNAL' },
    { label: 'Missing Bank', value: 'MISSING_BANK' },
    { label: 'Duplicate', value: 'DUPLICATE' }
  ];

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#181B21] p-3 rounded-lg border border-[#2A2F38]">
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by ID, reference RRN, amount, reason..."
          className="w-full pl-9 pr-8 py-1.5 text-xs rounded bg-[#111318] border border-[#2A2F38] text-[#F3F4F6] placeholder:text-gray-400 focus:outline-none focus:border-gray-400 font-mono transition-colors"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-0.5"
            title="Clear search"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Filter and Sort Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 bg-[#111318] px-2.5 py-1.5 rounded border border-[#2A2F38]">
          <Filter className="w-3 h-3 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as StatusFilterOption)}
            className="bg-transparent text-xs text-gray-200 focus:outline-none cursor-pointer"
          >
            {filterOptions.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#181B21] text-gray-200">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 bg-[#111318] px-2.5 py-1.5 rounded border border-[#2A2F38]">
          <ArrowDownUp className="w-3 h-3 text-gray-400" />
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as any)}
            className="bg-transparent text-xs text-gray-200 focus:outline-none cursor-pointer"
          >
            <option value="score_desc" className="bg-[#181B21] text-gray-200">Confidence: High to Low</option>
            <option value="score_asc" className="bg-[#181B21] text-gray-200">Confidence: Low to High</option>
            <option value="amount_desc" className="bg-[#181B21] text-gray-200">Amount: High to Low</option>
            <option value="amount_asc" className="bg-[#181B21] text-gray-200">Amount: Low to High</option>
            <option value="date_desc" className="bg-[#181B21] text-gray-200">Date: Newest First</option>
          </select>
        </div>

        <span className="text-xs text-gray-400 px-1 font-mono">
          <strong className="text-white">{totalFilteredCount}</strong> items
        </span>
      </div>
    </div>
  );
};
