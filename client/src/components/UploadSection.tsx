import React from 'react';
import { Building2, Layers, Play, Sparkles } from 'lucide-react';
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
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="bg-[#181B21] p-5 rounded-lg border border-[#2A2F38] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#F3F4F6]">Upload Transaction Files</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Upload your Bank statement and Internal ledger CSVs to begin reconciliation.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-[#1E2229] hover:bg-[#2A2F38] text-gray-200 border border-[#2A2F38] transition-colors flex-shrink-0 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-gray-400" />
          <span>Load Demo Sample Data</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FileUploadCard
          title="Bank / UPI Statement"
          subtitle="Bank, PG, or settlement statement"
          file={bankFile}
          onFileSelect={onBankFileSelect}
          onFileRemove={onBankFileRemove}
          icon={<Building2 className="w-4 h-4" />}
        />

        <FileUploadCard
          title="Internal Transactions / Ledger"
          subtitle="Internal database or ERP export"
          file={internalFile}
          onFileSelect={onInternalFileSelect}
          onFileRemove={onInternalFileRemove}
          icon={<Layers className="w-4 h-4" />}
        />
      </div>

      <div className="bg-[#181B21] p-4 rounded-lg border border-[#2A2F38] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs text-gray-400">
          Columns: <code className="text-gray-300 font-mono">date</code>, <code className="text-gray-300 font-mono">amount</code>, <code className="text-gray-300 font-mono">reference</code>, <code className="text-gray-300 font-mono">transaction_id</code>
        </div>

        <button
          type="button"
          disabled={!isReady}
          onClick={onStartReconcile}
          className={`w-full sm:w-auto px-5 py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            isReady
              ? 'bg-[#F3F4F6] hover:bg-white text-[#0B0D10] cursor-pointer'
              : 'bg-[#1E2229] text-gray-400 border border-[#2A2F38] cursor-not-allowed'
          }`}
        >
          <Play className={`w-3.5 h-3.5 fill-current ${isReady ? 'text-[#0B0D10]' : 'text-gray-400'}`} />
          <span>Start Reconciliation</span>
        </button>
      </div>
    </div>
  );
};
