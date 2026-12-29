import { SolutionLinks } from './solution-view';
import PrecioDelPlan from './precio-del-plan';
import './planes-20.css';
import { Header, Footer } from './site-ui';
import { content, mailFor, CHECKOUT_URLS, CRM_URL, type Locale } from './site-content';

export default function PlanDetail({ locale, slug }: { locale: Locale; slug: string }) {
  const t = content[locale];
  const c = t.planDetail;
  const contact = mailFor(locale);
  const plan = t.plans.find(p => p.slug === slug);
  const homeHref = locale === 'es' ? '/' : '/en';
  const altHref = locale === 'es' ? `/en/plans/${slug}` : `/planes/${slug}`;

  const pricingBlock = t.blocks.find(b => b.type === 'pricing');
  const eyebrow = pricingBlock && pricingBlock.type === 'pricing' ? pricingBlock.eyebrow : '';
  const notesBlock = t.blocks.find(b => b.type === 'notes');
  const notes = notesBlock && notesBlock.type === 'notes' ? notesBlock.items : [];

  if (!plan) {
    return (
      <>
        <Header locale={locale} homeHref={homeHref} altHref={locale === 'es' ? '/en' : '/'} />
        <main id="contenido" className="plan-detail" lang={locale === 'en' ? 'en' : undefined}>
          <a className="back" href={`${homeHref}#planes`}>{c.back}</a>
          <h1>404</h1>
        </main>
        <Footer locale={locale} homeHref={homeHref} />
      </>
    );
  }

  const checkout = CHECKOUT_URLS[plan.slug];
  const primaryHref = checkout || CRM_URL;
  const primaryLabel = checkout ? c.ctaCheckout : c.ctaTrial;
  // El precio y el botón salen de un componente de cliente: el periodo
  // (mes o año) viaja en la dirección y esta página es estática.
  const precioYCta = (
    <PrecioDelPlan en={locale === 'en'}
      precio={plan.price}
      precioAnual={plan.priceAnual}
      ahorro={plan.ahorroAnual}
      unidad={c.priceUnit}
      unidadAnual={c.priceUnitAnual || c.priceUnit}
      ahorroTexto={c.ahorroTexto || 'Te ahorras {0} al año'}
      href={primaryHref}
      etiqueta={primaryLabel}
      hrefVentas={contact.plan(plan.name)}
      etiquetaVentas={c.ctaSales}
    />
  );

  return (
    <>
      <Header locale={locale} homeHref={homeHref} altHref={altHref} />
      <main id="contenido" className="plan-detail" lang={locale === 'en' ? 'en' : undefined}>
        <a className="back" href={`${homeHref}#planes`}>{c.back}</a>
        <div className="plan-intro">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h1>{plan.name}</h1>
            <p className="plan-detail__summary">{plan.summary}</p>
          </div>
          <div className="plan-order">
            <noscript><p>{plan.price} {c.priceUnit}</p></noscript>
            {precioYCta}
          </div>
        </div>

        <section className="plan-detail__block">
          <h2>{c.includesTitle}</h2>
          <p className="plan-detail__inherits">{plan.inherits}</p>
          <ul className="plan-detail__list">
            {plan.features.map(f => <li key={f.text}>{f.text}</li>)}
          </ul>
          {plan.note && <p className="plan-detail__note"><b>{plan.slug === 'content_creator' ? (locale === 'es' ? 'Alcance' : 'Scope') : c.activationTitle}</b> {plan.note}</p>}
        </section>

        <section className="plan-detail__block">
          <h2>{c.trialTitle}</h2>
          <ul className="plan-detail__list plain">
            {c.trialLines.map((l, i) => <li key={i}>{l.text}</li>)}
          </ul>
        </section>

        {notes.length > 0 && (
          <section className="plan-detail__block">
            <h2>{c.exclusionsTitle}</h2>
            {notes.map((n, i) => (
              <p key={i} className="plan-detail__note">{n.lead && <strong>{n.lead} </strong>}{n.body}</p>
            ))}
          </section>
        )}

        <PrecioDelPlan en={locale === 'en'}
          sinPrecio
          precio={plan.price}
          precioAnual={plan.priceAnual}
          ahorro={plan.ahorroAnual}
          unidad={c.priceUnit}
          unidadAnual={c.priceUnitAnual || c.priceUnit}
          ahorroTexto={c.ahorroTexto || ''}
          href={primaryHref}
          etiqueta={primaryLabel}
          hrefVentas={contact.plan(plan.name)}
          etiquetaVentas={c.ctaSales}
        />
        <SolutionLinks locale={locale} />
      </main>
      <Footer locale={locale} homeHref={homeHref} />
    </>
  );
}
