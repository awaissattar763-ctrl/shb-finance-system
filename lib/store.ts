'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Business, Invoice, Credit, Transaction } from './types';

const COLORS = ['#00e5b0','#7c6fff','#ffbd59','#ff4d6d','#00b4d8','#f77f00','#a8edea','#ff9a9e'];

const defaultBusinesses: Business[] = [
  { id: 'b1', name: 'SHB Traders', icon: '🏪', color: '#00e5b0', currency: 'PKR', address: 'Lahore, Pakistan', phone: '+92 300 0000000' },
  { id: 'b2', name: 'SHB Electronics', icon: '💻', color: '#7c6fff', currency: 'PKR', address: 'Karachi, Pakistan' },
  { id: 'b3', name: 'SHB Imports', icon: '🚢', color: '#ffbd59', currency: 'PKR', address: 'Port Qasim, Karachi' },
];

const defaultInvoices: Invoice[] = [
  { id:'INV-082', businessId:'b1', client:'Hassan & Co.', clientEmail:'hassan@example.com', amount:62000, tax:5, discount:0, due:'2026-05-10', created:'2026-04-28', status:'paid', description:'Electronics supply', items:[{name:'LED Bulbs x50',qty:50,rate:800,amount:40000},{name:'Wiring Kit',qty:1,rate:22000,amount:22000}], notes:'Thank you for your business' },
  { id:'INV-083', businessId:'b1', client:'Ali Traders', amount:48000, tax:5, discount:2, due:'2026-04-30', created:'2026-04-25', status:'pending', description:'Monthly stock', items:[{name:'Stock Bundle A',qty:1,rate:30000,amount:30000},{name:'Stock Bundle B',qty:1,rate:18000,amount:18000}] },
  { id:'INV-084', businessId:'b1', client:'Siddiqui Bros', amount:35000, tax:0, discount:0, due:'2026-04-15', created:'2026-04-01', status:'overdue', description:'March batch overdue', items:[{name:'March Supplies',qty:1,rate:35000,amount:35000}] },
  { id:'INV-085', businessId:'b1', client:'Malik Enterprises', amount:120000, tax:5, discount:5, due:'2026-05-20', created:'2026-04-29', status:'paid', description:'Bulk order April', items:[{name:'Bulk Goods Lot A',qty:2,rate:60000,amount:120000}] },
  { id:'INV-086', businessId:'b2', client:'Tech Solutions Ltd', amount:85000, tax:5, discount:0, due:'2026-05-25', created:'2026-04-30', status:'pending', description:'Laptop accessories batch', items:[{name:'Laptop Bags',qty:20,rate:2500,amount:50000},{name:'USB Hubs',qty:50,rate:700,amount:35000}] },
  { id:'INV-087', businessId:'b1', client:'Rehman Wholesale', amount:29000, tax:5, discount:0, due:'2026-05-28', created:'2026-05-01', status:'draft', description:'2nd April order', items:[{name:'Mixed Goods',qty:1,rate:29000,amount:29000}] },
];

const defaultCredits: Credit[] = [
  { id:'c1', businessId:'b1', name:'Ali Traders', company:'Ali Trading Co.', amount:62000, paid:22000, type:'owed', due:'2026-05-10', created:'2026-04-01', color:'#00e5b0', transactions:[{date:'2026-04-15',amount:22000,note:'Partial payment'}] },
  { id:'c2', businessId:'b1', name:'Siddiqui Bros', amount:35000, paid:0, type:'owed', due:'2026-04-20', created:'2026-03-01', color:'#ffbd59', transactions:[] },
  { id:'c3', businessId:'b3', name:'Karachi Warehouse', amount:45000, paid:20000, type:'owe', due:'2026-05-15', created:'2026-04-10', color:'#7c6fff', transactions:[{date:'2026-04-20',amount:20000,note:'First installment'}] },
  { id:'c4', businessId:'b1', name:'Rehman Wholesale', amount:22000, paid:0, type:'owed', due:'2026-05-30', created:'2026-05-01', color:'#00b4d8', transactions:[] },
  { id:'c5', businessId:'b3', name:'Import Supplies Ltd', amount:50000, paid:50000, type:'owe', due:'2026-05-08', created:'2026-03-20', color:'#f77f00', transactions:[{date:'2026-04-30',amount:50000,note:'Full payment'}] },
];

const defaultTransactions: Transaction[] = [
  { id:'t1', businessId:'b1', date:'2026-05-01', description:'Payment – Ali Traders', category:'Sales', amount:35000, type:'income', tags:['client'] },
  { id:'t2', businessId:'b3', date:'2026-05-01', description:'Stock Purchase – Karachi Warehouse', category:'Stock', amount:18500, type:'expense', tags:['stock'] },
  { id:'t3', businessId:'b1', date:'2026-04-30', description:'Invoice INV-082 – Hassan Co.', category:'Sales', amount:62000, type:'income', tags:['invoice'] },
  { id:'t4', businessId:'b1', date:'2026-04-30', description:'Electricity Bill – Office', category:'Utilities', amount:4200, type:'expense', tags:['bills'] },
  { id:'t5', businessId:'b1', date:'2026-04-29', description:'Advance – Malik Enterprises', category:'Sales', amount:120000, type:'income', tags:['advance'] },
  { id:'t6', businessId:'b1', date:'2026-04-28', description:'Staff Salaries', category:'Salaries', amount:85000, type:'expense', tags:['staff'] },
  { id:'t7', businessId:'b3', date:'2026-04-27', description:'New Stock Import', category:'Stock', amount:95000, type:'expense', tags:['import'] },
  { id:'t8', businessId:'b2', date:'2026-04-26', description:'Tech Parts – Wholesale', category:'Sales', amount:48000, type:'income', tags:['b2b'] },
  { id:'t9', businessId:'b1', date:'2026-04-25', description:'Office Rent', category:'Rent', amount:35000, type:'expense', tags:['office'] },
  { id:'t10', businessId:'b1', date:'2026-04-24', description:'Rehman Wholesale Order', category:'Sales', amount:29000, type:'income', tags:['client'] },
];

interface AppStore {
  businesses: Business[];
  activeBizId: string;
  invoices: Invoice[];
  credits: Credit[];
  transactions: Transaction[];
  sidebarOpen: boolean;

  setActiveBiz: (id: string) => void;
  addBusiness: (b: Business) => void;
  updateBusiness: (id: string, data: Partial<Business>) => void;

  addInvoice: (inv: Invoice) => void;
  updateInvoice: (id: string, data: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;

  addCredit: (c: Credit) => void;
  updateCredit: (id: string, data: Partial<Credit>) => void;
  deleteCredit: (id: string) => void;
  recordCreditPayment: (id: string, amount: number, note?: string) => void;

  addTransaction: (t: Transaction) => void;
  deleteTransaction: (id: string) => void;

  setSidebarOpen: (open: boolean) => void;

  getActiveBiz: () => Business;
  getBizInvoices: () => Invoice[];
  getBizCredits: () => Credit[];
  getBizTransactions: () => Transaction[];
}

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      businesses: defaultBusinesses,
      activeBizId: 'b1',
      invoices: defaultInvoices,
      credits: defaultCredits,
      transactions: defaultTransactions,
      sidebarOpen: true,

      setActiveBiz: (id) => set({ activeBizId: id }),
      addBusiness: (b) => set(s => ({ businesses: [...s.businesses, b] })),
      updateBusiness: (id, data) => set(s => ({ businesses: s.businesses.map(b => b.id === id ? { ...b, ...data } : b) })),

      addInvoice: (inv) => set(s => ({ invoices: [inv, ...s.invoices] })),
      updateInvoice: (id, data) => set(s => ({ invoices: s.invoices.map(i => i.id === id ? { ...i, ...data } : i) })),
      deleteInvoice: (id) => set(s => ({ invoices: s.invoices.filter(i => i.id !== id) })),

      addCredit: (c) => set(s => ({ credits: [c, ...s.credits] })),
      updateCredit: (id, data) => set(s => ({ credits: s.credits.map(c => c.id === id ? { ...c, ...data } : c) })),
      deleteCredit: (id) => set(s => ({ credits: s.credits.filter(c => c.id !== id) })),
      recordCreditPayment: (id, amount, note) => set(s => ({
        credits: s.credits.map(c => c.id === id ? {
          ...c,
          paid: Math.min(c.amount, c.paid + amount),
          transactions: [...c.transactions, { date: new Date().toISOString().split('T')[0], amount, note }]
        } : c)
      })),

      addTransaction: (t) => set(s => ({ transactions: [t, ...s.transactions] })),
      deleteTransaction: (id) => set(s => ({ transactions: s.transactions.filter(t => t.id !== id) })),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      getActiveBiz: () => get().businesses.find(b => b.id === get().activeBizId) || get().businesses[0],
      getBizInvoices: () => get().invoices.filter(i => i.businessId === get().activeBizId),
      getBizCredits: () => get().credits.filter(c => c.businessId === get().activeBizId),
      getBizTransactions: () => get().transactions.filter(t => t.businessId === get().activeBizId),
    }),
    { name: 'shb-financepro-storage' }
  )
);
