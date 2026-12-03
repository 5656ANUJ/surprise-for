import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'A Secret Surprise for Pratiksha',
  description:
    'A dreamy, heartfelt interactive birthday keepsake and foodie celebration crafted for Pratiksha.',
  openGraph: {
    title: 'A Secret Surprise for Pratiksha',
    description:
      'A dreamy, heartfelt interactive birthday keepsake and foodie celebration crafted for Pratiksha.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'A Secret Surprise for Pratiksha',
    description:
      'A dreamy, heartfelt interactive birthday keepsake and foodie celebration crafted for Pratiksha.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="min-h-screen silk-canvas text-[#361f2b] antialiased selection:bg-[#f3d1dc] selection:text-[#361f2b]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
