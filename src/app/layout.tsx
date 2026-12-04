import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { AuthSessionProvider } from '@/components/auth/AuthSessionProvider';
import { CartSyncManager } from '@/components/cart/CartSyncManager';
import { getMetadataBase } from '@/lib/site-url';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: 'Bazaar Goods',
    template: '%s | Bazaar Goods',
  },
  description:
    'Everyday consumer goods across electronics, home, apparel, and accessories with Cash on Delivery.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${plusJakartaSans.className} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-canvas font-sans text-foreground">
        <AuthSessionProvider>
          <CartSyncManager />
          {children}
        </AuthSessionProvider>
      </body>
    </html>
  );
}
