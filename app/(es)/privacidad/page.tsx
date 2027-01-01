import type { Metadata } from 'next';
import PrivacyView from '@/app/privacy-view';

export const metadata: Metadata = {
  title: 'Política de privacidad | PAWWER',
  description: 'Consulta cómo PAWWER trata los datos personales, para qué los utiliza y cómo ejercer tus derechos de privacidad.',
  alternates: { canonical: '/privacidad', languages: { 'es-MX': '/privacidad', en: '/en/privacy', 'x-default': '/privacidad' } },
};

export default function Page() {
  return <PrivacyView locale="es" />;
}
