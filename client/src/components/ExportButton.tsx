import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileJson, Check } from 'lucide-react';
import { ReconciliationResponse } from '../types/reconciliation';

interface ExportButtonProps {
  data: ReconciliationResponse;
}

export const ExportButton: React.FC<ExportButtonProps> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const exportCSV = () => {
    const headers = [
      'Status',
      'Bank_Tx_ID',
      'Internal_Tx_ID',
      'Bank_Amount',
      'Internal_Amount',
      'Date',
      'Reference',
      'Confidence_Score',
      'Reason',
      'Explanation'
    ];

    const rows = data.results.map((r) => [
      r.status,
      r.bankTransaction?.rawTransactionId || '',
      r.internalTransaction?.rawTransactionId || '',
      r.bankTransaction?.normalizedAmount ?? '',
      r.internalTransaction?.normalizedAmount ?? '',
      r.bankTransaction?.normalizedDate || r.internalTransaction?.normalizedDate || '',
      `"${(r.bankTransaction?.rawReference || r.internalTransaction?.rawReference || '').replace(/"/g, '""')}"`,
      r.confidenceScore,
      `"${r.reason.replace(/"/g, '""')}"`,
      `"${r.explanation.replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `reconciliation_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsOpen(false);
  };

  const exportJSON = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `reconciliation_report_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer"
      >
        <Download className="w-4 h-4 text-emerald-400" />
        <span>Export Report</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl py-1 z-30 animate-fadeIn">
          <button
            onClick={exportCSV}
            className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800 flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Export as CSV</span>
          </button>
          <button
            onClick={exportJSON}
            className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800 flex items-center gap-2"
          >
            <FileJson className="w-4 h-4 text-blue-400" />
            <span>Export as JSON</span>
          </button>
        </div>
      )}
    </div>
  );
};
