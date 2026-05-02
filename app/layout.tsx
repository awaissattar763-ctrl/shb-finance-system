import type { Metadata } from 'next';
import { Syne, DM_Sans } from 'next/font/google';
import './globals.css';

const syne = Syne({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-syne',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-dm-sans',
});

export const metadata: Metadata = {
  title: 'SHB FinancePro — Business Management System',
  description: 'Professional financial management for modern businesses. Invoices, credit tracking, analytics — all in one place.',
  keywords: ['finance', 'invoicing', 'business management', 'accounting', 'Pakistan'],
  openGraph: {
    title: 'SHB FinancePro',
    description: 'Professional business financial management',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${syne.variable} ${dmSans.variable} font-body bg-bg text-white antialiased`}>
        {children}
      </body>
    </html>
  );
}
