import React, { useEffect, useState } from 'react';
import { Loader2, CheckCircle2 } from 'lucide-react';

export const LoadingOverlay: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    'Parsing Bank and Internal CSV files...',
    'Normalizing transaction IDs, dates and amounts...',
    'Matching references and candidate pairs...',
    'Evaluating confidence scores and variances...',
    'Generating reconciliation audit summary...'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-[#181B21] border border-[#2A2F38] rounded-lg p-6 max-w-sm w-full text-center shadow-2xl space-y-4">
        <div className="mx-auto w-10 h-10 rounded-full bg-[#111318] border border-[#2A2F38] flex items-center justify-center text-white">
          <Loader2 className="w-5 h-5 animate-spin text-gray-300" />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#F3F4F6]">Reconciling Transactions</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Processing uploaded statements
          </p>
        </div>

        <div className="space-y-2 text-left bg-[#111318] p-3 rounded border border-[#2A2F38]">
          {steps.map((step, idx) => {
            const isDone = idx < currentStep;
            const isCurrent = idx === currentStep;
            return (
              <div
                key={step}
                className={`flex items-center gap-2 text-xs transition-opacity duration-200 ${
                  isDone
                    ? 'text-emerald-400'
                    : isCurrent
                    ? 'text-[#F3F4F6] font-medium'
                    : 'text-gray-400'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 text-emerald-400" />
                ) : isCurrent ? (
                  <Loader2 className="w-3.5 h-3.5 flex-shrink-0 animate-spin text-gray-300" />
                ) : (
                  <div className="w-3.5 h-3.5 rounded-full border border-gray-600 flex-shrink-0" />
                )}
                <span className="truncate text-[11px]">{step}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
