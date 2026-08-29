import React from 'react';
import { Building2, Layers, Play, Sparkles, FileCode } from 'lucide-react';
import { FileUploadCard } from './FileUploadCard';
import { createSampleFiles } from '../services/sampleData';

interface UploadSectionProps {
  bankFile: File | null;
  internalFile: File | null;
  onBankFileSelect: (file: File) => void;
  onInternalFileSelect: (file: File) => void;
  onBankFileRemove: () => void;
  onInternalFileRemove: () => void;
  onStartReconcile: () => void;
  isProcessing: boolean;
}

export const UploadSection: React.FC<UploadSectionProps> = ({
  bankFile,
  internalFile,
  onBankFileSelect,
  onInternalFileSelect,
  onBankFileRemove,
  onInternalFileRemove,
  onStartReconcile,
  isProcessing
}) => {
  const isReady = !!bankFile && !!internalFile && !isProcessing;

  const handleLoadSample = () => {
    const { bankFile: sBank, internalFile: sInternal } = createSampleFiles();
    onBankFileSelect(sBank);
    onInternalFileSelect(sInternal);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-lg font-semibold text-white">Upload Transaction Files</h2>
          <p className="text-xs text-slate-400">
            Upload your Bank/UPI settlement statement alongside your Internal ledger to automatically match & audit records.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-750 text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 hover:border-emerald-500/50 shadow-sm transition-all flex-shrink-0"
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>Load Demo Sample Data</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FileUploadCard
          title="Bank / UPI Statement"
          subtitle="Statement from Bank, Payment Gateway, or NPCI"
          badge="Source: Bank"
          badgeColor="bg-blue-500/10 text-blue-400 border-blue-500/30"
          file={bankFile}
          onFileSelect={onBankFileSelect}
          onFileRemove={onBankFileRemove}
          icon={<Building2 className="w-5 h-5" />}
        />

        <FileUploadCard
          title="Internal Ledger / Orders"
          subtitle="Records from your internal database or ERP"
          badge="Source: Internal"
          badgeColor="bg-purple-500/10 text-purple-400 border-purple-500/30"
          file={internalFile}
          onFileSelect={onInternalFileSelect}
          onFileRemove={onInternalFileRemove}
          icon={<Layers className="w-5 h-5" />}
        />
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <FileCode className="w-4 h-4 text-slate-500" />
          <span>Expected headers: <code className="text-slate-300 bg-slate-800 px-1 py-0.5 rounded">date</code>, <code className="text-slate-300 bg-slate-800 px-1 py-0.5 rounded">amount</code>, <code className="text-slate-300 bg-slate-800 px-1 py-0.5 rounded">reference</code>, <code className="text-slate-300 bg-slate-800 px-1 py-0.5 rounded">transaction_id</code></span>
        </div>

        <button
          type="button"
          disabled={!isReady}
          onClick={onStartReconcile}
          className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition-all duration-200 ${
            isReady
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-600/30 hover:scale-[1.01] active:scale-[0.99] cursor-pointer'
              : 'bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed'
          }`}
        >
          <Play className={`w-4 h-4 fill-current ${isReady ? 'text-white' : 'text-slate-500'}`} />
          <span>Start Reconciliation</span>
        </button>
      </div>
    </div>
  );
};
