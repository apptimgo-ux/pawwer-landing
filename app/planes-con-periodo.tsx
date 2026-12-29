'use client';

import { useEffect, useState } from 'react';
import { planHref, type Locale, type Plan } from './site-content';
import './planes-20.css';
import BotonVentas from './ventas-chat';
import sales from './ventas-chat.module.css';

import { promocionVigente } from './promociones-anuales';

export function cicloInicial() {
  const periodo = new URLSearchParams(location.search).get('periodo');
  if (periodo === 'anual' || periodo === 'mensual') return periodo === 'anual';
  try { return Boolean(promocionVigente(sessionStorage.getItem('pawwer:promocion-anual-reclamada'))); }
  catch { return false; }
}
export default function PlanesConPeriodo({
  plans, locale, mostPopular, priceUnit, priceUnitAnual,
  labelMensual, labelAnual, descuento, ahorroTexto, activationLabel,
}: {
  plans: Plan[];
  locale: Locale;
  mostPopular: string;
  cta: string;
  priceUnit: string;
  priceUnitAnual: string;
  labelMensual: string;
  labelAnual: string;
  descuento: string;
  ahorroTexto: string;
  activationLabel: string;
}) {
  const [anual, setAnual] = useState(false);

  const es = locale === 'es';
  function elegir(valor: boolean) {
    setAnual(valor);
    const url = new URL(location.href);
    url.searchParams.set('periodo', valor ? 'anual' : 'mensual');
    history.replaceState(history.state, '', url);
  }
  useEffect(() => {
    setAnual(cicloInicial());
    const elegirAnual = () => elegir(true);
    window.addEventListener('pawwer:promocion-anual-reclamada', elegirAnual);
    return () => window.removeEventListener('pawwer:promocion-anual-reclamada', elegirAnual);
  }, []);

  return (
    <>
      <div className="plans__switch" role="group" aria-label={`${labelMensual} / ${labelAnual}`}>
        <button type="button" className={anual ? '' : 'is-on'} aria-pressed={!anual} onClick={() => elegir(false)}>
          {labelMensual}
        </button>
        <button type="button" className={anual ? 'is-on' : ''} aria-pressed={anual} onClick={() => elegir(true)}>
          {labelAnual} <span className="plans__off">{descuento}</span>
        </button>
      </div>

      <p role="status" className="billing-note">{anual
        ? (es ? 'Total en USD en un solo cargo anual. El 15% de descuento requiere renovación automática y no aplica a meses sin intereses.' : 'Total in USD in one annual payment. The 15% discount requires automatic renewal and excludes interest-free installments.')
        : (es ? 'Precio por mes en USD.' : 'Monthly price in USD.')}</p>
      <div className="plan-groups">
      {[true,false].map(creator => (
        <section key={String(creator)} aria-labelledby={creator ? 'content-only' : 'with-crm'}>
          <h3 id={creator ? 'content-only' : 'with-crm'}>{creator
            ? (es ? 'Solo quiero crear contenido' : 'I only want to create content')
            : (es ? 'Quiero gestionar marketing y ventas' : 'I want to manage marketing and sales')}</h3>
          <div className="plans">
        {plans.filter(p => (p.slug === 'content_creator') === creator).map(plan => {
          const featured = plan.slug === 'escala';
          // El periodo se lleva en la dirección para que el detalle del
          // plan —y después el CRM— enseñen y cobren lo mismo que aquí.
          const href = planHref(locale, plan.slug) + (anual ? '?periodo=anual' : '?periodo=mensual');
          const precio = anual && plan.priceAnual ? plan.priceAnual : plan.price;
          const unidad = anual && plan.priceAnual ? priceUnitAnual : priceUnit;
          return (
            <article data-plan={plan.slug} data-period={anual ? 'anual' : 'mensual'} data-lang={locale} className={'plan' + (featured ? ' plan--featured' : '')} key={plan.slug} data-reveal>
              {featured && <span className="plan__banner">{mostPopular}</span>}
              <h4>{plan.name}</h4>
              <p className="plan__summary">{plan.summary}</p>
              <div>
                <a className="plan__price" href={href} aria-label={`${plan.name} ${precio} ${unidad}`}>{precio}<span>{unidad}</span></a>
                {anual && plan.ahorroAnual && (
                  <p className="plan__ahorro">{ahorroTexto.replace('{0}', plan.ahorroAnual)}</p>
                )}
              </div>
              <a className="btn plan-cta" aria-label={(es ? "Ver plan " : "View plan ") + plan.name} href={href}>{es ? "Ver plan" : "View plan"}</a>
              <details className="plan-benefits">
                <summary>{es ? 'Qué incluye' : 'What’s included'}</summary>
                <p className="plan__inherits">{plan.inherits}</p>
                <ul className="plan__list">
                  {plan.features.map(f => <li key={f.text}>{f.text}</li>)}
                </ul>
                {plan.note && <p className="plan__note"><b>{creator ? (es ? 'Ten en cuenta' : 'Please note') : activationLabel}</b>{plan.note}</p>}
              </details>
            </article>
          );
        })}
          </div>
        </section>
      ))}
      </div>
      <div className={sales.options}>
        {es ? '¿Necesitas ayuda para elegir?' : 'Need help choosing a plan?'}{' '}
        <BotonVentas en={!es} annual={anual} label={es ? 'Hablar con ventas' : 'Talk to sales'} />
      </div>
    </>
  );
}
