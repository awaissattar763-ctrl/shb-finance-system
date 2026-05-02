import { clsx, type ClassValue } from 'clsx';
import { format } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number, currency = 'PKR') {
  const symbols: Record<string, string> = { PKR: '₨', USD: '$', AED: 'د.إ', EUR: '€', GBP: '£' };
  const sym = symbols[currency] || currency;
  if (amount >= 1000000) return `${sym}${(amount / 1000000).toFixed(2)}M`;
  if (amount >= 1000) return `${sym}${(amount / 1000).toFixed(1)}K`;
  return `${sym}${amount.toLocaleString()}`;
}

export function formatDate(date: string) {
  try { return format(new Date(date), 'MMM dd, yyyy'); }
  catch { return date; }
}

export function generateId(prefix = 'ID') {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

export function generateInvoiceId(existing: string[]) {
  const nums = existing.map(id => parseInt(id.replace('INV-', ''))).filter(n => !isNaN(n));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `INV-${String(next).padStart(3, '0')}`;
}

export function getDaysOverdue(dueDate: string) {
  const due = new Date(dueDate);
  const today = new Date();
  const diff = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

export const ACCENT_COLORS = [
  '#00e5b0', '#7c6fff', '#ffbd59', '#ff4d6d',
  '#00b4d8', '#f77f00', '#06d6a0', '#ef476f'
];

export const CATEGORIES = ['Sales', 'Stock', 'Salaries', 'Rent', 'Utilities', 'Marketing', 'Transport', 'Other'];
