'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, Bell, Search, Plus, Download } from 'lucide-react';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const pageMeta: Record<string, { title: string; action?: string; actionHref?: string }> = {
  '/dashboard': { title: 'Dashboard' },
  '/invoices': { title: 'Invoices', action: 'New Invoice' },
  '/credit': { title: 'Credit Tracker', action: 'Add Credit' },
  '/transactions': { title: 'Transactions', action: 'Add Transaction' },
  '/analytics': { title: 'Analytics', action: 'Export Report' },
  '/ai-assistant': { title: 'AI Financial Assistant' },
  '/settings': { title: 'Settings' },
};

interface TopbarProps {
  onMenuClick: () => void;
  onAction?: () => void;
}

export default function Topbar({ onMenuClick, onAction }: TopbarProps) {
  const pathname = usePathname();
  const meta = pageMeta[pathname] || { title: 'SHB FinancePro' };
  const { getActiveBiz } = useStore();
  const biz = getActiveBiz();
  const [searchFocus, setSearchFocus] = useState(false);

  return (
    <header className="sticky top-0 z-30 h-16 glass border-b border-white/[0.06] flex items-center px-4 lg:px-8 gap-4">
      {/* Mobile menu */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-xl hover:bg-white/5 text-white/60 hover:text-white transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Title */}
      <div className="flex-1">
        <h1 className="font-display font-bold text-xl">{meta.title}</h1>
        <div className="text-[11px] text-white/30 hidden sm:block">
          {biz.icon} {biz.name} · {new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Search */}
      <div className={cn(
        'hidden md:flex items-center gap-2 px-3 py-2 rounded-xl border transition-all',
        searchFocus ? 'border-accent/50 bg-accent/5 w-56' : 'border-white/[0.06] bg-white/[0.03] w-44'
      )}>
        <Search size={14} className="text-white/30 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search..."
          onFocus={() => setSearchFocus(true)}
          onBlur={() => setSearchFocus(false)}
          className="bg-transparent outline-none text-sm w-full placeholder-white/30"
        />
        <kbd className="text-[10px] text-white/20 bg-white/5 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
      </div>

      {/* Notifications */}
      <button className="relative p-2 rounded-xl hover:bg-white/5 text-white/60 hover:text-white transition-colors">
        <Bell size={18} />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-danger" />
      </button>

      {/* Action button */}
      {meta.action && (
        <button
          onClick={onAction}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-accent to-emerald-400 text-black font-semibold text-sm hover:shadow-lg hover:shadow-accent/20 transition-all hover:-translate-y-0.5 active:translate-y-0"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">{meta.action}</span>
        </button>
      )}
    </header>
  );
}
