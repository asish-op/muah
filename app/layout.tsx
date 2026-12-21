import type { Metadata, Viewport } from 'next';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-700.css';
import '@fontsource/manrope/latin-800.css';
import './globals.css';
import Header from '@/components/Header';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://muah.cam'),
  title: 'muah.cam — Love at First Flash',
  description: 'A little Y2K photo booth in your browser. Try 42 live filters, make photo strips and GIFs, and decorate your prints.',
  openGraph: {
    images: [{
      url: '/social.jpg',
      width: 1200,
      height: 630
    }]
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/social.jpg']
  },
  icons: {
    icon: '/icon192.png',
    apple: '/icon192.png'
  }
};
export const viewport: Viewport = {
  themeColor: '#f8d4e4',
  viewportFit: 'cover'
};
export default function Root({
  children
}: {
  children: React.ReactNode;
}) {
  return <html lang="en" data-scroll-behavior="smooth"><body>
      <Header />
      {children}
    </body></html>;
}
