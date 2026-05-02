# SHB FinancePro 💼

**Professional Business Financial Management System** — built with Next.js 14, TypeScript, Tailwind CSS, Recharts, Zustand, and Groq AI.

> Manage invoices, track credit, analyze finances, and get AI-powered insights — all in one beautiful dashboard.

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| 📊 **Dashboard** | Real-time KPIs, income vs expense charts, transaction feed |
| 🧾 **Smart Invoices** | Create, manage, filter, and print professional invoices with PDF support |
| 💳 **Credit Tracker** | Track who owes you and who you owe with payment progress |
| ↔️ **Transactions** | Full transaction history with CSV export |
| 📈 **Analytics** | Advanced charts — bar, area, radar, donut charts |
| 🤖 **AI Assistant** | Ask financial questions in English or Urdu (powered by Groq + Llama 3) |
| 🏢 **Multi-Business** | Switch between multiple business entities seamlessly |
| 📱 **Mobile Responsive** | Fully responsive — works on all screen sizes |
| 💾 **Persistent Storage** | Data saved locally via Zustand + localStorage |

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/shb-financepro.git
cd shb-financepro
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key_here
```

> 🔑 **Get a FREE Groq API key** at [console.groq.com](https://console.groq.com) — instant access, no credit card needed!

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — done! ✅

---

## 📦 Deployment on Vercel

### Option A: One-Click Deploy (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/shb-financepro)

### Option B: Manual Deploy

#### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "🚀 Initial commit — SHB FinancePro v2.0"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/shb-financepro.git
git push -u origin main
```

#### Step 2 — Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"New Project"**
3. Import your GitHub repository `shb-financepro`
4. In **Environment Variables**, add:
   - Key: `GROQ_API_KEY`
   - Value: `your_groq_api_key`
5. Click **"Deploy"** 🚀

Your app will be live at: `https://shb-financepro.vercel.app`

---

## 🗂️ Project Structure

```
shb-financepro/
├── app/
│   ├── api/
│   │   └── ai-assistant/     # Groq AI API route
│   ├── dashboard/            # Main dashboard
│   ├── invoices/             # Invoice management
│   ├── credit/               # Credit tracker
│   ├── transactions/         # Transaction history
│   ├── analytics/            # Charts & analytics
│   ├── ai-assistant/         # AI chat interface
│   ├── settings/             # Settings panel
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Redirect to dashboard
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx       # Navigation sidebar
│   │   ├── Topbar.tsx        # Top navigation bar
│   │   └── AppShell.tsx      # Layout wrapper
│   └── ui/
│       └── index.tsx         # Reusable UI components
├── lib/
│   ├── types.ts              # TypeScript interfaces
│   ├── store.ts              # Zustand global store
│   └── utils.ts              # Helper functions
├── .env.local.example        # Environment template
├── .gitignore
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── vercel.json
```

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **State**: [Zustand](https://zustand-demo.pmnd.rs/) with persistence
- **AI**: [Groq SDK](https://groq.com/) + Llama 3.3 70B
- **Icons**: [Lucide React](https://lucide.dev/)
- **Fonts**: Syne (display) + DM Sans (body)
- **Deployment**: [Vercel](https://vercel.com/)

---

## 🌐 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | ✅ Yes | Groq API key for AI Assistant |
| `NEXT_PUBLIC_APP_NAME` | ❌ Optional | App name (default: SHB FinancePro) |

---

## 📱 Screenshots

The system includes:
- Dark-themed dashboard with real-time charts
- Mobile-responsive sidebar with slide-out navigation
- Professional invoice creation with line items
- Credit tracking with payment progress bars
- AI chat interface with business context

---

## 📄 License

MIT License — free to use and modify.

---

Built with ❤️ by **SHB** · Powered by **Next.js** + **Groq AI**
