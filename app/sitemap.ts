import type { MetadataRoute } from 'next';
import { RUTAS, SITE_URL } from './seo';

import { solutions } from './solutions';

export default function sitemap(): MetadataRoute.Sitemap {
  const abs = (ruta: string) => `${SITE_URL}${ruta}`;

  return [...RUTAS, ...solutions.map(({es,en}) => ({es: '/soluciones/'+es.slug, en: '/en/solutions/'+en.slug, prioridad: 0.8})), { es: '/novedades/pawwer-2-0', en: '/en/news/pawwer-2-0', prioridad: 0.7 }].flatMap(({ es, en, prioridad }) => {
    const languages = { 'es-MX': abs(es), en: abs(en), 'x-default': abs(es) };
    const cambio = prioridad >= 0.8 ? ('weekly' as const) : ('monthly' as const);
    return [
      { url: abs(es), changeFrequency: cambio, priority: prioridad, alternates: { languages } },
      { url: abs(en), changeFrequency: cambio, priority: prioridad, alternates: { languages } },
    ];
  });
}
