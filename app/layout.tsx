import type { Metadata } from 'next';
import { Sora, Inter_Tight, Orbitron } from 'next/font/google';
import './globals.css';

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  display: 'swap',
});

const interTight = Inter_Tight({
  subsets: ['latin'],
  variable: '--font-inter-tight',
  display: 'swap',
});

const orbitron = Orbitron({
  subsets: ['latin'],
  variable: '--font-orbitron',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'VECTR — Precision Archery',
  description: 'Precision archery performance analytics',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${sora.variable} ${interTight.variable} ${orbitron.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
