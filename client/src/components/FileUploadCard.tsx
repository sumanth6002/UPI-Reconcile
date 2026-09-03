import React, { useRef, useState } from 'react';
import { UploadCloud, CheckCircle2, X, FileText, AlertCircle } from 'lucide-react';
import { formatFileSize } from '../utils/formatters';

interface FileUploadCardProps {
  title: string;
  subtitle: string;
  file: File | null;
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
  icon: React.ReactNode;
}

export const FileUploadCard: React.FC<FileUploadCardProps> = ({
  title,
  subtitle,
  file,
  onFileSelect,
  onFileRemove,
  icon
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setErrorMsg(null);

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      const selected = droppedFiles[0];
      if (!selected.name.toLowerCase().endsWith('.csv')) {
        setErrorMsg('Please upload a valid CSV file.');
        return;
      }
      onFileSelect(selected);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    if (e.target.files && e.target.files.length > 0) {
      const selected = e.target.files[0];
      if (!selected.name.toLowerCase().endsWith('.csv')) {
        setErrorMsg('Please upload a valid CSV file.');
        return;
      }
      onFileSelect(selected);
    }
  };

  return (
    <div
      className={`rounded-lg border transition-colors bg-[#181B21] ${
        file
          ? 'border-[#3B4252]'
          : isDragging
          ? 'border-gray-300 bg-[#1E2229]'
          : 'border-[#2A2F38] hover:border-[#3B4252]'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={handleInputChange}
      />

      <div className="p-5">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded bg-[#1E2229] border border-[#2A2F38] flex items-center justify-center text-gray-300">
            {icon}
          </div>
          <div>
            <h3 className="text-xs font-semibold text-[#F3F4F6]">{title}</h3>
            <p className="text-[11px] text-gray-400">{subtitle}</p>
          </div>
        </div>

        {file ? (
          <div className="rounded bg-[#111318] border border-[#2A2F38] p-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-medium text-[#F3F4F6] truncate">{file.name}</p>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                </div>
                <p className="text-[11px] text-gray-400 font-mono">{formatFileSize(file.size)}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onFileRemove}
              className="p-1 rounded text-gray-400 hover:text-rose-400 hover:bg-[#1E2229] transition-colors ml-2 flex-shrink-0"
              title="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border border-dashed rounded p-6 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-gray-400 bg-[#1E2229]'
                : 'border-[#2A2F38] hover:border-gray-500 hover:bg-[#1E2229]/40'
            }`}
          >
            <UploadCloud className="w-5 h-5 mx-auto mb-1.5 text-gray-400" />
            <p className="text-xs text-gray-300 mb-0.5">
              Drag and drop CSV here, or <span className="text-white underline font-medium">browse</span>
            </p>
            <p className="text-[11px] text-gray-400">CSV format up to 10MB</p>
          </div>
        )}

        {errorMsg && (
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-rose-400 bg-rose-950/30 p-2 rounded border border-rose-800/40">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
