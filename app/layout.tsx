import type { Metadata, Viewport } from 'next';
import { DM_Sans, IBM_Plex_Mono, IBM_Plex_Sans, Manrope, Plus_Jakarta_Sans, Source_Serif_4 } from 'next/font/google';
import './globals.css';

// Console fonts.
const plexSans = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-sans', display: 'swap' });
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-mono', display: 'swap' });
// Demo-site fonts: each fictional brand gets its own voice. Not preloaded on console pages.
const manrope = Manrope({ subsets: ['latin'], variable: '--font-bank', display: 'swap', preload: false });
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-shop', display: 'swap', preload: false });
const serif = Source_Serif_4({ subsets: ['latin'], variable: '--font-news-serif', display: 'swap', preload: false });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-hotel', display: 'swap', preload: false });

export const metadata: Metadata = {
  title: { default: 'SmartShield AI', template: '%s · SmartShield AI' },
  description: 'Adaptive bot mitigation and traffic intelligence powered by a four-model deep-learning ensemble.',
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = { themeColor: '#0e1116', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fonts = [plexSans, plexMono, manrope, dmSans, serif, jakarta].map((f) => f.variable).join(' ');
  return (
    <html lang="en" className={`dark ${fonts}`} suppressHydrationWarning>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
