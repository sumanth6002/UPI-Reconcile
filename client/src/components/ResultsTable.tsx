import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, ShieldAlert, Check, HelpCircle } from 'lucide-react';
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
      <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-12 text-center">
        <HelpCircle className="w-10 h-10 text-slate-500 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-200 mb-1">No Transactions Found</h3>
        <p className="text-xs text-slate-400">
          Try adjusting your search terms or filter criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/70 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 select-none">
            <tr>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Bank Tx ID</th>
              <th className="py-3.5 px-4">Internal Tx ID</th>
              <th className="py-3.5 px-4">Bank Amt</th>
              <th className="py-3.5 px-4">Internal Amt</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4">Reference</th>
              <th className="py-3.5 px-4">Confidence</th>
              <th className="py-3.5 px-4">Reason</th>
              <th className="py-3.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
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
                  className="hover:bg-slate-800/50 transition-colors cursor-pointer group"
                >
                  {/* Status Badge */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badge.badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                      {badge.label}
                    </span>
                  </td>

                  {/* Bank Transaction ID */}
                  <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                    {bankTx ? (
                      <span className="bg-slate-800/80 px-2 py-0.5 rounded text-[11px] border border-slate-700/60 text-blue-300">
                        {bankTx.rawTransactionId}
                      </span>
                    ) : (
                      <span className="text-slate-500 italic">None</span>
                    )}
                  </td>

                  {/* Internal Transaction ID */}
                  <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                    {internalTx ? (
                      <span className="bg-slate-800/80 px-2 py-0.5 rounded text-[11px] border border-slate-700/60 text-purple-300">
                        {internalTx.rawTransactionId}
                      </span>
                    ) : (
                      <span className="text-slate-500 italic">None</span>
                    )}
                  </td>

                  {/* Bank Amount */}
                  <td className="py-3 px-4 whitespace-nowrap font-medium">
                    {bankTx ? (
                      <span className="text-slate-100">
                        {formatCurrency(bankTx.normalizedAmount)}
                      </span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>

                  {/* Internal Amount */}
                  <td className="py-3 px-4 whitespace-nowrap font-medium">
                    {internalTx ? (
                      <span
                        className={
                          item.status === 'AMOUNT_MISMATCH'
                            ? 'text-orange-400 font-bold underline decoration-dotted'
                            : 'text-slate-100'
                        }
                      >
                        {formatCurrency(internalTx.normalizedAmount)}
                      </span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>

                  {/* Date */}
                  <td className="py-3 px-4 text-slate-300 font-mono whitespace-nowrap">
                    {primaryDate}
                  </td>

                  {/* Reference */}
                  <td className="py-3 px-4 font-mono text-slate-300 max-w-[150px] truncate" title={primaryRef}>
                    {primaryRef}
                  </td>

                  {/* Confidence Score Bar */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${
                            item.confidenceScore >= 90
                              ? 'bg-emerald-400'
                              : item.confidenceScore >= 60
                              ? 'bg-amber-400'
                              : item.confidenceScore > 0
                              ? 'bg-orange-400'
                              : 'bg-slate-600'
                          }`}
                          style={{ width: `${item.confidenceScore}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-slate-300 w-8">
                        {item.confidenceScore}%
                      </span>
                    </div>
                  </td>

                  {/* Reason */}
                  <td className="py-3 px-4 text-slate-300 max-w-[200px] truncate" title={item.reason}>
                    {item.reason}
                  </td>

                  {/* Action */}
                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectRow(item);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 text-slate-400 group-hover:text-emerald-400 group-hover:bg-slate-750 transition-colors"
                      title="View Details"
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
      <div className="p-4 bg-slate-950/90 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span>
            Showing <strong className="text-slate-200">{startIndex + 1}</strong> to{' '}
            <strong className="text-slate-200">
              {Math.min(startIndex + pageSize, items.length)}
            </strong>{' '}
            of <strong className="text-slate-200">{items.length}</strong> records
          </span>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-800 text-slate-200 rounded px-2 py-0.5 border border-slate-700 focus:outline-none cursor-pointer"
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
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 py-1 font-mono text-slate-200">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
