import type { Metadata } from 'next';
import Landing from '@/app/landing';
import DatosEstructurados from '@/app/datos-estructurados';
import { grafoDeLanding } from '@/app/seo';
import { content, OG_IMAGE } from '@/app/site-content';

const t = content.es;
const ogImage = OG_IMAGE;

export const metadata: Metadata = {
  title: t.meta.title,
  description: t.meta.description,
  alternates: { canonical: '/', languages: { 'es-MX': '/', en: '/en', 'x-default': '/' } },
  openGraph: { type: 'website', locale: t.ogLocale, alternateLocale: 'en_US', url: '/', siteName: 'PAWWER', title: t.meta.title, description: t.meta.description, images: [ogImage] },
  twitter: { card: 'summary_large_image', title: t.meta.title, description: t.meta.description, images: [ogImage] },
};

export default function Page() {
  return (
    <>
      <DatosEstructurados grafo={grafoDeLanding('es')} />
      <Landing locale="es" />
    </>
  );
}
