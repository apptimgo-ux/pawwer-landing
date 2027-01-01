import { solutions, solutionPath } from '../solutions';
import { content, PLAN_SLUGS, planHref, EMAIL, type Locale } from '../site-content';
import { SITE_URL, kommoPaths } from '../seo';

export const dynamic = 'force-static';

// Índice opcional para lectores de texto. El HTML y el sitemap siguen siendo las fuentes públicas.
function section(locale: Locale) {
  const es = locale === 'es';
  const t = content[locale];
  const home = es ? SITE_URL + '/' : SITE_URL + '/en';
  const link = (text: string, path: string) => `- [${text}](${SITE_URL}${path})`;
  const faq = t.blocks.find(b => b.type === 'faq');
  const plans = PLAN_SLUGS.map(slug => {
    const plan = t.plans.find(p => p.slug === slug);
    if (!plan) return '';
    const monthly = plan.price ? `${plan.price} USD/${es ? 'mes' : 'month'}` : '';
    const annual = plan.priceAnual ? ` · ${plan.priceAnual} USD/${es ? 'año' : 'year'}` : '';
    return `${link(plan.name, planHref(locale, slug))} · ${monthly}${annual}. ${plan.summary}`;
  });
  return [
    es ? '## PAWWER en español' : '## PAWWER in English',
    t.meta.description,
    es ? '### Planes y precios' : '### Plans and pricing',
    plans.filter(Boolean).join('\n'),
    es ? `- [PAWWER Agencia](${home}#agencia) · Cotización para varias marcas.`
      : `- [PAWWER Agency](${home}#agencia) · Request a multi-brand quote.`,
    t.planDetail.trialLines.map(line => line.text).join(' '),
    es ? '### Guías y comparativas' : '### Guides and comparisons',
    [...solutions.map(item => link(item[locale].title, solutionPath(item, locale))),
      link('PAWWER vs. Kommo', kommoPaths[locale])].join('\n'),
    es ? '### Preguntas frecuentes' : '### Frequently asked questions',
    faq?.items.map(({q, a}) => `#### ${q}\n\n${a}`).join('\n\n'),
    es ? '### Información oficial' : '### Official information',
    (es ? [link('Sitio', '/'), link('Programa beta', '/programa-beta'), link('Privacidad', '/privacidad'),
      link('Términos', '/terminos'), link('Reembolsos', '/reembolsos'), link('Tratamiento de datos', '/tratamiento-de-datos')]
      : [link('Website', '/en'), link('Beta program', '/en/beta-program'), link('Privacy', '/en/privacy'),
        link('Terms', '/en/terms'), link('Refunds', '/en/refunds'), link('Data processing', '/en/data-processing')]).join('\n'),
  ].filter(Boolean).join('\n\n');
}

export function GET() {
  return new Response(`# PAWWER\n\n${EMAIL}\n\n${section('es')}\n\n${section('en')}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
