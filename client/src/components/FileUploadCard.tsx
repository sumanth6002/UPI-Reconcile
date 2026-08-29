import React, { useRef, useState } from 'react';
import { UploadCloud, CheckCircle2, X, FileText, AlertCircle } from 'lucide-react';
import { formatFileSize } from '../utils/formatters';

interface FileUploadCardProps {
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  file: File | null;
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
  icon: React.ReactNode;
}

export const FileUploadCard: React.FC<FileUploadCardProps> = ({
  title,
  subtitle,
  badge,
  badgeColor,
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
        setErrorMsg('Please upload a valid .csv file.');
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
        setErrorMsg('Please upload a valid .csv file.');
        return;
      }
      onFileSelect(selected);
    }
  };

  return (
    <div
      className={`relative rounded-2xl border transition-all duration-200 ${
        file
          ? 'bg-slate-800/80 border-emerald-500/40 shadow-lg shadow-emerald-950/20'
          : isDragging
          ? 'bg-slate-800/90 border-emerald-400 ring-2 ring-emerald-500/20'
          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={handleInputChange}
      />

      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400">
              {icon}
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">{title}</h3>
              <p className="text-xs text-slate-400">{subtitle}</p>
            </div>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${badgeColor}`}>
            {badge}
          </span>
        </div>

        {file ? (
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 flex-shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium text-slate-200 truncate">{file.name}</p>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                </div>
                <p className="text-xs text-slate-400 font-mono">{formatFileSize(file.size)}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onFileRemove}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors ml-2 flex-shrink-0"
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
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-150 ${
              isDragging
                ? 'border-emerald-400 bg-emerald-500/5'
                : 'border-slate-700/80 hover:border-slate-600 hover:bg-slate-800/40'
            }`}
          >
            <UploadCloud className="w-9 h-9 mx-auto mb-2 text-slate-400 group-hover:text-emerald-400" />
            <p className="text-sm font-medium text-slate-200 mb-1">
              Drag and drop your CSV here, or <span className="text-emerald-400 underline">browse</span>
            </p>
            <p className="text-xs text-slate-500">Supports .csv (Max 10MB)</p>
          </div>
        )}

        {errorMsg && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-rose-400 bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
