import CostoCita from './costo-cita';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Header, Footer } from './site-ui';
import { content, planHref, type Locale } from './site-content';
import { solutions, solutionPath } from './solutions';
import { kommoPaths } from './seo';
import css from './solutions.module.css';

function find(locale: Locale, slug: string) {
  return solutions.find(item => item[locale].slug === slug) ?? notFound();
}

export function solutionMetadata(locale: Locale, slug: string): Metadata {
  const item = find(locale, slug);
  const t = item[locale];
  const canonical = solutionPath(item, locale);
  const es = solutionPath(item, 'es');
  const title = t.title + ' | PAWWER';
  return {
    title, description: t.intro,
    alternates: { canonical, languages: { 'es-MX': es, en: solutionPath(item,'en'), 'x-default': es } },
    openGraph: { type: 'website', title, description: t.intro, url: canonical,
      locale: locale === 'es' ? 'es_MX' : 'en_US', images: ['/novedades/pawwer-2-0/'+item.image+'.jpg'] }
  };
}

export function SolutionLinks({ locale, omit }: { locale: Locale; omit?: string }) {
  return <section className={'wrap '+css.links}>
    <h2>{locale === 'es' ? 'Cómo usar PAWWER' : 'Ways to use PAWWER'}</h2>
    <div>{solutions.filter(s => s[locale].slug !== omit).map(item =>
      <a key={item.es.slug} href={solutionPath(item, locale)}>{item[locale].label}</a>)}
      <a href={kommoPaths[locale]}>PAWWER vs. Kommo</a>
    </div>
  </section>;
}

export function Solution({ locale, slug }: { locale: Locale; slug: string }) {
  const item = find(locale, slug);
  const t = item[locale];
  const es = locale === 'es';
  const home = es ? '/' : '/en';
  const plan = content[locale].plans.find(p => p.slug === item.plan);
  const agency = item.plan === 'agency';
  const screen = { 'inicio-demo':'Inicio', 'contenido-demo':'CMS', 'conexiones-demostracion':'Conexiones', 'planner-demostracion':'Planner' }[item.image];
  return <>
    <Header locale={locale} homeHref={home} altHref={solutionPath(item, es ? 'en' : 'es')} />
    <main id="contenido" lang={es ? 'es-MX' : 'en'} className={css.page}>
      <div className={'wrap '+css.hero}>
        <div><strong>{t.label}</strong><h1>{t.title}</h1><p>{t.intro}</p>
          {agency ? <a href={home+'#agencia'}>{es ? 'Cotizar PAWWER Agencia' : 'Request an agency quote'}</a> :
            <a href={home+'#planes'}>{es ? 'Comparar planes' : 'Compare plans'}</a>}
        </div>
        <figure>{item.es.slug === 'analisis-anuncios' ? (
          <CostoCita es={es} />
        ) : <Image priority src={'/novedades/pawwer-2-0/'+item.image+'.jpg'} width={1196} height={item.image.endsWith('demo') ? 491 : 824} sizes="(max-width: 820px) 90vw, 600px" alt={es ? 'Vista de '+screen+' en PAWWER' : 'PAWWER '+t.label+' workspace in Spanish'} />}
        <figcaption><a href={es ? '/novedades/pawwer-2-0' : '/en/news/pawwer-2-0'}>{es ? 'Ver el recorrido de PAWWER 2.0' : 'Explore the PAWWER 2.0 walkthrough'}</a></figcaption></figure>
      </div>
      <div className={'wrap '+css.guide}>
        <div><h2>{es ? 'Paso a paso' : 'How it works'}</h2>
          <ol>{t.steps.map(step => <li key={step}>{step}</li>)}</ol></div>
        <aside><strong>{es ? 'Ejemplo ilustrativo' : 'Illustrative example'}</strong><p>{t.example}</p></aside>
      </div>
      {item.es.slug === 'automatizacion-whatsapp' && (
        <section className={'wrap '+css.faq}>
          <h2>{es ? 'Así retoma el chat una persona' : 'How a teammate takes over'}</h2>
          <p>{es ? 'Ejemplo ficticio. El cliente autoriza el seguimiento y pregunta por una renta.' : 'Illustrative example. A customer agrees to follow-up and asks about a rental.'}</p>
          <ol className={css.chat}>
            <li><strong>{es ? 'Cliente' : 'Customer'}</strong> {es ? 'Necesito una máquina para el viernes.' : 'I need a loader for Friday.'}</li>
            <li><strong>Autopilot</strong> {es ? '¿En qué ciudad la necesitas?' : 'Which city do you need it in?'}</li>
            <li><strong>{es ? 'Cliente' : 'Customer'}</strong> {es ? 'En Culiacán, por dos días.' : 'In Culiacán for two days.'}</li>
            <li><strong>{es ? 'Asesor' : 'Sales rep'}</strong> {es ? 'Recibí tu solicitud. Voy a revisar disponibilidad y precio para esos dos días.' : 'Thanks. I’ll check availability and pricing for those two days.'}</li>
          </ol>
          <p>{es ? 'Cuando interviene el asesor, Autopilot se pausa. Para mensajes posteriores, verifica el consentimiento, la ventana de atención y los requisitos de plantilla de Meta.' : 'Autopilot pauses when the rep replies. Before following up, check consent, the service window and Meta’s template requirements.'}</p>
        </section>
      )}
      <section className={'wrap '+css.faq}><h2>{t.question}</h2><p>{t.answer}</p>
        {plan && <a href={planHref(locale, plan.slug)}>{es ? 'Ver qué incluye ' : 'Explore the features of '}{plan.name}</a>}
        {agency && <a href={home+'#agencia'}>{es ? 'Solicitar una cotización' : 'Request a quote'}</a>}
      </section>
      <SolutionLinks locale={locale} omit={slug}/>
    </main>
    <Footer locale={locale} homeHref={home} />
  </>;
}
