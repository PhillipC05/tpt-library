import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';
import { ServiceWorkerRegistration } from './sw-register';
import { Navigation } from './components/navigation';
import { AuthProvider } from './lib/auth-context';

export const metadata: Metadata = {
  title: 'TPT Library',
  description: 'Public catalog and discovery platform for TPT Library.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'TPT Library',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: '#2563eb',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-950">
        <ServiceWorkerRegistration />
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-white">
          Skip to content
        </a>
        <AuthProvider>
          <Navigation />
          <main id="main-content" className="flex-1">{children}</main>
          <footer className="border-t border-slate-200 bg-white py-8">
            <div className="mx-auto max-w-6xl px-6 text-center text-sm text-slate-500">
              TPT Library is an open-source library platform. Apache-2.0 License.
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}