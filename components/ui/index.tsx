'use client';
import { ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';

// ─── Card ───────────────────────────────────────────────
export function Card({ className, children, hover = false }: { className?: string; children: ReactNode; hover?: boolean }) {
  return (
    <div className={cn(
      'bg-[#0f1629] border border-white/[0.06] rounded-2xl',
      hover && 'card-hover',
      className
    )}>
      {children}
    </div>
  );
}

// ─── Badge ──────────────────────────────────────────────
const badgeStyles: Record<string, string> = {
  paid: 'bg-accent/10 text-accent border-accent/20',
  pending: 'bg-warn/10 text-warn border-warn/20',
  overdue: 'bg-danger/10 text-danger border-danger/20',
  draft: 'bg-white/10 text-white/50 border-white/10',
  income: 'bg-accent/10 text-accent border-accent/20',
  expense: 'bg-danger/10 text-danger border-danger/20',
  owed: 'bg-accent/10 text-accent border-accent/20',
  owe: 'bg-danger/10 text-danger border-danger/20',
};

export function Badge({ status, label }: { status: string; label?: string }) {
  const style = badgeStyles[status] || 'bg-white/10 text-white/60 border-white/10';
  return (
    <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border capitalize', style)}>
      {label || status}
    </span>
  );
}

// ─── Button ─────────────────────────────────────────────
interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  icon?: ReactNode;
}

const btnBase = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';
const btnVariants = {
  primary: 'bg-gradient-to-r from-accent to-emerald-400 text-black hover:shadow-lg hover:shadow-accent/20 hover:-translate-y-0.5',
  ghost: 'bg-white/[0.04] border border-white/[0.08] text-white/70 hover:bg-white/[0.07] hover:text-white',
  danger: 'bg-danger/10 border border-danger/20 text-danger hover:bg-danger/20',
  outline: 'border border-accent/40 text-accent hover:bg-accent/10',
};
const btnSizes = { sm: 'text-xs px-3 py-1.5', md: 'text-sm px-4 py-2.5', lg: 'text-sm px-6 py-3' };

export function Button({ children, onClick, variant = 'ghost', size = 'md', className, type = 'button', disabled, icon }: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(btnBase, btnVariants[variant], btnSizes[size], className)}
    >
      {icon}{children}
    </button>
  );
}

// ─── StatCard ────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  change?: string;
  changeDir?: 'up' | 'down' | 'neutral';
  color?: string;
  currency?: string;
}

export function StatCard({ label, value, icon, change, changeDir = 'neutral', color = '#00e5b0' }: StatCardProps) {
  return (
    <Card hover className="p-5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 -translate-y-8 translate-x-8"
        style={{ background: color }} />
      <div className="text-2xl mb-3">{icon}</div>
      <div className="text-xs text-white/40 uppercase tracking-widest mb-1.5">{label}</div>
      <div className="font-display font-black text-2xl lg:text-3xl mb-1.5" style={{ color }}>
        {value}
      </div>
      {change && (
        <div className={cn('text-xs flex items-center gap-1', {
          'text-accent': changeDir === 'up',
          'text-danger': changeDir === 'down',
          'text-white/40': changeDir === 'neutral',
        })}>
          {changeDir === 'up' && '↑'}{changeDir === 'down' && '↓'} {change}
        </div>
      )}
    </Card>
  );
}

// ─── Modal ───────────────────────────────────────────────
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  const sizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in" />
      <div
        className={cn('relative w-full bg-[#0f1629] border border-white/[0.08] rounded-2xl shadow-2xl animate-scale-in', sizes[size])}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
          <h3 className="font-display font-bold text-lg">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/5 text-white/50 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ─── Input ───────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, ...props }: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-[11px] text-white/40 uppercase tracking-widest">{label}</label>}
      <input
        className={cn(
          'w-full bg-[#162036] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none',
          'focus:border-accent/50 focus:bg-accent/[0.03] transition-colors',
          error && 'border-danger/50',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}

// ─── Select ──────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, options, className, ...props }: SelectProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-[11px] text-white/40 uppercase tracking-widest">{label}</label>}
      <select
        className={cn(
          'w-full bg-[#162036] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white outline-none',
          'focus:border-accent/50 transition-colors',
          className
        )}
        {...props}
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

// ─── Divider ─────────────────────────────────────────────
export function Divider() {
  return <div className="h-px bg-white/[0.06] my-4" />;
}

// ─── Empty State ─────────────────────────────────────────
export function EmptyState({ icon, title, description, action }: {
  icon: string; title: string; description?: string; action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <div className="font-display font-bold text-lg mb-2">{title}</div>
      {description && <p className="text-white/40 text-sm mb-6 max-w-xs">{description}</p>}
      {action}
    </div>
  );
}
