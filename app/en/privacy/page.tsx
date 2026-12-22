import type { Metadata } from 'next';
import PrivacyView from '../../privacy-view';

export const metadata: Metadata = {
  title: 'Privacy policy | PAWWER',
  description: 'Learn how PAWWER handles personal information, why it is collected and how to exercise your privacy rights.',
  alternates: { canonical: '/en/privacy', languages: { 'es-MX': '/privacidad', en: '/en/privacy', 'x-default': '/privacidad' } },
};

export default function Page() {
  return <PrivacyView locale="en" />;
}
