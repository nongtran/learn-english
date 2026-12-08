import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { GameProvider } from '@/context/GameContext';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

export const metadata: Metadata = {
  title: 'LingoQuest — Học Tiếng Anh Qua Hành Trình Game Chuẩn BBC & Oxford',
  description:
    'Website học tiếng Anh đa trình độ (A1–C1) lấy cảm hứng từ BBC Learning English, British Council và Oxford 3000/5000 với chế độ Journey Game gây nghiện, luyện nghe-nói và ôn tập SRS.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={jakarta.variable} suppressHydrationWarning>
      <body className="font-sans antialiased bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 min-h-screen selection:bg-emerald-200 selection:text-emerald-950">
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  );
}
