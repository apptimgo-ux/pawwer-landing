import type { Metadata } from 'next';
import { Space_Grotesk } from 'next/font/google';
import './globals.css';
import './editor-media.css';
import { content } from './site-content';
import Reveal from './reveal';
import CookiePreferences from './cookie-preferences';
import Analitica from './analitica';
import PasarUtms from './pasar-utms';
import ContadorVisitas from './contador-visitas';
import PixelMeta from './pixel-meta';
import CtaFija from './cta-fija';

// Fuente del sistema PAWWER (misma que el CRM).
const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.pawwerapp.com'),
  title: content.es.meta.title,
  description: content.es.meta.description,
  applicationName: 'PAWWER',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-MX" className={display.variable}>
      <body>
        {children}
        <noscript><style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style></noscript>
        <Reveal />
        <CookiePreferences />
        <Analitica />
        <PixelMeta />
        <CtaFija />
        <PasarUtms />
        <ContadorVisitas />
      </body>
    </html>
  );
}
