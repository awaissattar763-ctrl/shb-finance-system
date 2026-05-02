'use client';
import { useState, useRef, useEffect } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useStore } from '@/lib/store';
import { formatCurrency } from '@/lib/utils';
import { Card, Button } from '@/components/ui';
import { Send, Bot, User, Sparkles, TrendingUp, AlertCircle, Lightbulb, BarChart2, RefreshCw } from 'lucide-react';
import { ChatMessage } from '@/lib/types';

const QUICK_PROMPTS = [
  { icon: '📊', text: 'Summarize my financial health', label: 'Financial Summary' },
  { icon: '⚠️', text: 'Which invoices are overdue and what should I do?', label: 'Overdue Invoices' },
  { icon: '💡', text: 'Give me 3 tips to improve cash flow', label: 'Cash Flow Tips' },
  { icon: '📈', text: 'What is my profit margin this month?', label: 'Profit Analysis' },
  { icon: '💳', text: 'Who owes me the most money?', label: 'Credit Overview' },
  { icon: '🎯', text: 'What should be my revenue target next month?', label: 'Revenue Target' },
];

export default function AIAssistantPage() {
  const store = useStore();
  const { getBizInvoices, getBizCredits, getBizTransactions, getActiveBiz } = store;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `👋 **Assalam-o-Alaikum!** I'm **FinanceGPT**, your AI-powered financial advisor for SHB FinancePro.\n\nI have access to your business data including invoices, credit entries, and transactions. Ask me anything — in English or Urdu!\n\n**I can help you with:**\n- 📊 Financial analysis & insights\n- 🧾 Invoice & payment advice\n- 💡 Cash flow optimization tips\n- 📈 Business growth strategies\n- ⚠️ Overdue payment follow-ups`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const buildContext = () => {
    const biz = getActiveBiz();
    const invoices = getBizInvoices();
    const credits = getBizCredits();
    const transactions = getBizTransactions();
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return {
      business: biz,
      summary: {
        totalRevenue: totalIncome,
        totalExpenses: totalExpense,
        netProfit: totalIncome - totalExpense,
        profitMargin: `${Math.round(((totalIncome - totalExpense) / Math.max(totalIncome, 1)) * 100)}%`,
        invoiceCount: invoices.length,
        paidInvoices: invoices.filter(i => i.status === 'paid').length,
        pendingInvoices: invoices.filter(i => i.status === 'pending').length,
        overdueInvoices: invoices.filter(i => i.status === 'overdue').length,
        totalCreditOwed: credits.filter(c => c.type === 'owed').reduce((s, c) => s + (c.amount - c.paid), 0),
        totalCreditOwe: credits.filter(c => c.type === 'owe').reduce((s, c) => s + (c.amount - c.paid), 0),
      },
      recentTransactions: transactions.slice(0, 10),
      overdueInvoices: invoices.filter(i => i.status === 'overdue').map(i => ({ id: i.id, client: i.client, amount: i.amount, due: i.due })),
      topCreditors: credits.filter(c => c.type === 'owed' && c.paid < c.amount).slice(0, 5).map(c => ({ name: c.name, remaining: c.amount - c.paid })),
    };
  };

  const sendMessage = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg || loading) return;

    const userMsg: ChatMessage = { role: 'user', content: msg, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setApiError('');

    try {
      const res = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
          context: buildContext(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'API error');
      setMessages(prev => [...prev, { role: 'assistant', content: data.message, timestamp: new Date() }]);
    } catch (err: any) {
      setApiError(err.message || 'Failed to connect to AI. Check your GROQ_API_KEY.');
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ **Connection Error**: ${err.message}\n\nPlease check your Groq API key in \`.env.local\` file.\n\n\`\`\`\nGROQ_API_KEY=your_key_here\n\`\`\``,
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const formatMsg = (content: string) => {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-white/10 px-1.5 py-0.5 rounded text-xs font-mono">$1</code>')
      .replace(/```[\w]*\n?([\s\S]*?)```/g, '<pre class="bg-white/[0.06] rounded-xl p-3 text-xs mt-2 overflow-x-auto font-mono whitespace-pre-wrap">$1</pre>')
      .replace(/^- (.*)/gm, '<div class="flex gap-2 my-0.5"><span class="text-accent mt-0.5 flex-shrink-0">•</span><span>$1</span></div>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent/20 to-accent2/20 flex items-center justify-center border border-accent/20">
            <Sparkles size={22} className="text-accent" />
          </div>
          <div>
            <h2 className="font-display font-black text-xl gradient-text">FinanceGPT</h2>
            <p className="text-white/40 text-sm">Powered by Groq · Llama 3.3 70B · Your business data included</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-xs text-accent bg-accent/10 border border-accent/20 px-3 py-1.5 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            AI Online
          </div>
        </div>

        {/* Quick Prompts */}
        {messages.length <= 1 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-5">
            {QUICK_PROMPTS.map((p, i) => (
              <button
                key={i}
                onClick={() => sendMessage(p.text)}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-accent/30 hover:bg-accent/[0.04] transition-all text-left group"
              >
                <span className="text-xl">{p.icon}</span>
                <span className="text-xs text-white/60 group-hover:text-white transition-colors font-medium">{p.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Chat Window */}
        <Card className="mb-4 overflow-hidden">
          <div className="h-[420px] overflow-y-auto p-5 space-y-5">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-accent/20' : 'bg-gradient-to-br from-accent/20 to-accent2/20'}`}>
                  {msg.role === 'user' ? <User size={14} className="text-accent" /> : <Bot size={14} className="text-accent" />}
                </div>
                <div className={`max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'user' ? 'bg-accent/15 border border-accent/20 text-white rounded-tr-sm' : 'bg-white/[0.04] border border-white/[0.06] rounded-tl-sm'}`}
                    dangerouslySetInnerHTML={{ __html: formatMsg(msg.content) }} />
                  <span className="text-[10px] text-white/20">
                    {msg.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent/20 to-accent2/20 flex items-center justify-center flex-shrink-0">
                  <Bot size={14} className="text-accent" />
                </div>
                <div className="bg-white/[0.04] border border-white/[0.06] rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex gap-1.5 items-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="text-xs text-white/30 ml-1">Analyzing your data...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-white/[0.06] p-4 flex gap-3">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask about your finances, invoices, credit... (English or Urdu)"
              className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-accent/50 transition-colors"
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className="w-10 h-10 rounded-xl bg-gradient-to-r from-accent to-emerald-400 flex items-center justify-center text-black hover:shadow-lg hover:shadow-accent/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
            >
              <Send size={16} />
            </button>
          </div>
        </Card>

        {/* API Key notice */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-accent2/[0.07] border border-accent2/20 text-xs text-white/60">
          <AlertCircle size={14} className="text-accent2 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="text-white">Setup Required:</strong> Add your Groq API key to <code className="bg-white/10 px-1 rounded font-mono">.env.local</code> as <code className="bg-white/10 px-1 rounded font-mono">GROQ_API_KEY=your_key</code>.
            Get a free key at <a href="https://console.groq.com" target="_blank" className="text-accent hover:underline">console.groq.com</a> — it's free and instant!
          </div>
        </div>
      </div>
    </AppShell>
  );
}
