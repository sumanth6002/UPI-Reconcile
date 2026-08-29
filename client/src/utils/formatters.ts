import { DiscrepancyType } from '../types/reconciliation';

export function formatCurrency(amount?: number | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function getStatusBadgeConfig(status: DiscrepancyType): {
  label: string;
  bg: string;
  text: string;
  border: string;
  dot: string;
  badgeClass: string;
} {
  switch (status) {
    case 'MATCHED':
      return {
        label: 'MATCHED',
        bg: 'bg-emerald-500/10',
        text: 'text-emerald-400',
        border: 'border-emerald-500/30',
        dot: 'bg-emerald-400',
        badgeClass: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
      };
    case 'REVIEW':
      return {
        label: 'REVIEW',
        bg: 'bg-amber-500/10',
        text: 'text-amber-400',
        border: 'border-amber-500/30',
        dot: 'bg-amber-400',
        badgeClass: 'bg-amber-950/60 text-amber-300 border-amber-500/40'
      };
    case 'AMOUNT_MISMATCH':
      return {
        label: 'AMOUNT MISMATCH',
        bg: 'bg-orange-500/10',
        text: 'text-orange-400',
        border: 'border-orange-500/30',
        dot: 'bg-orange-400',
        badgeClass: 'bg-orange-950/60 text-orange-300 border-orange-500/40'
      };
    case 'MISSING_INTERNAL':
      return {
        label: 'MISSING INTERNAL',
        bg: 'bg-rose-500/10',
        text: 'text-rose-400',
        border: 'border-rose-500/30',
        dot: 'bg-rose-400',
        badgeClass: 'bg-rose-950/60 text-rose-300 border-rose-500/40'
      };
    case 'MISSING_BANK':
      return {
        label: 'MISSING BANK',
        bg: 'bg-red-500/10',
        text: 'text-red-400',
        border: 'border-red-500/30',
        dot: 'bg-red-400',
        badgeClass: 'bg-red-950/60 text-red-300 border-red-500/40'
      };
    case 'DUPLICATE':
      return {
        label: 'DUPLICATE',
        bg: 'bg-purple-500/10',
        text: 'text-purple-400',
        border: 'border-purple-500/30',
        dot: 'bg-purple-400',
        badgeClass: 'bg-purple-950/60 text-purple-300 border-purple-500/40'
      };
    default:
      return {
        label: status,
        bg: 'bg-slate-500/10',
        text: 'text-slate-400',
        border: 'border-slate-500/30',
        dot: 'bg-slate-400',
        badgeClass: 'bg-slate-800 text-slate-300 border-slate-700'
      };
  }
}
