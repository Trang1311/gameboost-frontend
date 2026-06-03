import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { Sidebar } from '@/components/layout/Sidebar';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'GameBoost Manager',
  description: 'Quản lý bài đăng GameBoost tự động',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="noise-bg">
        <Providers>
          <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 ml-64 min-h-screen">
              {children}
            </main>
          </div>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'var(--surface-2)',
                color: 'var(--text)',
                border: '1px solid var(--border)',
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
              },
              success: { iconTheme: { primary: 'var(--success)', secondary: 'transparent' } },
              error: { iconTheme: { primary: 'var(--danger)', secondary: 'transparent' } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
