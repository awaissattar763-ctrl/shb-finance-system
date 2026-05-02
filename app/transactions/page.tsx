'use client';
import { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useStore } from '@/lib/store';
import { formatCurrency, formatDate, generateId, CATEGORIES } from '@/lib/utils';
import { Card, Badge, Button, Modal, Input, Select, StatCard, EmptyState } from '@/components/ui';
import { Plus, Trash2, TrendingUp, TrendingDown, ArrowUpDown, Download } from 'lucide-react';
import { Transaction } from '@/lib/types';

export default function TransactionsPage() {
  const { getBizTransactions, addTransaction, deleteTransaction, getActiveBiz } = useStore();
  const transactions = getBizTransactions();
  const biz = getActiveBiz();

  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [catFilter, setCatFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ description: '', amount: '', type: 'income' as 'income' | 'expense', category: 'Sales', date: new Date().toISOString().split('T')[0], reference: '' });

  const filtered = transactions
    .filter(t => typeFilter === 'all' || t.type === typeFilter)
    .filter(t => catFilter === 'all' || t.category === catFilter);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const handleAdd = () => {
    if (!form.description || !form.amount) return;
    const tx: Transaction = {
      id: generateId('TX'),
      businessId: biz.id,
      ...form,
      amount: Number(form.amount),
    };
    addTransaction(tx);
    setShowAdd(false);
    setForm({ description: '', amount: '', type: 'income', category: 'Sales', date: new Date().toISOString().split('T')[0], reference: '' });
  };

  const exportCSV = () => {
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
    const rows = filtered.map(t => [t.date, t.description, t.category, t.type, t.amount]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `transactions-${biz.name}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <AppShell onAction={() => setShowAdd(true)}>
      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Total Income" value={formatCurrency(totalIncome, biz.currency)} icon="💰" changeDir="up" change={`${transactions.filter(t=>t.type==='income').length} transactions`} color="#00e5b0" />
        <StatCard label="Total Expenses" value={formatCurrency(totalExpense, biz.currency)} icon="📤" changeDir="down" change={`${transactions.filter(t=>t.type==='expense').length} transactions`} color="#ff4d6d" />
        <StatCard label="Net Cash Flow" value={formatCurrency(totalIncome - totalExpense, biz.currency)} icon="📊" changeDir={totalIncome >= totalExpense ? 'up' : 'down'} change="This period" color="#ffbd59" />
      </div>

      {/* Filters + Export */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap gap-2">
          {(['all', 'income', 'expense'] as const).map(f => (
            <button key={f} onClick={() => setTypeFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${typeFilter===f ? 'bg-accent/15 text-accent border border-accent/30' : 'bg-white/[0.04] text-white/50 border border-white/[0.06] hover:text-white'}`}>
              {f === 'all' ? 'All' : f === 'income' ? '↑ Income' : '↓ Expenses'}
            </button>
          ))}
          <select
            value={catFilter}
            onChange={e => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-white/[0.04] border border-white/[0.06] text-white/70 outline-none"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <Button variant="ghost" size="sm" onClick={exportCSV} icon={<Download size={14}/>}>Export CSV</Button>
      </div>

      {/* Table */}
      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon="↔️" title="No transactions" description="Add your first transaction to get started" action={<Button variant="primary" onClick={() => setShowAdd(true)} icon={<Plus size={14}/>}>Add Transaction</Button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {['Date', 'Description', 'Category', 'Type', 'Amount', ''].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-[10px] text-white/30 uppercase tracking-widest font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filtered.map(tx => (
                  <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-5 py-3.5 text-xs text-white/40 whitespace-nowrap">{formatDate(tx.date)}</td>
                    <td className="px-5 py-3.5">
                      <div className="text-sm font-medium">{tx.description}</div>
                      {tx.reference && <div className="text-xs text-white/30">{tx.reference}</div>}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs bg-white/[0.06] px-2.5 py-1 rounded-full text-white/60">{tx.category}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge status={tx.type} label={tx.type === 'income' ? '↑ Credit' : '↓ Debit'} />
                    </td>
                    <td className={`px-5 py-3.5 font-display font-bold text-sm ${tx.type === 'income' ? 'text-accent' : 'text-danger'}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, biz.currency)}
                    </td>
                    <td className="px-5 py-3.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => deleteTransaction(tx.id)} className="p-1.5 rounded-lg hover:bg-danger/10 text-white/30 hover:text-danger transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-5 py-3 border-t border-white/[0.06] flex justify-between items-center">
              <span className="text-xs text-white/30">{filtered.length} transactions</span>
              <div className="text-sm font-display font-bold">
                Net: <span className={totalIncome >= totalExpense ? 'text-accent' : 'text-danger'}>{formatCurrency(totalIncome - totalExpense, biz.currency)}</span>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Add Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="↔️ Add Transaction" size="sm">
        <div className="space-y-4">
          <Input label="Description *" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Payment received from client..." />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Amount (₨) *" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} type="number" placeholder="0" />
            <Input label="Date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} type="date" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Type" value={form.type} onChange={e => setForm({...form, type: e.target.value as any})} options={[{value:'income',label:'Income'},{value:'expense',label:'Expense'}]} />
            <Select label="Category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} options={CATEGORIES.map(c => ({value:c,label:c}))} />
          </div>
          <Input label="Reference (optional)" value={form.reference} onChange={e => setForm({...form, reference: e.target.value})} placeholder="Cheque no., transfer ID..." />
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setShowAdd(false)} className="flex-1">Cancel</Button>
            <Button variant="primary" onClick={handleAdd} className="flex-1" icon={<Plus size={14}/>}>Add</Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
