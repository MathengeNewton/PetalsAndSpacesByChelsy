import type { Metadata, Viewport } from 'next';
import './globals.css';
import ThemeProvider from './components/ThemeProvider';
import ThemeScript from './components/ThemeScript';
import CartProviderWrapper from './components/CartProviderWrapper';
import AuthProviderWrapper from './components/AuthProviderWrapper';
import ShopFooter from './components/ShopFooter';
import { ToastProvider } from './context/ToastContext';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: 'Petals and Spaces by Chelsy',
  description: 'Shop at Petals and Spaces by Chelsy',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-white text-[var(--foreground)] flex flex-col">
        <ThemeScript />
        <ThemeProvider>
          <CartProviderWrapper>
            <AuthProviderWrapper>
            <ToastProvider>
              <div className="flex-1 flex flex-col">{children}</div>
              <ShopFooter />
            </ToastProvider>
            </AuthProviderWrapper>
          </CartProviderWrapper>
        </ThemeProvider>
      </body>
    </html>
  );
}
