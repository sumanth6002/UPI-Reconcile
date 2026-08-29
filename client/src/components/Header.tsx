import React from 'react';
import { ArrowLeftRight, ShieldCheck, Sparkles, RefreshCw } from 'lucide-react';

interface HeaderProps {
  onReset?: () => void;
  hasResults?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onReset, hasResults }) => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        <div className="flex items-center gap-3 py-3">
          <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400/30">
            <ArrowLeftRight className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                UPI Reconcile
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  v1.0
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400">
              Transaction Reconciliation & Discrepancy Detection Platform
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-400 bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-700/60">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Deterministic Scoring Engine</span>
          </div>

          {hasResults && (
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
              title="Start a new reconciliation"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
              <span>New Run</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
