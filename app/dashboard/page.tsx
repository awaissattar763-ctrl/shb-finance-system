'use client';
import { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useStore } from '@/lib/store';
import { formatCurrency, formatDate } from '@/lib/utils';
import { StatCard, Card, Badge } from '@/components/ui';
import { TrendingUp, TrendingDown, ArrowUpRight, Users, FileText } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const monthlyData = [
  { month: 'Nov', income: 320000, expense: 180000 },
  { month: 'Dec', income: 410000, expense: 220000 },
  { month: 'Jan', income: 380000, expense: 210000 },
  { month: 'Feb', income: 520000, expense: 290000 },
  { month: 'Mar', income: 490000, expense: 310000 },
  { month: 'Apr', income: 842500, expense: 318200 },
];

const expenseCategories = [
  { name: 'Stock', value: 63, color: '#00e5b0' },
  { name: 'Operations', value: 24, color: '#7c6fff' },
  { name: 'Salaries', value: 10, color: '#ffbd59' },
  { name: 'Other', value: 3, color: '#ff4d6d' },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0f1629] border border-white/10 rounded-xl p-3 shadow-2xl">
      <p className="text-white/50 text-xs mb-2">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="text-sm font-semibold" style={{ color: p.color }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const { getBizInvoices, getBizTransactions, getBizCredits, getActiveBiz } = useStore();
  const invoices = getBizInvoices();
  const transactions = getBizTransactions();
  const credits = getBizCredits();
  const biz = getActiveBiz();

  const totalRevenue = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const netProfit = totalRevenue - totalExpenses;
  const outstanding = credits.filter(c => c.type === 'owed').reduce((s, c) => s + (c.amount - c.paid), 0);
  const overdueInvoices = invoices.filter(i => i.status === 'overdue');

  return (
    <AppShell>
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Revenue" value={formatCurrency(totalRevenue, biz.currency)} icon="💰" change="↑ 12.4% vs last month" changeDir="up" color="#00e5b0" />
        <StatCard label="Total Expenses" value={formatCurrency(totalExpenses, biz.currency)} icon="📤" change="↑ 5.1% vs last month" changeDir="down" color="#7c6fff" />
        <StatCard label="Net Profit" value={formatCurrency(netProfit, biz.currency)} icon="📈" change="↑ 18.2% this month" changeDir="up" color="#ffbd59" />
        <StatCard label="Outstanding" value={formatCurrency(outstanding, biz.currency)} icon="⏳" change={`${credits.filter(c=>c.type==='owed'&&c.paid<c.amount).length} clients pending`} changeDir="neutral" color="#ff4d6d" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Area Chart */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display font-bold text-base">Income vs Expenses</h3>
              <p className="text-white/40 text-xs mt-0.5">Last 6 months overview</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-white/50"><span className="w-3 h-0.5 bg-accent rounded-full inline-block"/>Income</span>
              <span className="flex items-center gap-1.5 text-white/50"><span className="w-3 h-0.5 bg-accent2 rounded-full inline-block"/>Expenses</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00e5b0" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#00e5b0" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c6fff" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#7c6fff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: '#5a7090', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#5a7090', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₨${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="income" name="Income" stroke="#00e5b0" strokeWidth={2} fill="url(#income)" />
              <Area type="monotone" dataKey="expense" name="Expenses" stroke="#7c6fff" strokeWidth={2} fill="url(#expense)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Pie Chart */}
        <Card className="p-5">
          <h3 className="font-display font-bold text-base mb-1">Expense Breakdown</h3>
          <p className="text-white/40 text-xs mb-4">By category</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={expenseCategories} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {expenseCategories.map((entry, index) => (
                  <Cell key={index} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip formatter={(v: any) => `${v}%`} contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {expenseCategories.map(c => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                  <span className="text-white/60">{c.name}</span>
                </div>
                <span className="font-semibold">{c.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Transactions */}
        <Card>
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <div>
              <h3 className="font-display font-bold text-sm">Recent Transactions</h3>
              <p className="text-white/40 text-xs mt-0.5">Latest activity</p>
            </div>
            <a href="/transactions" className="text-xs text-accent hover:underline flex items-center gap-1">View All <ArrowUpRight size={12}/></a>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {transactions.slice(0, 5).map(tx => (
              <div key={tx.id} className="flex items-center gap-3 px-5 py-3.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm flex-shrink-0 ${tx.type === 'income' ? 'bg-accent/10' : 'bg-danger/10'}`}>
                  {tx.type === 'income' ? '💰' : '📤'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{tx.description}</p>
                  <p className="text-xs text-white/40">{formatDate(tx.date)} · {tx.category}</p>
                </div>
                <div className={`font-display font-bold text-sm ${tx.type === 'income' ? 'text-accent' : 'text-danger'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Invoice Summary */}
        <Card>
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <div>
              <h3 className="font-display font-bold text-sm">Invoice Overview</h3>
              <p className="text-white/40 text-xs mt-0.5">{invoices.length} total invoices</p>
            </div>
            <a href="/invoices" className="text-xs text-accent hover:underline flex items-center gap-1">Manage <ArrowUpRight size={12}/></a>
          </div>
          {/* Status summary */}
          <div className="grid grid-cols-4 divide-x divide-white/[0.06] border-b border-white/[0.06]">
            {(['paid','pending','overdue','draft'] as const).map(s => {
              const count = invoices.filter(i => i.status === s).length;
              const colors: Record<string, string> = { paid:'#00e5b0', pending:'#ffbd59', overdue:'#ff4d6d', draft:'#5a7090' };
              return (
                <div key={s} className="py-4 text-center">
                  <div className="font-display font-black text-xl" style={{ color: colors[s] }}>{count}</div>
                  <div className="text-[10px] text-white/40 uppercase tracking-wider capitalize mt-0.5">{s}</div>
                </div>
              );
            })}
          </div>
          <div className="divide-y divide-white/[0.04]">
            {invoices.slice(0, 4).map(inv => (
              <div key={inv.id} className="flex items-center gap-3 px-5 py-3.5">
                <div className="w-9 h-9 rounded-xl bg-white/[0.04] flex items-center justify-center text-sm">🧾</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{inv.client}</p>
                  <p className="text-xs text-white/40">{inv.id} · Due {formatDate(inv.due)}</p>
                </div>
                <div className="text-right">
                  <div className="font-display font-bold text-sm">{formatCurrency(inv.amount)}</div>
                  <Badge status={inv.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
