'use client';
import { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useStore } from '@/lib/store';
import { Card, Button, Input, Select } from '@/components/ui';
import { Save, Plus, Trash2, Building2, Bell, Shield, Download, Palette } from 'lucide-react';
import { ACCENT_COLORS } from '@/lib/utils';

const tabs = [
  { id: 'general', label: 'General', icon: Building2 },
  { id: 'businesses', label: 'Businesses', icon: Building2 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'export', label: 'Export & Backup', icon: Download },
];

export default function SettingsPage() {
  const { businesses, activeBizId, updateBusiness, addBusiness, getActiveBiz } = useStore();
  const biz = getActiveBiz();
  const [activeTab, setActiveTab] = useState('general');
  const [saved, setSaved] = useState(false);
  const [bizForm, setBizForm] = useState({ name: biz.name, address: biz.address || '', phone: biz.phone || '', currency: biz.currency });
  const [toggles, setToggles] = useState({ emailNotif: true, autoInvoice: true, overdueReminder: false, darkMode: true, taxInclusive: false });

  const handleSave = () => {
    updateBusiness(activeBizId, bizForm);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const Toggle = ({ id, label, sub }: { id: keyof typeof toggles; label: string; sub: string }) => (
    <div className="flex items-center justify-between py-3.5 border-b border-white/[0.04] last:border-0">
      <div>
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-white/40 mt-0.5">{sub}</div>
      </div>
      <button
        onClick={() => setToggles(p => ({ ...p, [id]: !p[id] }))}
        className={`relative w-11 h-6 rounded-full transition-all duration-300 ${toggles[id] ? 'bg-accent/30 border-accent/50' : 'bg-white/[0.08] border-white/10'} border`}
      >
        <div className={`absolute top-0.5 w-5 h-5 rounded-full transition-all duration-300 ${toggles[id] ? 'left-5 bg-accent' : 'left-0.5 bg-white/30'}`} />
      </button>
    </div>
  );

  return (
    <AppShell>
      <div className="max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Nav */}
          <Card className="p-2 h-fit">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-accent/10 text-accent' : 'text-white/50 hover:bg-white/[0.04] hover:text-white'}`}
              >
                <tab.icon size={15} />
                {tab.label}
              </button>
            ))}
          </Card>

          {/* Content */}
          <div className="lg:col-span-3 space-y-4">
            {activeTab === 'general' && (
              <Card className="p-6">
                <h3 className="font-display font-bold text-lg mb-5">Business Information</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Business Name" value={bizForm.name} onChange={e => setBizForm({...bizForm, name: e.target.value})} />
                    <Select label="Currency" value={bizForm.currency} onChange={e => setBizForm({...bizForm, currency: e.target.value})}
                      options={[{value:'PKR',label:'PKR (₨)'},{value:'USD',label:'USD ($)'},{value:'AED',label:'AED (د.إ)'},{value:'EUR',label:'EUR (€)'},{value:'GBP',label:'GBP (£)'}]} />
                  </div>
                  <Input label="Phone Number" value={bizForm.phone} onChange={e => setBizForm({...bizForm, phone: e.target.value})} placeholder="+92 300 0000000" />
                  <Input label="Address" value={bizForm.address} onChange={e => setBizForm({...bizForm, address: e.target.value})} placeholder="City, Country" />
                  <div className="flex items-center gap-3 pt-2">
                    <Button variant="primary" onClick={handleSave} icon={<Save size={14}/>}>
                      {saved ? '✓ Saved!' : 'Save Changes'}
                    </Button>
                    {saved && <span className="text-xs text-accent">Settings updated successfully</span>}
                  </div>
                </div>
              </Card>
            )}

            {activeTab === 'businesses' && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-display font-bold text-lg">Manage Businesses</h3>
                  <Button variant="primary" size="sm" icon={<Plus size={14}/>} onClick={() => {
                    const name = prompt('New business name:');
                    if (name) addBusiness({ id: Date.now().toString(), name, icon: '🏢', color: ACCENT_COLORS[businesses.length % ACCENT_COLORS.length], currency: 'PKR' });
                  }}>Add Business</Button>
                </div>
                <div className="space-y-3">
                  {businesses.map(b => (
                    <div key={b.id} className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${b.id === activeBizId ? 'border-accent/30 bg-accent/[0.04]' : 'border-white/[0.06] bg-white/[0.02]'}`}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: `${b.color}20` }}>
                        {b.icon}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-sm">{b.name}</div>
                        <div className="text-xs text-white/40">{b.address || 'No address'} · {b.currency}</div>
                      </div>
                      {b.id === activeBizId && <span className="text-xs text-accent bg-accent/10 px-2 py-0.5 rounded-full border border-accent/20">Active</span>}
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {activeTab === 'notifications' && (
              <Card className="p-6">
                <h3 className="font-display font-bold text-lg mb-5">Notification Preferences</h3>
                <div>
                  <Toggle id="emailNotif" label="Email Notifications" sub="Get alerts for new payments and invoices" />
                  <Toggle id="autoInvoice" label="Auto Invoice Numbering" sub="Automatically increment invoice numbers" />
                  <Toggle id="overdueReminder" label="Overdue Reminders" sub="Send reminders for overdue payments (7 days)" />
                  <Toggle id="taxInclusive" label="Tax-Inclusive Pricing" sub="Show all prices including tax by default" />
                </div>
              </Card>
            )}

            {activeTab === 'security' && (
              <Card className="p-6">
                <h3 className="font-display font-bold text-lg mb-5">Security Settings</h3>
                <div className="space-y-4">
                  <Input label="Current Password" type="password" placeholder="••••••••" />
                  <Input label="New Password" type="password" placeholder="••••••••" />
                  <Input label="Confirm New Password" type="password" placeholder="••••••••" />
                  <Toggle id="darkMode" label="Two-Factor Authentication" sub="Add an extra layer of security (recommended)" />
                  <Button variant="primary" icon={<Shield size={14}/>}>Update Security</Button>
                </div>
              </Card>
            )}

            {activeTab === 'export' && (
              <Card className="p-6">
                <h3 className="font-display font-bold text-lg mb-5">Export & Backup</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Export All Transactions', sub: 'Download as CSV file', icon: '📊', action: 'CSV' },
                    { label: 'Export All Invoices', sub: 'Download invoice data as JSON', icon: '🧾', action: 'JSON' },
                    { label: 'Full Data Backup', sub: 'Export complete business data', icon: '💾', action: 'Backup' },
                    { label: 'Import Data', sub: 'Restore from a previous backup', icon: '📥', action: 'Import' },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-accent/20 transition-all group">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center text-xl">{item.icon}</div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold">{item.label}</div>
                        <div className="text-xs text-white/40">{item.sub}</div>
                      </div>
                      <Button variant="ghost" size="sm" icon={<Download size={13}/>}>{item.action}</Button>
                    </div>
                  ))}
                </div>
                <div className="mt-5 p-4 rounded-xl bg-danger/[0.05] border border-danger/20">
                  <div className="text-sm font-semibold text-danger mb-1">⚠️ Danger Zone</div>
                  <p className="text-xs text-white/40 mb-3">This will permanently delete all data. This action cannot be undone.</p>
                  <Button variant="danger" size="sm">Reset All Data</Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
