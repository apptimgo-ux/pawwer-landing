import type { Metadata } from 'next';
import './portada.css';
import './globals.css';
import './editor-media.css';
import './portada.css';
import { content } from './site-content';
import Reveal from './reveal';
import CookiePreferences from './cookie-preferences';
import Analitica from './analitica';
import PasarUtms from './pasar-utms';
import ContadorVisitas from './contador-visitas';
import PixelMeta from './pixel-meta';
import CtaFija from './cta-fija';
import { ChatVentas } from './ventas-chat';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.pawwerapp.com'),
  title: content.es.meta.title,
  description: content.es.meta.description,
  applicationName: 'PAWWER',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-MX">
      <body>
        <ChatVentas>{children}</ChatVentas>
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
