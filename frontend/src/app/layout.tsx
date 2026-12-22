import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import enMessages from '../../messages/en.json';
import './globals.css';

export const metadata: Metadata = {
  title: 'Organized Week',
  description: 'Personal productivity and goal management platform.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <NextIntlClientProvider locale="en" messages={enMessages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
