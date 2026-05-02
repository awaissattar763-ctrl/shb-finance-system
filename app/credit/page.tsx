'use client';
import { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useStore } from '@/lib/store';
import { formatCurrency, formatDate, generateId, ACCENT_COLORS } from '@/lib/utils';
import { Card, Badge, Button, Modal, Input, Select, StatCard, EmptyState } from '@/components/ui';
import { Plus, Trash2, DollarSign, TrendingUp, TrendingDown, ArrowUpDown } from 'lucide-react';
import { Credit } from '@/lib/types';

export default function CreditPage() {
  const { getBizCredits, addCredit, deleteCredit, recordCreditPayment, getActiveBiz } = useStore();
  const credits = getBizCredits();
  const biz = getActiveBiz();

  const [showAdd, setShowAdd] = useState(false);
  const [showPay, setShowPay] = useState<Credit | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payNote, setPayNote] = useState('');
  const [filter, setFilter] = useState<'all' | 'owed' | 'owe'>('all');
  const [form, setForm] = useState({ name: '', company: '', amount: '', type: 'owed' as 'owed' | 'owe', due: '', notes: '' });

  const filtered = filter === 'all' ? credits : credits.filter(c => c.type === filter);
  const totalOwed = credits.filter(c => c.type === 'owed').reduce((s, c) => s + (c.amount - c.paid), 0);
  const totalOwe = credits.filter(c => c.type === 'owe').reduce((s, c) => s + (c.amount - c.paid), 0);
  const netBalance = totalOwed - totalOwe;

  const handleAdd = () => {
    if (!form.name || !form.amount) return;
    const c: Credit = {
      id: generateId('CR'),
      businessId: biz.id,
      name: form.name,
      company: form.company,
      amount: Number(form.amount),
      paid: 0,
      type: form.type,
      due: form.due,
      created: new Date().toISOString().split('T')[0],
      notes: form.notes,
      color: ACCENT_COLORS[credits.length % ACCENT_COLORS.length],
      transactions: [],
    };
    addCredit(c);
    setShowAdd(false);
    setForm({ name: '', company: '', amount: '', type: 'owed', due: '', notes: '' });
  };

  const handlePay = () => {
    if (!showPay || !payAmount) return;
    recordCreditPayment(showPay.id, Number(payAmount), payNote);
    setShowPay(null);
    setPayAmount('');
    setPayNote('');
  };

  return (
    <AppShell onAction={() => setShowAdd(true)}>
      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Owed to You" value={formatCurrency(totalOwed, biz.currency)} icon="📥" change={`${credits.filter(c=>c.type==='owed'&&c.paid<c.amount).length} active`} changeDir="up" color="#00e5b0" />
        <StatCard label="You Owe" value={formatCurrency(totalOwe, biz.currency)} icon="📤" change={`${credits.filter(c=>c.type==='owe'&&c.paid<c.amount).length} pending`} changeDir="down" color="#ff4d6d" />
        <StatCard label="Net Balance" value={formatCurrency(Math.abs(netBalance), biz.currency)} icon={netBalance >= 0 ? '📈' : '📉'} change={netBalance >= 0 ? 'In your favor' : 'You owe more'} changeDir={netBalance >= 0 ? 'up' : 'down'} color="#ffbd59" />
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-5">
        {(['all', 'owed', 'owe'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${filter===f ? 'bg-accent/15 text-accent border border-accent/30' : 'bg-white/[0.04] text-white/50 border border-white/[0.06] hover:text-white'}`}>
            {f === 'all' ? 'All' : f === 'owed' ? 'They Owe You' : 'You Owe Them'} ({(f==='all'?credits:credits.filter(c=>c.type===f)).length})
          </button>
        ))}
      </div>

      {/* Credit Cards Grid */}
      {filtered.length === 0 ? (
        <Card className="py-8">
          <EmptyState icon="💳" title="No credit entries" description="Track who owes you money and who you owe" action={<Button variant="primary" onClick={() => setShowAdd(true)} icon={<Plus size={14}/>}>Add Credit Entry</Button>} />
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(credit => {
            const pct = Math.min(100, credit.amount > 0 ? Math.round((credit.paid / credit.amount) * 100) : 0);
            const remaining = credit.amount - credit.paid;
            const isComplete = remaining === 0;
            return (
              <Card key={credit.id} hover className="p-5 relative overflow-hidden">
                {/* Color accent */}
                <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: credit.color }} />

                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-black text-lg"
                    style={{ background: `${credit.color}20`, color: credit.color }}>
                    {credit.name.charAt(0)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge status={credit.type} label={credit.type === 'owed' ? 'Owes You' : 'You Owe'} />
                    {isComplete && <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full border border-accent/20 font-semibold">✓ Settled</span>}
                  </div>
                </div>

                <div className="mb-3">
                  <div className="font-display font-bold text-base">{credit.name}</div>
                  {credit.company && <div className="text-xs text-white/40">{credit.company}</div>}
                  <div className="text-xs text-white/30 mt-0.5">Due: {formatDate(credit.due)}</div>
                </div>

                <div className="mb-3">
                  <div className="font-display font-black text-2xl" style={{ color: credit.type === 'owed' ? '#00e5b0' : '#ff4d6d' }}>
                    {formatCurrency(remaining, biz.currency)}
                  </div>
                  <div className="text-xs text-white/40">remaining of {formatCurrency(credit.amount, biz.currency)}</div>
                </div>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-white/40 mb-1">
                    <span>{pct}% recovered</span>
                    <span>{formatCurrency(credit.paid)} paid</span>
                  </div>
                  <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: credit.color }} />
                  </div>
                </div>

                {/* Transaction history */}
                {credit.transactions.length > 0 && (
                  <div className="mb-3 space-y-1">
                    {credit.transactions.slice(-2).map((tx, i) => (
                      <div key={i} className="flex justify-between text-xs text-white/40">
                        <span>{formatDate(tx.date)}{tx.note ? ` · ${tx.note}` : ''}</span>
                        <span className="text-accent">+{formatCurrency(tx.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2 mt-3">
                  {!isComplete && (
                    <Button variant="primary" size="sm" className="flex-1" onClick={() => setShowPay(credit)} icon={<DollarSign size={12}/>}>Record Payment</Button>
                  )}
                  <Button variant="danger" size="sm" onClick={() => deleteCredit(credit.id)} icon={<Trash2 size={12}/>}>{isComplete ? 'Remove' : ''}</Button>
                </div>
              </Card>
            );
          })}

          {/* Add card */}
          <Card className="p-5 flex flex-col items-center justify-center cursor-pointer border-dashed hover:border-accent/30 hover:bg-accent/[0.02] transition-all min-h-[200px]" onClick={() => setShowAdd(true)}>
            <div className="w-12 h-12 rounded-xl bg-white/[0.04] flex items-center justify-center mb-3">
              <Plus size={20} className="text-white/30" />
            </div>
            <p className="text-white/40 text-sm font-medium">Add Credit Entry</p>
          </Card>
        </div>
      )}

      {/* Add Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="💳 Add Credit Entry">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Person / Company *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Ali Traders" />
            <Input label="Business Name" value={form.company} onChange={e => setForm({...form, company: e.target.value})} placeholder="Company Ltd." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Amount (₨) *" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} type="number" placeholder="0" />
            <Input label="Due Date" value={form.due} onChange={e => setForm({...form, due: e.target.value})} type="date" />
          </div>
          <Select label="Type" value={form.type} onChange={e => setForm({...form, type: e.target.value as any})}
            options={[{ value: 'owed', label: 'They Owe You' }, { value: 'owe', label: 'You Owe Them' }]} />
          <Input label="Notes" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Optional notes..." />
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setShowAdd(false)} className="flex-1">Cancel</Button>
            <Button variant="primary" onClick={handleAdd} className="flex-1" icon={<Plus size={14}/>}>Add Entry</Button>
          </div>
        </div>
      </Modal>

      {/* Payment Modal */}
      <Modal open={!!showPay} onClose={() => setShowPay(null)} title={`💰 Record Payment — ${showPay?.name}`} size="sm">
        <div className="space-y-4">
          <div className="bg-white/[0.03] rounded-xl p-4 text-center">
            <div className="text-xs text-white/40 mb-1">Remaining Balance</div>
            <div className="font-display font-black text-2xl text-accent">
              {showPay && formatCurrency(showPay.amount - showPay.paid, biz.currency)}
            </div>
          </div>
          <Input label="Payment Amount (₨)" value={payAmount} onChange={e => setPayAmount(e.target.value)} type="number" placeholder="0" />
          <Input label="Note (optional)" value={payNote} onChange={e => setPayNote(e.target.value)} placeholder="e.g. Partial payment, cheque..." />
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setShowPay(null)} className="flex-1">Cancel</Button>
            <Button variant="primary" onClick={handlePay} className="flex-1" icon={<DollarSign size={14}/>}>Record Payment</Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
