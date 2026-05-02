'use client';
import { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useStore } from '@/lib/store';
import { formatCurrency, formatDate, generateId, generateInvoiceId, getDaysOverdue } from '@/lib/utils';
import { Card, Badge, Button, Modal, Input, Select, EmptyState } from '@/components/ui';
import { Printer, Trash2, CheckCircle, Eye, Plus, Filter, Download } from 'lucide-react';
import { Invoice, InvoiceItem } from '@/lib/types';

type FilterType = 'all' | 'paid' | 'pending' | 'overdue' | 'draft';

const emptyItem: InvoiceItem = { name: '', qty: 1, rate: 0, amount: 0 };

export default function InvoicesPage() {
  const { getBizInvoices, addInvoice, updateInvoice, deleteInvoice, getActiveBiz, invoices } = useStore();
  const bizInvoices = getBizInvoices();
  const biz = getActiveBiz();

  const [filter, setFilter] = useState<FilterType>('all');
  const [selected, setSelected] = useState<Invoice | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [formData, setFormData] = useState({ client: '', clientEmail: '', due: '', description: '', tax: 5, discount: 0, notes: '', status: 'pending' as Invoice['status'] });
  const [items, setItems] = useState<InvoiceItem[]>([{ ...emptyItem }]);

  const filtered = filter === 'all' ? bizInvoices : bizInvoices.filter(i => i.status === filter);
  const subtotal = items.reduce((s, i) => s + i.amount, 0);
  const taxAmt = (subtotal * formData.tax) / 100;
  const discountAmt = (subtotal * formData.discount) / 100;
  const total = subtotal + taxAmt - discountAmt;

  const updateItem = (idx: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items];
    newItems[idx] = { ...newItems[idx], [field]: value };
    if (field === 'qty' || field === 'rate') {
      newItems[idx].amount = newItems[idx].qty * newItems[idx].rate;
    }
    setItems(newItems);
  };

  const handleCreate = () => {
    if (!formData.client || items[0].amount === 0) return;
    const inv: Invoice = {
      id: generateInvoiceId(bizInvoices.map(i => i.id)),
      businessId: biz.id,
      ...formData,
      amount: total,
      created: new Date().toISOString().split('T')[0],
      items,
    };
    addInvoice(inv);
    setShowModal(false);
    setItems([{ ...emptyItem }]);
    setFormData({ client: '', clientEmail: '', due: '', description: '', tax: 5, discount: 0, notes: '', status: 'pending' });
  };

  const handlePrint = (inv: Invoice) => {
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <html><head><title>${inv.id} - ${inv.client}</title>
      <style>
        body{font-family:Arial,sans-serif;max-width:800px;margin:40px auto;color:#111;background:#fff}
        .header{display:flex;justify-content:space-between;align-items:start;border-bottom:2px solid #00e5b0;padding-bottom:24px;margin-bottom:24px}
        .logo{font-size:24px;font-weight:900;color:#00e5b0}.biz{color:#666;font-size:13px;margin-top:4px}
        .title{font-size:28px;font-weight:900;color:#111}.inv-id{color:#888;font-size:14px}
        .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px}
        .label{font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px}
        .value{font-size:14px;font-weight:600}
        table{width:100%;border-collapse:collapse;margin-bottom:24px}
        th{background:#f5f5f5;padding:12px;text-align:left;font-size:12px;color:#666;text-transform:uppercase}
        td{padding:12px;border-bottom:1px solid #eee;font-size:14px}
        .totals{background:#f9f9f9;padding:20px;border-radius:8px}
        .total-row{display:flex;justify-content:space-between;padding:6px 0;font-size:14px}
        .grand-total{font-size:20px;font-weight:900;color:#00e5b0;border-top:2px solid #00e5b0;margin-top:8px;padding-top:12px}
        .badge{display:inline-block;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;background:${inv.status==='paid'?'#dcfdf4':inv.status==='overdue'?'#ffe4e8':'#fff8e6'};color:${inv.status==='paid'?'#00a37a':inv.status==='overdue'?'#c0001d':'#b36a00'}}
        .footer{text-align:center;color:#aaa;font-size:12px;margin-top:40px;border-top:1px solid #eee;padding-top:16px}
      </style></head><body>
      <div class="header">
        <div><div class="logo">SHB FinancePro</div><div class="biz">${biz.name} · ${biz.address||''}</div></div>
        <div style="text-align:right"><div class="title">${inv.id}</div><div class="inv-id">Invoice</div><div class="badge" style="margin-top:8px">${inv.status.toUpperCase()}</div></div>
      </div>
      <div class="info-grid">
        <div><div class="label">Billed To</div><div class="value">${inv.client}</div>${inv.clientEmail?`<div style="color:#666;font-size:13px">${inv.clientEmail}</div>`:''}</div>
        <div><div class="label">Invoice Date</div><div class="value">${formatDate(inv.created)}</div><div class="label" style="margin-top:12px">Due Date</div><div class="value">${formatDate(inv.due)}</div></div>
      </div>
      <table><thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th style="text-align:right">Amount</th></tr></thead>
      <tbody>${inv.items.map(item=>`<tr><td>${item.name}</td><td>${item.qty}</td><td>${formatCurrency(item.rate,biz.currency)}</td><td style="text-align:right">${formatCurrency(item.amount,biz.currency)}</td></tr>`).join('')}</tbody></table>
      <div class="totals">
        <div class="total-row"><span>Subtotal</span><span>${formatCurrency(inv.items.reduce((s,i)=>s+i.amount,0),biz.currency)}</span></div>
        ${inv.tax?`<div class="total-row"><span>Tax (${inv.tax}%)</span><span>${formatCurrency(inv.items.reduce((s,i)=>s+i.amount,0)*inv.tax/100,biz.currency)}</span></div>`:''}
        ${inv.discount?`<div class="total-row"><span>Discount (${inv.discount}%)</span><span>-${formatCurrency(inv.items.reduce((s,i)=>s+i.amount,0)*inv.discount/100,biz.currency)}</span></div>`:''}
        <div class="total-row grand-total"><span>Total</span><span>${formatCurrency(inv.amount,biz.currency)}</span></div>
      </div>
      ${inv.notes?`<div style="margin-top:20px"><div class="label">Notes</div><p style="color:#666;font-size:13px;margin-top:4px">${inv.notes}</p></div>`:''}
      <div class="footer">Generated by SHB FinancePro · ${biz.name} · ${new Date().toLocaleDateString()}</div>
      </body></html>`);
    win.document.close();
    win.print();
  };

  return (
    <AppShell onAction={() => setShowModal(true)}>
      {/* Filter tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {(['all','paid','pending','overdue','draft'] as FilterType[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${filter===f ? 'bg-accent/15 text-accent border border-accent/30' : 'bg-white/[0.04] text-white/50 border border-white/[0.06] hover:text-white'}`}
          >
            {f === 'all' ? `All (${bizInvoices.length})` : `${f} (${bizInvoices.filter(i=>i.status===f).length})`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Invoice List */}
        <div className="lg:col-span-3 space-y-3">
          {filtered.length === 0 ? (
            <Card className="py-8">
              <EmptyState icon="🧾" title="No invoices found" description="Create your first invoice to get started" action={<Button variant="primary" onClick={() => setShowModal(true)} icon={<Plus size={14}/>}>New Invoice</Button>} />
            </Card>
          ) : filtered.map(inv => {
            const overdueDays = inv.status === 'overdue' ? getDaysOverdue(inv.due) : 0;
            return (
              <Card
                key={inv.id}
                hover
                className={`p-4 cursor-pointer transition-all ${selected?.id === inv.id ? 'border-accent/40 bg-accent/[0.03]' : ''}`}
                onClick={() => { setSelected(inv); setShowDetail(true); }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center text-lg flex-shrink-0">🧾</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm truncate">{inv.client}</p>
                      {overdueDays > 0 && <span className="text-[10px] text-danger bg-danger/10 px-2 py-0.5 rounded-full">{overdueDays}d overdue</span>}
                    </div>
                    <p className="text-xs text-white/40 mt-0.5">{inv.id} · Due {formatDate(inv.due)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-display font-bold text-base">{formatCurrency(inv.amount, biz.currency)}</div>
                    <div className="mt-1"><Badge status={inv.status} /></div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-2">
          <Card className="sticky top-20 p-5">
            {!selected ? (
              <EmptyState icon="👆" title="Select an invoice" description="Click any invoice to see details" />
            ) : (
              <div>
                <div className="flex items-start justify-between mb-4 pb-4 border-b border-white/[0.06]">
                  <div>
                    <div className="font-display font-black text-2xl text-accent">{selected.id}</div>
                    <div className="text-sm font-semibold mt-0.5">{selected.client}</div>
                    {selected.clientEmail && <div className="text-xs text-white/40">{selected.clientEmail}</div>}
                    <div className="mt-2"><Badge status={selected.status} /></div>
                  </div>
                  <div className="text-right">
                    <div className="font-display font-black text-xl">{formatCurrency(selected.amount, biz.currency)}</div>
                    <div className="text-xs text-white/40 mt-1">Due {formatDate(selected.due)}</div>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-2 mb-4">
                  {selected.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-xs py-2 border-b border-white/[0.04]">
                      <div>
                        <div className="text-white font-medium">{item.name}</div>
                        <div className="text-white/40">{item.qty} × {formatCurrency(item.rate, biz.currency)}</div>
                      </div>
                      <div className="font-semibold">{formatCurrency(item.amount, biz.currency)}</div>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="bg-white/[0.03] rounded-xl p-3 space-y-1.5 mb-4">
                  {selected.tax > 0 && <div className="flex justify-between text-xs text-white/50"><span>Tax ({selected.tax}%)</span><span>+{formatCurrency(selected.items.reduce((s,i)=>s+i.amount,0)*selected.tax/100)}</span></div>}
                  {selected.discount > 0 && <div className="flex justify-between text-xs text-white/50"><span>Discount ({selected.discount}%)</span><span>-{formatCurrency(selected.items.reduce((s,i)=>s+i.amount,0)*selected.discount/100)}</span></div>}
                  <div className="flex justify-between font-display font-bold text-accent text-sm pt-1.5 border-t border-white/[0.06]">
                    <span>Total</span><span>{formatCurrency(selected.amount, biz.currency)}</span>
                  </div>
                </div>

                {selected.notes && <p className="text-xs text-white/40 mb-4 italic">"{selected.notes}"</p>}

                <div className="grid grid-cols-2 gap-2">
                  <Button variant="primary" onClick={() => handlePrint(selected)} icon={<Printer size={14}/>}>Print</Button>
                  {selected.status !== 'paid' && (
                    <Button variant="outline" onClick={() => { updateInvoice(selected.id, { status: 'paid' }); setSelected({ ...selected, status: 'paid' }); }} icon={<CheckCircle size={14}/>}>Mark Paid</Button>
                  )}
                  <Button variant="danger" className="col-span-2" onClick={() => { deleteInvoice(selected.id); setSelected(null); }} icon={<Trash2 size={14}/>}>Delete Invoice</Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Create Invoice Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="🧾 Create New Invoice" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Client Name *" value={formData.client} onChange={e => setFormData({...formData, client: e.target.value})} placeholder="Hassan & Co." />
            <Input label="Client Email" value={formData.clientEmail} onChange={e => setFormData({...formData, clientEmail: e.target.value})} placeholder="client@email.com" type="email" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Due Date *" value={formData.due} onChange={e => setFormData({...formData, due: e.target.value})} type="date" />
            <Select label="Status" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})} options={[{value:'pending',label:'Pending'},{value:'paid',label:'Paid'},{value:'draft',label:'Draft'}]} />
          </div>

          {/* Line Items */}
          <div>
            <label className="block text-[11px] text-white/40 uppercase tracking-widest mb-2">Line Items</label>
            <div className="space-y-2">
              {items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <input className="col-span-5 bg-[#162036] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-accent/50" placeholder="Description" value={item.name} onChange={e => updateItem(idx, 'name', e.target.value)} />
                  <input className="col-span-2 bg-[#162036] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-accent/50" type="number" placeholder="Qty" value={item.qty} onChange={e => updateItem(idx, 'qty', Number(e.target.value))} />
                  <input className="col-span-3 bg-[#162036] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-accent/50" type="number" placeholder="Rate" value={item.rate || ''} onChange={e => updateItem(idx, 'rate', Number(e.target.value))} />
                  <div className="col-span-2 flex items-center justify-end text-sm font-semibold text-accent">{formatCurrency(item.amount)}</div>
                </div>
              ))}
            </div>
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => setItems([...items, {...emptyItem}])} icon={<Plus size={12}/>}>Add Item</Button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input label="Tax %" value={formData.tax} onChange={e => setFormData({...formData, tax: Number(e.target.value)})} type="number" />
            <Input label="Discount %" value={formData.discount} onChange={e => setFormData({...formData, discount: Number(e.target.value)})} type="number" />
          </div>

          {/* Total Preview */}
          <div className="bg-white/[0.03] rounded-xl p-3 flex justify-between items-center">
            <span className="text-white/50 text-sm">Total Amount</span>
            <span className="font-display font-black text-xl text-accent">{formatCurrency(total, biz.currency)}</span>
          </div>

          <Input label="Notes (optional)" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="Payment instructions, thank you note..." />

          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button>
            <Button variant="primary" onClick={handleCreate} className="flex-1" icon={<Plus size={14}/>}>Create Invoice</Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
