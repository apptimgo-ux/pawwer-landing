import PlanesConPeriodo from './planes-con-periodo';
import Image from 'next/image';
import {
  ArrowUpRight, Check, CalendarDays, ChartNoAxesCombined, MessageSquare, Target,
  Users, Sparkles, Zap, Compass, Layers, ShieldCheck, PawPrint, Plus, type LucideIcon,
} from 'lucide-react';
import HeroMedia from './hero-media';
import { LandingImageCarousel } from './ImageExperience';
import { Fragment, type ReactNode } from 'react';
import {
  content, mailFor, planHref, type Block, type Content, type Locale,
  siteSettings, type SiteSettings,
} from './site-content';

const ICONS: Record<string, LucideIcon> = {
  chat: MessageSquare, calendar: CalendarDays, chart: ChartNoAxesCombined, target: Target,
  users: Users, spark: Sparkles, zap: Zap, compass: Compass, layers: Layers, shield: ShieldCheck,
  paw: PawPrint,
};
const Icon = ({ name }: { name?: string }) => {
  const C = ICONS[name || ''] || MessageSquare;
  return <C />;
};

const DEFAULT_ANCHOR: Record<string, string> = {
  process: 'soluciones', benefits: 'beneficios', pricing: 'planes', cta: 'contacto',
};
const anchorOf = (b: Block) => b.anchor || DEFAULT_ANCHOR[b.type] || undefined;

function Cell({ value, locale }: { value: string; locale: Locale }) {
  if (value === '✓') return <span className="yes">{locale === 'es' ? 'Sí' : 'Yes'}</span>;
  if (value === '—') return <span className="no">No</span>;
  return <>{value}</>;
}

export function BlockList({ locale, draft, settings = siteSettings, afterHero, afterShowcase, omitirHero = false }: { locale: Locale; draft?: Content; settings?: SiteSettings; afterHero?: ReactNode; afterShowcase?: ReactNode; omitirHero?: boolean }) {
  const t = draft || content[locale];
  const heroIndex = t.blocks.findIndex(b => b.type === 'hero');
  // omitirHero: la portada pinta su propio héroe (inicio-estudio.tsx) con el MISMO texto del bloque.
  return <>{t.blocks.map((b, i) => <Fragment key={i}>{!(omitirHero && b.type === 'hero') && <BlockView block={b} locale={locale} t={t} settings={settings} />}{i === heroIndex && afterHero}{b.type === 'showcase' && afterShowcase}</Fragment>)}</>;
}

function BlockView({ block, locale, t, settings }: { block: Block; locale: Locale; t: Content; settings: SiteSettings }) {
  const contact = mailFor(locale);
  const id = anchorOf(block);

  switch (block.type) {
    case 'hero':
      return (
        <section className={`hero${block.mediaPlacement === 'background' && block.mediaType !== 'none' && (block.image || block.video || block.slides?.length) ? ` hero--background hero--${block.textTone || 'light'}` : ''}`} id={id} style={block.mediaPlacement === 'background' ? { minHeight: `${Math.min(1000, Math.max(320, block.mediaHeight || 640))}px` } : undefined}>
          <div className="wrap hero__inner">
            {/* Sin kicker no se pinta el renglón: el <i/> es un punto
                decorativo y solo, sin texto al lado, queda flotando. */}
            {block.kicker && <p className="hero__kicker"><i /> {block.kicker}</p>}
            <h1>{block.h1a} {block.h1b}</h1>
            <div className="hero__body">
              <div className="hero__actions">
                <a className="btn btn--solid btn--coral" href="#planes">{block.ctaPrimary}</a>
                <a className="hero__sello-prueba" href="#planes" aria-label={locale === 'en' ? 'Explore plans with a 7-day free trial' : 'Ver planes con 7 días de prueba gratis'}>
                  <Image src={`/promociones/sello-prueba-7-dias-${locale}.png`} alt={locale === 'en' ? '7 day free trial' : '7 días de prueba gratis'} width={112} height={112} sizes="(max-width: 760px) 88px, 112px" loading="lazy" />
                </a>
                {block.ctaSecondary && <a className="textlink" href="#soluciones">{block.ctaSecondary}</a>}
              </div>
              <p className="hero__lead">{block.sub}</p>
              {block.ctaNote && <p className="hero__nota">{block.ctaNote}</p>}
            </div>
            <div className="hero__meta">
              <span>{block.metaLeft}</span>
              <hr className="rule" />
              <span>{block.metaRight}</span>
            </div>
          </div>
          <HeroMedia slides={block.slides} type={block.mediaType} image={block.image} video={block.video} poster={block.poster} placement={block.mediaPlacement} focalX={block.focalX} focalY={block.focalY} overlay={block.overlay} height={block.mediaHeight} fit={block.mediaFit} alt={block.imageAlt} />
        </section>
      );

    case 'statement':
      return (
        <section className="band statement" id={id}>
          <div className="wrap statement__layout">
            <div data-reveal>
            <p className="eyebrow">{block.label}</p>
            <h2>{block.h2a} {block.h2b}</h2>
            <p>{block.body}</p>
            {block.methodSteps?.length ? <div className="statement__steps">{block.methodSteps.map((step, i) => <article key={step.h3 + i}><h3>{step.h3}</h3><p>{step.p}</p></article>)}</div> : null}
            {block.note && <p className="statement__note">{block.note}</p>}
            </div>
            {block.image && <img className="statement__image" src={block.image} alt={block.imageAlt || ''} loading="lazy" data-reveal data-zoomable tabIndex={0} role="button" aria-label={locale === 'es' ? `Ampliar imagen: ${block.imageAlt || block.h2a}` : `Expand image: ${block.imageAlt || block.h2a}`} />}
          </div>
        </section>
      );

    case 'process':
      return (
        <section className="band band--dark process" id={id}>
          <div className="wrap process__layout">
            <div className="process__head" data-reveal>
              <p className="eyebrow">{block.label}</p>
              <h2>{block.h2a} {block.h2b}</h2>
            </div>
            <div className="process__list">{block.phases.map((phase, i) => (
              <div className="phase" key={phase.name + i} data-reveal>
                <div className="phase__num">{String(i + 1).padStart(2, '0')}</div>
                <div>
                  <h3 className="phase__name">{phase.name}</h3>
                  <p className="phase__line">{phase.line}</p>
                </div>
              </div>
            ))}</div>
          </div>
        </section>
      );

    case 'pillars':
      return (
        <section className="band pillars" id={id}>
          <div className="wrap pillars__layout">
            <div className="pillars__head" data-reveal>
              <p className="eyebrow">{block.eyebrow}</p>
              <h2>{block.h2a} {block.h2b}</h2>
            </div>
            <div className="pillars__grid">
              {block.items.map((item, i) => (
                <article className="pillar" key={item.h3 + i} data-reveal>
                  <Icon name={item.icon} />
                  <h3>{item.h3}</h3>
                  <p>{item.p}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      );

    case 'showcase':
      return (
        <section className="band band--dark showcase" id={id}>
          <div className="wrap showcase__inner">
            <div className="showcase__copy" data-reveal>
              <p className="eyebrow">{block.eyebrow}</p>
              <h2>{block.h2}</h2>
              <p>{block.body}</p>
            </div>
            {block.image ? (
              <LandingImageCarousel locale={locale} images={[
                { src: block.image, alt: locale === 'es' ? 'Pantalla del CMS de Pawwer con contenido de demostración' : 'Pawwer CMS screen with demonstration content', label: locale === 'es' ? 'CMS · crea contenido con tu marca' : 'CMS · create on-brand content' },
                { src: `/img/crm-crear-${locale}.webp`, alt: locale === 'es' ? 'Editor de Crea tu post con vista previa y estilos de demostración' : 'Create your post editor with demo preview and styles', label: locale === 'es' ? 'Crea tu post · editor visual' : 'Create your post · visual editor' },
                { src: `/img/crm-planner-${locale}.webp`, alt: locale === 'es' ? 'Planner mensual con publicaciones de demostración' : 'Monthly Planner with demonstration posts', label: locale === 'es' ? 'Planner · agenda publicaciones' : 'Planner · schedule posts' },
                { src: locale === 'es' ? '/img/crm-customer-journey.webp' : '/img/crm-customer-journey-en.webp', alt: locale === 'es' ? 'Customer Journey de Pawwer con información de demostración' : 'Pawwer Customer Journey with demonstration data', label: locale === 'es' ? 'Customer Journey · sigue cada oportunidad' : 'Customer Journey · track every opportunity' },
              ]} />
            ) : (
              <div className="mock" data-reveal>
                <div className="mock__bar">
                  <span className="mock__brand">pawwer<Icon name="paw" /></span>
                  <span>{block.mock.bar}</span>
                  <span className="mock__avatar">P</span>
                </div>
                <div className="mock__body">
                  <p className="mock__eyebrow">{block.mock.eyebrow}</p>
                  <h3>{block.mock.h3}</h3>
                  <div className="pipeline">
                    {block.mock.leads.map((lead, i) => (
                      <div key={lead.name + i}>
                        <span className={'stage s' + i}><i />{lead.stage}</span>
                        <div className={'lead ' + (i === 1 ? 'featured' : '')}>
                          <span className="lead__icon">{lead.initials}</span>
                          <strong>{lead.name}</strong>
                          <small>{lead.role}</small>
                          <p>{lead.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mock__ctx"><Check size={15} /> {block.mock.context}</div>
                </div>
                <p className="mock__cap">{block.mock.caption}</p>
              </div>
            )}
          </div>
          <div className="wrap showcase__legacy-examples" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 24, paddingBottom: 48 }}>
            {['crear', 'planner'].map(view => <figure key={view} style={{ margin: 0 }}><img src={`/img/crm-${view}-${locale}.webp`} alt={locale === 'es' ? (view === 'crear' ? 'Editor de Crea tu post con vista previa y estilos' : 'Planner mensual con publicaciones de demostración') : (view === 'crear' ? 'Create your post editor with preview and styles' : 'Monthly Planner with demonstration posts')} loading="lazy" style={{ width: '100%', display: 'block', borderRadius: 16, border: '1px solid rgba(255,255,255,.2)' }} /><figcaption style={{ paddingTop: 12, color: '#fff' }}>{locale === 'es' ? (view === 'crear' ? 'Crea tu post · Interfaz de demostración' : 'Planner · Publicaciones de demostración') : (view === 'crear' ? 'Create your post · Demo interface' : 'Planner · Demo posts')}</figcaption></figure>)}
          </div>
        </section>
      );

    case 'benefits':
      return (
        <section className="band band--cream2 benefits" id={id}>
          <div className="wrap benefits__layout">
            <div className="benefits__head" data-reveal>
              <p className="eyebrow">{block.eyebrow}</p>
              <h2>{block.h2a} {block.h2b}</h2>
            </div>
            <div className="benefits__grid">
              {block.items.map((item, i) => (
                <article className="benefit" key={item.h3 + i} data-reveal>
                  <Icon name={item.icon} />
                  <h3>{item.h3}</h3>
                  <p>{item.p}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      );

    case 'logos': {
      if (!block.items || block.items.length === 0) return null;
      return (
        <section className="band logos" id={id}>
          <div className="wrap" data-reveal>
            {block.eyebrow && <p className="eyebrow">{block.eyebrow}</p>}
            {block.title && <h2 className="logos__title">{block.title}</h2>}
            <div className="logos__row">
              {block.items.map((logo, i) => {
                const img = <img key={i} src={logo.image} alt={logo.alt || ''} />;
                return logo.url ? (
                  <a key={i} href={logo.url} target="_blank" rel="noopener noreferrer">{img}</a>
                ) : img;
              })}
            </div>
          </div>
        </section>
      );
    }

    case 'pricing':
      return (
        <section className="band pricing" id={id}>
          <div className="wrap">
            <div className="pricing__head" data-reveal>
              <p className="eyebrow">{block.eyebrow}</p>
              <h2>{block.h2a} {block.h2b}</h2>
              <p>{block.intro}</p>
            </div>
            {/* Las tarjetas se mudaron a un componente de cliente: el
                selector de mes/año necesita estado y esta sección es de
                servidor. Se pintan igual, con las mismas clases. */}
            <PlanesConPeriodo
              plans={t.plans}
              locale={locale}
              mostPopular={block.mostPopular}
              cta={block.cta}
              priceUnit={block.priceUnit}
              priceUnitAnual={block.priceUnitAnual || block.priceUnit}
              labelMensual={block.labelMensual || 'Al mes'}
              labelAnual={block.labelAnual || 'Al año'}
              descuento={block.descuentoAnual || '−15%'}
              ahorroTexto={block.ahorroTexto || 'Te ahorras {0} al año'}
              activationLabel={block.activationLabel}
            />

            {block.showComparison && (
              <div className="compare" data-reveal>
                <h3>{block.compareTitle}</h3>
                <div className="compare__scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>{block.compareFeatureCol}</th>
                        {t.plans.map(p => <th key={p.name}>{p.name}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {t.comparison.map(row => (
                        <tr key={row.label}>
                          <th scope="row">{row.label}</th>
                          {t.plans.map(p => row[p.slug as keyof typeof row] || '—').map((v, i) => (
                            <td key={i}><Cell locale={locale} value={v} /></td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="compare-mobile" aria-label={block.compareTitle}>
                  {t.plans.map(plan => (
                    <details key={plan.slug} className="compare-mobile__plan" open={plan.slug === 'esencial'}>
                      <summary>{plan.name}<span aria-hidden="true">＋</span></summary>
                      <div className="compare-mobile__rows">
                        {t.comparison.map(row => {
                          const value = row[plan.slug as keyof typeof row] || '—';
                          return <div className="compare-mobile__row" key={row.label}><span>{row.label}</span><b><Cell locale={locale} value={value} /></b></div>;
                        })}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      );

    case 'agency':
      return (
        <section className="band band--cream2 agency" id={id}>
          <div className="wrap agency__inner" data-reveal>
            <div>
              <p className="eyebrow">{block.eyebrow}</p>
              <h2>{block.h2a} {block.h2b}</h2>
              <p>{block.body}</p>
            </div>
            <a className="btn btn--solid" href={contact.agency}>{block.cta}</a>
          </div>
        </section>
      );

    case 'notes':
      return null;

    // ⚠️ Las preguntas se PINTAN, no solo se marcan. Google solo acepta
    // `FAQPage` cuando la respuesta esta visible en la pagina para
    // cualquiera; marcar una pregunta escondida es motivo de accion
    // manual. Y para un modelo de lenguaje es lo mismo: lo que cita es
    // lo que puede leer.
    //
    // Van en <details>, no en un acordeon de JavaScript: un <details>
    // cerrado SI lo lee el rastreador, se abre sin script, funciona con
    // teclado y con lector de pantalla, y el navegador lo abre solo
    // cuando alguien busca dentro de la pagina con Ctrl+F.
    case 'faq':
      return (
        <section className="band faq" id={id}>
          <div className="wrap faq__layout">
            <div className="faq__head" data-reveal>
              <p className="eyebrow">{block.eyebrow}</p>
              <h2>{block.h2a} {block.h2b}</h2>
            </div>
            <div className="faq__list" data-reveal>
              {block.items.map((item, i) => (
                <details key={i} className="faq__item" name="faq">
                  <summary><span>{item.q}</span><Plus size={17} aria-hidden /></summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      );

    case 'cta':
      return (
        <section className="band band--dark cta" id={id}>
          <div className="wrap cta__grid">
            <div data-reveal>
              <p className="eyebrow">{block.eyebrow}</p>
              <h2>{block.h2a} {block.h2b}</h2>
              <div className="cta__actions">
                <a className="btn btn--solid" href={contact.trial}>{block.buttonLabel}</a>
              </div>
            </div>
            <div className="contact-list" data-reveal>
              <a href={`mailto:${settings.contact.email}`}>{settings.contact.email}</a>
              <a href={settings.contact.phoneHref}>{settings.contact.phoneLabel}</a>
              <address>{settings.contact.addressLine1}<br />{settings.contact.addressLine2}</address>
            </div>
          </div>
        </section>
      );

    default:
      return null;
  }
}
