import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Katz ✈️ — Your Winter Trip, Sorted',
  description: 'Find flights and hotels for your Christmas and winter trips. Compare prices, get AI verdict, book on your platform.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className} style={{backgroundColor: '#0f172a', color: '#f1f5f9', minHeight: '100vh'}}>
        {children}
      </body>
    </html>
  );
}
