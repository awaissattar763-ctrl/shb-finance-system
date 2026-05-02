'use client';
import AppShell from '@/components/layout/AppShell';
import { useStore } from '@/lib/store';
import { formatCurrency } from '@/lib/utils';
import { Card, StatCard } from '@/components/ui';
import { CATEGORIES } from '@/lib/utils';
import {
  BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadarChart,
  Radar, PolarGrid, PolarAngleAxis
} from 'recharts';

const monthlyData = [
  { month: 'Nov', income: 320000, expense: 180000, profit: 140000 },
  { month: 'Dec', income: 410000, expense: 220000, profit: 190000 },
  { month: 'Jan', income: 380000, expense: 210000, profit: 170000 },
  { month: 'Feb', income: 520000, expense: 290000, profit: 230000 },
  { month: 'Mar', income: 490000, expense: 310000, profit: 180000 },
  { month: 'Apr', income: 842500, expense: 318200, profit: 524300 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0f1629] border border-white/10 rounded-xl p-3 shadow-2xl text-xs">
      <p className="text-white/50 mb-2 font-semibold">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="font-bold">
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const { getBizTransactions, getBizInvoices, getBizCredits, getActiveBiz } = useStore();
  const transactions = getBizTransactions();
  const invoices = getBizInvoices();
  const credits = getBizCredits();
  const biz = getActiveBiz();

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const collectionRate = invoices.length > 0 ? Math.round((invoices.filter(i => i.status === 'paid').length / invoices.length) * 100) : 0;

  // Category breakdown
  const catData = CATEGORIES.slice(0, 5).map(cat => ({
    name: cat,
    amount: transactions.filter(t => t.category === cat && t.type === 'expense').reduce((s, t) => s + t.amount, 0),
  })).filter(c => c.amount > 0);

  // Invoice status pie
  const invStatus = [
    { name: 'Paid', value: invoices.filter(i => i.status === 'paid').length, color: '#00e5b0' },
    { name: 'Pending', value: invoices.filter(i => i.status === 'pending').length, color: '#ffbd59' },
    { name: 'Overdue', value: invoices.filter(i => i.status === 'overdue').length, color: '#ff4d6d' },
    { name: 'Draft', value: invoices.filter(i => i.status === 'draft').length, color: '#5a7090' },
  ].filter(s => s.value > 0);

  const radarData = [
    { subject: 'Revenue', A: 85 },
    { subject: 'Collection', A: collectionRate },
    { subject: 'Profit Margin', A: Math.round(((totalIncome - totalExpense) / (totalIncome || 1)) * 100) },
    { subject: 'Client Growth', A: 72 },
    { subject: 'Cash Flow', A: 78 },
    { subject: 'Efficiency', A: 68 },
  ];

  return (
    <AppShell>
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Revenue" value={formatCurrency(totalIncome, biz.currency)} icon="💰" change="6 months" color="#00e5b0" />
        <StatCard label="Net Profit" value={formatCurrency(totalIncome - totalExpense, biz.currency)} icon="📈" change={`${Math.round(((totalIncome-totalExpense)/Math.max(totalIncome,1))*100)}% margin`} changeDir="up" color="#7c6fff" />
        <StatCard label="Collection Rate" value={`${collectionRate}%`} icon="🎯" change={`${invoices.filter(i=>i.status==='paid').length}/${invoices.length} invoices`} changeDir={collectionRate >= 70 ? 'up' : 'down'} color="#ffbd59" />
        <StatCard label="Active Clients" value={new Set(invoices.map(i => i.client)).size} icon="👥" change={`${invoices.length} total invoices`} color="#ff4d6d" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Monthly Profit Trend */}
        <Card className="lg:col-span-2 p-5">
          <h3 className="font-display font-bold text-base mb-1">Monthly Profit Trend</h3>
          <p className="text-white/40 text-xs mb-5">Income · Expenses · Net Profit</p>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={monthlyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#5a7090', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#5a7090', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₨${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="income" name="Income" fill="#00e5b0" radius={[4,4,0,0]} fillOpacity={0.8} />
              <Bar dataKey="expense" name="Expenses" fill="#7c6fff" radius={[4,4,0,0]} fillOpacity={0.8} />
              <Bar dataKey="profit" name="Profit" fill="#ffbd59" radius={[4,4,0,0]} fillOpacity={0.9} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Performance Radar */}
        <Card className="p-5">
          <h3 className="font-display font-bold text-base mb-1">Business Health</h3>
          <p className="text-white/40 text-xs mb-4">Performance score</p>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#5a7090', fontSize: 10 }} />
              <Radar name="Score" dataKey="A" stroke="#00e5b0" fill="#00e5b0" fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Expense by Category */}
        <Card className="p-5">
          <h3 className="font-display font-bold text-base mb-1">Expenses by Category</h3>
          <p className="text-white/40 text-xs mb-5">Where the money goes</p>
          {catData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={catData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#5a7090', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₨${(v/1000).toFixed(0)}K`} />
                <YAxis dataKey="name" type="category" tick={{ fill: '#7a90a8', fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="amount" name="Amount" fill="#7c6fff" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-40 text-white/30 text-sm">No expense data yet</div>
          )}
        </Card>

        {/* Invoice Status Donut + Table */}
        <Card className="p-5">
          <h3 className="font-display font-bold text-base mb-1">Invoice Status</h3>
          <p className="text-white/40 text-xs mb-4">Distribution</p>
          <div className="flex items-center gap-6">
            <div className="flex-shrink-0">
              <ResponsiveContainer width={140} height={140}>
                <PieChart>
                  <Pie data={invStatus.length > 0 ? invStatus : [{name:'No data',value:1,color:'#2a3d5e'}]} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                    {(invStatus.length > 0 ? invStatus : [{color:'#2a3d5e'}]).map((entry, index) => (
                      <Cell key={index} fill={entry.color} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any, n: any) => [v, n]} contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {invStatus.map(s => (
                <div key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                    <span className="text-sm text-white/60">{s.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold" style={{ color: s.color }}>{s.value}</span>
                    <span className="text-xs text-white/30">({Math.round((s.value/invoices.length)*100)}%)</span>
                  </div>
                </div>
              ))}
              {invStatus.length === 0 && <p className="text-white/30 text-sm">No invoice data yet</p>}
            </div>
          </div>

          {/* Summary row */}
          <div className="grid grid-cols-3 gap-2 mt-5 border-t border-white/[0.06] pt-4">
            <div className="text-center">
              <div className="font-display font-black text-lg text-accent">{invoices.length}</div>
              <div className="text-[10px] text-white/40 uppercase tracking-wide">Total</div>
            </div>
            <div className="text-center">
              <div className="font-display font-black text-lg text-warn">{formatCurrency(invoices.filter(i=>i.status==='pending').reduce((s,i)=>s+i.amount,0))}</div>
              <div className="text-[10px] text-white/40 uppercase tracking-wide">Pending ₨</div>
            </div>
            <div className="text-center">
              <div className="font-display font-black text-lg text-danger">{invoices.filter(i=>i.status==='overdue').length}</div>
              <div className="text-[10px] text-white/40 uppercase tracking-wide">Overdue</div>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
