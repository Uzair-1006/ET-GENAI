import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ET GenAI - Multi-Agent Task Pipeline',
  description: 'Transform meeting transcripts into structured tasks with AI agents',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0f172a] antialiased">{children}</body>
    </html>
  );
}
