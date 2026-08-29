import React, { useEffect, useState } from 'react';
import { Loader2, Database, Search, CheckCircle2, Shield } from 'lucide-react';

export const LoadingOverlay: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    'Parsing Bank and Internal CSV files...',
    'Normalizing transaction IDs, dates & currency amounts...',
    'Indexing reference codes and candidate matches...',
    'Executing deterministic scoring & discrepancy detection...',
    'Compiling reconciliation audit summary...'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl space-y-6">
        <div className="relative mx-auto w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 animate-ping" />
          <div className="relative rounded-full bg-slate-800 p-4 border border-emerald-500/40 text-emerald-400">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">Analyzing Transactions...</h3>
          <p className="text-xs text-slate-400 mt-1">
            Running reconciliation engine against Bank and Internal datasets
          </p>
        </div>

        <div className="space-y-2.5 text-left bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          {steps.map((step, idx) => {
            const isDone = idx < currentStep;
            const isCurrent = idx === currentStep;
            return (
              <div
                key={step}
                className={`flex items-center gap-2.5 text-xs transition-opacity duration-300 ${
                  isDone
                    ? 'text-emerald-400'
                    : isCurrent
                    ? 'text-slate-100 font-medium'
                    : 'text-slate-600'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 text-emerald-400" />
                ) : isCurrent ? (
                  <Loader2 className="w-3.5 h-3.5 flex-shrink-0 animate-spin text-emerald-400" />
                ) : (
                  <div className="w-3.5 h-3.5 rounded-full border border-slate-700 flex-shrink-0" />
                )}
                <span className="truncate">{step}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
