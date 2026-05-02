'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import {
  LayoutDashboard, FileText, CreditCard, ArrowLeftRight,
  BarChart3, Settings, Plus, ChevronDown, X, Bot,
  Building2, LogOut, HelpCircle, TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/invoices', icon: FileText, label: 'Invoices', badge: 'new' },
  { href: '/credit', icon: CreditCard, label: 'Credit Tracker' },
  { href: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { href: '/analytics', icon: BarChart3, label: 'Analytics' },
  { href: '/ai-assistant', icon: Bot, label: 'AI Assistant', accent: true },
];

const bottomItems = [
  { href: '/settings', icon: Settings, label: 'Settings' },
  { href: '/help', icon: HelpCircle, label: 'Help & Support' },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { businesses, activeBizId, setActiveBiz, addBusiness } = useStore();
  const [bizMenuOpen, setBizMenuOpen] = useState(false);
  const activeBiz = businesses.find(b => b.id === activeBizId) || businesses[0];

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="sidebar-overlay lg:hidden" onClick={onClose} />
      )}

      <aside className={cn(
        'fixed top-0 left-0 bottom-0 w-64 z-50 flex flex-col',
        'bg-[#0a0e1c] border-r border-white/[0.06]',
        'transition-transform duration-300 ease-in-out',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
          <div>
            <div className="font-display font-black text-xl gradient-text tracking-tight">SHB FinancePro</div>
            <div className="text-[10px] text-[#3a5070] uppercase tracking-[2px] mt-0.5">v2.0 · Business Suite</div>
          </div>
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg hover:bg-white/5 text-[#3a5070] hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Business Switcher */}
        <div className="p-3 border-b border-white/[0.06] relative">
          <button
            onClick={() => setBizMenuOpen(!bizMenuOpen)}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#111827] border border-white/[0.06] hover:border-accent/30 transition-all group"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
              style={{ background: `${activeBiz.color}20` }}>
              {activeBiz.icon}
            </div>
            <div className="flex-1 text-left min-w-0">
              <div className="text-[10px] text-[#3a5070] uppercase tracking-wider">Active Business</div>
              <div className="text-sm font-semibold truncate flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" style={{ boxShadow: '0 0 6px #00e5b0' }} />
                {activeBiz.name}
              </div>
            </div>
            <ChevronDown size={14} className={cn('text-[#3a5070] transition-transform', bizMenuOpen && 'rotate-180')} />
          </button>

          {bizMenuOpen && (
            <div className="absolute top-full left-3 right-3 mt-1 bg-[#0f1629] border border-white/[0.06] rounded-xl overflow-hidden z-50 shadow-2xl animate-scale-in">
              {businesses.map(biz => (
                <button
                  key={biz.id}
                  onClick={() => { setActiveBiz(biz.id); setBizMenuOpen(false); }}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-white/5',
                    biz.id === activeBizId ? 'text-accent' : 'text-white/70'
                  )}
                >
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-base"
                    style={{ background: `${biz.color}20` }}>{biz.icon}</div>
                  <span className="flex-1 text-left font-medium">{biz.name}</span>
                  {biz.id === activeBizId && <div className="w-1.5 h-1.5 rounded-full bg-accent" />}
                </button>
              ))}
              <div className="border-t border-white/[0.06]">
                <button
                  onClick={() => { setBizMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#3a5070] hover:text-white hover:bg-white/5 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/5">
                    <Plus size={14} />
                  </div>
                  Add New Business
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="text-[10px] text-[#2a4060] uppercase tracking-[1.5px] px-3 py-2">Main Menu</div>
          {navItems.map(item => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative group',
                  active
                    ? 'bg-accent/10 text-accent'
                    : item.accent
                    ? 'text-white/60 hover:bg-white/5 hover:text-accent'
                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                )}
              >
                {active && (
                  <div className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-accent" />
                )}
                <item.icon size={17} className={cn(active && 'text-accent', item.accent && !active && 'text-accent/60')} />
                <span className="flex-1">{item.label}</span>
                {item.badge && !active && (
                  <span className="text-[9px] bg-accent/20 text-accent px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wide">
                    {item.badge}
                  </span>
                )}
                {item.accent && (
                  <div className="w-1.5 h-1.5 rounded-full bg-accent/60 animate-pulse" />
                )}
              </Link>
            );
          })}

          <div className="text-[10px] text-[#2a4060] uppercase tracking-[1.5px] px-3 py-2 mt-4">System</div>
          {bottomItems.map(item => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  active ? 'bg-accent/10 text-accent' : 'text-white/60 hover:bg-white/5 hover:text-white'
                )}
              >
                <item.icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-white/[0.06]">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#111827]">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-accent2 flex items-center justify-center font-display font-black text-sm text-black">
              SH
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">SHB Admin</div>
              <div className="text-[10px] text-[#3a5070]">Owner · All Access</div>
            </div>
            <button className="p-1.5 rounded-lg hover:bg-white/10 text-[#3a5070] hover:text-white transition-colors">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
