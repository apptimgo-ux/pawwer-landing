import { SolutionLinks } from './solution-view';
import { Footer } from './site-ui';
import { BlockList } from './blocks';
import { content, mailFor, type Locale } from './site-content';
import PromocionAnual from './promocion-anual';
import Studio from './portada';

export default function Landing({ locale }: { locale: Locale }) {
  const es = locale === 'es';
  const catalog = content[locale];
  const pricing = catalog.blocks.filter(b => b.type === 'pricing');
  const faq = catalog.blocks.find(b => b.type === 'faq');
  const agency = catalog.blocks.find(b => b.type === 'agency');
  return (
    <>
      <Studio locale={locale}>
        <div id="soluciones"><SolutionLinks locale={locale} /></div>
        <BlockList locale={locale} draft={{...catalog, blocks: pricing}} />
        <div className="p2">
          {agency && <section id="agencia" className="proposal" aria-labelledby="agency-title">
            <img src="/portada/katie-agencia.webp" width={1536} height={1024} loading="lazy" decoding="async"
              alt={es ? 'Katie y el equipo de la agencia revisan juntos las fotos de una campaña.' : 'Katie and the agency team review campaign photos together.'} />
            <div className="agency-copy"><strong>{agency.eyebrow}</strong><h2 id="agency-title">{agency.h2a} {agency.h2b}</h2><p>{agency.body}</p>
              <a className="btn primary" href={mailFor(locale).agency}>{agency.cta}</a>
            </div>
          </section>}
          {faq && <section id="faq">
            <h2 id="preguntas">{es?'Preguntas ': 'Frequently asked '}<em>{es?'frecuentes.':'questions.'}</em></h2>
            {faq.items.map(({q,a})=><details key={q} name="faq"><summary>{q}</summary><p>{a}</p></details>)}
          </section>}
        </div>
      </Studio>
      <Footer locale={locale} homeHref={es ? '/' : '/en'} />
      <PromocionAnual locale={locale} />
    </>
  );
}
