import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, HelpCircle } from 'lucide-react';
import { ReconciliationItem } from '../types/reconciliation';
import { formatCurrency, getStatusBadgeConfig } from '../utils/formatters';

interface ResultsTableProps {
  items: ReconciliationItem[];
  onSelectRow: (item: ReconciliationItem) => void;
}

export const ResultsTable: React.FC<ResultsTableProps> = ({ items, onSelectRow }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const totalPages = Math.ceil(items.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const currentItems = items.slice(startIndex, startIndex + pageSize);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-[#181B21] rounded-lg border border-[#2A2F38] p-12 text-center">
        <HelpCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <h3 className="text-sm font-semibold text-[#F3F4F6] mb-1">No Matching Records Found</h3>
        <p className="text-xs text-gray-400">
          Try adjusting your search terms or status filters.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#181B21] rounded-lg border border-[#2A2F38] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#111318] text-gray-400 uppercase tracking-wider font-semibold border-b border-[#2A2F38] select-none">
            <tr>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Bank Tx ID</th>
              <th className="py-2.5 px-3">Internal Tx ID</th>
              <th className="py-2.5 px-3">Reference</th>
              <th className="py-2.5 px-3 text-right">Bank Amt</th>
              <th className="py-2.5 px-3 text-right">Internal Amt</th>
              <th className="py-2.5 px-3">Date</th>
              <th className="py-2.5 px-3">Confidence</th>
              <th className="py-2.5 px-3">Reason</th>
              <th className="py-2.5 px-2 text-center">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A2F38] text-gray-200">
            {currentItems.map((item) => {
              const badge = getStatusBadgeConfig(item.status);
              const bankTx = item.bankTransaction;
              const internalTx = item.internalTransaction;
              const primaryDate = bankTx?.normalizedDate || internalTx?.normalizedDate || bankTx?.rawDate || internalTx?.rawDate || '—';
              const primaryRef = bankTx?.rawReference || internalTx?.rawReference || '—';

              return (
                <tr
                  key={item.id}
                  onClick={() => onSelectRow(item)}
                  className="hover:bg-[#1E2229]/60 transition-colors cursor-pointer group"
                >
                  {/* Status Badge */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold border ${badge.badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                      {badge.label}
                    </span>
                  </td>

                  {/* Bank Transaction ID */}
                  <td className="py-2.5 px-3 font-mono text-gray-300 whitespace-nowrap">
                    {bankTx ? (
                      <span className="text-[11px] font-medium">{bankTx.rawTransactionId}</span>
                    ) : (
                      <span className="text-gray-400 italic">None</span>
                    )}
                  </td>

                  {/* Internal Transaction ID */}
                  <td className="py-2.5 px-3 font-mono text-gray-300 whitespace-nowrap">
                    {internalTx ? (
                      <span className="text-[11px] font-medium">{internalTx.rawTransactionId}</span>
                    ) : (
                      <span className="text-gray-400 italic">None</span>
                    )}
                  </td>

                  {/* Reference */}
                  <td className="py-2.5 px-3 font-mono text-gray-300 max-w-[130px] truncate text-[11px]" title={primaryRef}>
                    {primaryRef}
                  </td>

                  {/* Bank Amount */}
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono font-medium text-right text-gray-100">
                    {bankTx ? formatCurrency(bankTx.normalizedAmount) : <span className="text-gray-400">—</span>}
                  </td>

                  {/* Internal Amount */}
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono font-medium text-right">
                    {internalTx ? (
                      <span className={item.status === 'AMOUNT_MISMATCH' ? 'text-orange-400 font-bold' : 'text-gray-100'}>
                        {formatCurrency(internalTx.normalizedAmount)}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>

                  {/* Date */}
                  <td className="py-2.5 px-3 text-gray-400 font-mono text-[11px] whitespace-nowrap">
                    {primaryDate}
                  </td>

                  {/* Confidence Score Bar */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-12 bg-[#111318] rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${
                            item.confidenceScore >= 90
                              ? 'bg-emerald-500'
                              : item.confidenceScore >= 60
                              ? 'bg-amber-500'
                              : item.confidenceScore > 0
                              ? 'bg-orange-500'
                              : 'bg-gray-600'
                          }`}
                          style={{ width: `${item.confidenceScore}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-gray-300 font-medium w-7">
                        {item.confidenceScore}%
                      </span>
                    </div>
                  </td>

                  {/* Reason */}
                  <td className="py-2.5 px-3 text-gray-300 max-w-[160px] truncate text-[11px]" title={item.reason}>
                    {item.reason}
                  </td>

                  {/* Inspect Action */}
                  <td className="py-2.5 px-2 text-center whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectRow(item);
                      }}
                      className="p-1 rounded text-gray-400 group-hover:text-white group-hover:bg-[#2A2F38] transition-colors"
                      title="Inspect details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3 bg-[#111318] border-t border-[#2A2F38] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
        <div className="flex items-center gap-3">
          <span>
            Showing <strong className="text-gray-200 font-mono">{startIndex + 1}</strong>–
            <strong className="text-gray-200 font-mono">
              {Math.min(startIndex + pageSize, items.length)}
            </strong> of <strong className="text-gray-200 font-mono">{items.length}</strong> records
          </span>

          <div className="flex items-center gap-1.5">
            <span className="text-gray-400">Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-[#181B21] text-gray-200 rounded px-1.5 py-0.5 border border-[#2A2F38] focus:outline-none cursor-pointer font-mono"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-1.5 rounded bg-[#181B21] text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#2A2F38] border border-[#2A2F38] transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="px-2.5 py-0.5 font-mono text-[11px] text-gray-300">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded bg-[#181B21] text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#2A2F38] border border-[#2A2F38] transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
