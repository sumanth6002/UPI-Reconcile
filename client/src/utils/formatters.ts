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
  dot: string;
  badgeClass: string;
} {
  switch (status) {
    case 'MATCHED':
      return {
        label: 'MATCHED',
        dot: 'bg-emerald-400',
        badgeClass: 'bg-emerald-950/40 text-emerald-400 border-emerald-800/50'
      };
    case 'REVIEW':
      return {
        label: 'REVIEW',
        dot: 'bg-amber-400',
        badgeClass: 'bg-amber-950/40 text-amber-400 border-amber-800/50'
      };
    case 'AMOUNT_MISMATCH':
      return {
        label: 'AMOUNT MISMATCH',
        dot: 'bg-orange-400',
        badgeClass: 'bg-orange-950/40 text-orange-400 border-orange-800/50'
      };
    case 'MISSING_INTERNAL':
      return {
        label: 'MISSING INTERNAL',
        dot: 'bg-rose-400',
        badgeClass: 'bg-rose-950/40 text-rose-400 border-rose-800/50'
      };
    case 'MISSING_BANK':
      return {
        label: 'MISSING BANK',
        dot: 'bg-rose-400',
        badgeClass: 'bg-rose-950/40 text-rose-400 border-rose-800/50'
      };
    case 'DUPLICATE':
      return {
        label: 'DUPLICATE',
        dot: 'bg-purple-400',
        badgeClass: 'bg-purple-950/40 text-purple-400 border-purple-800/50'
      };
    default:
      return {
        label: status,
        dot: 'bg-gray-400',
        badgeClass: 'bg-[#1E2229] text-[#9CA3AF] border-[#2A2F38]'
      };
  }
}
