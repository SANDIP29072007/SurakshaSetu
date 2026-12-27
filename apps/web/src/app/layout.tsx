import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/lib/language';

export const metadata: Metadata = {
  title: 'SurakshaSetu — Samjho, Kharido, Claim Karo',
  description:
    'Multilingual life insurance guidance, agent verification, policy health tracking, and claim support for Indian families.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi">
      <body className="min-h-screen bg-surface-primary font-sans text-ink-primary">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
