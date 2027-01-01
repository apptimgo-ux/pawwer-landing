import type { MetadataRoute } from 'next';
import { SITE_URL } from './seo';

// Esta política se limita a la landing. Búsqueda, entrenamiento y consultas a petición son usos distintos.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/editor-preview', '/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
