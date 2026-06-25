import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../styles/globals.css';
import { AdminSidebar } from './components/admin-sidebar';
import { AdminAuthProvider } from './lib/auth-context';

export const metadata: Metadata = {
  title: 'TPT Library Admin',
  description: 'Staff and librarian dashboard for TPT Library.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen bg-slate-50 text-slate-950">
        <AdminAuthProvider>
          <AdminSidebar />
          <div className="flex-1 overflow-y-auto">
            <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
          </div>
        </AdminAuthProvider>
      </body>
    </html>
  );
}
