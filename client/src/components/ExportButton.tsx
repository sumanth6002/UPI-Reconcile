import React, { useState, useRef, useEffect } from 'react';
import { Download, FileSpreadsheet, FileJson } from 'lucide-react';
import { ReconciliationResponse } from '../types/reconciliation';

interface ExportButtonProps {
  data: ReconciliationResponse;
}

export const ExportButton: React.FC<ExportButtonProps> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium text-gray-200 hover:text-white bg-[#1E2229] hover:bg-[#2A2F38] border border-[#2A2F38] transition-colors cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-gray-400" />
        <span>Export Report</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-44 rounded bg-[#181B21] border border-[#2A2F38] shadow-2xl py-1 z-30">
          <button
            onClick={exportCSV}
            className="w-full text-left px-3.5 py-2 text-xs text-gray-300 hover:text-white hover:bg-[#1E2229] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-gray-400" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={exportJSON}
            className="w-full text-left px-3.5 py-2 text-xs text-gray-300 hover:text-white hover:bg-[#1E2229] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5 text-gray-400" />
            <span>Export JSON</span>
          </button>
        </div>
      )}
    </div>
  );
};
