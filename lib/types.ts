// lib/types.ts
export interface Business {
  id: string;
  name: string;
  icon: string;
  color: string;
  address?: string;
  phone?: string;
  currency: string;
}

export interface Invoice {
  id: string;
  businessId: string;
  client: string;
  clientEmail?: string;
  amount: number;
  tax: number;
  discount: number;
  due: string;
  created: string;
  status: 'paid' | 'pending' | 'overdue' | 'draft';
  description: string;
  items: InvoiceItem[];
  notes?: string;
}

export interface InvoiceItem {
  name: string;
  qty: number;
  rate: number;
  amount: number;
}

export interface Credit {
  id: string;
  businessId: string;
  name: string;
  company?: string;
  amount: number;
  paid: number;
  type: 'owed' | 'owe';
  due: string;
  created: string;
  notes?: string;
  color: string;
  transactions: CreditTransaction[];
}

export interface CreditTransaction {
  date: string;
  amount: number;
  note?: string;
}

export interface Transaction {
  id: string;
  businessId: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: 'income' | 'expense';
  reference?: string;
  tags?: string[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
