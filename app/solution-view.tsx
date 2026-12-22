import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Header, Footer } from './site-ui';
import { content, planHref, type Locale } from './site-content';
import { solutions, solutionPath } from './solutions';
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
      <a key={item.es.slug} href={solutionPath(item, locale)}>{item[locale].label} <ArrowUpRight size={17} aria-hidden /></a>)}</div>
  </section>;
}

export function Solution({ locale, slug }: { locale: Locale; slug: string }) {
  const item = find(locale, slug);
  const t = item[locale];
  const es = locale === 'es';
  const home = es ? '/' : '/en';
  const plan = content[locale].plans.find(p => p.slug === item.plan)!;
  const screen = { 'inicio-demo':'Inicio', 'contenido-demo':'CMS', 'conexiones-demostracion':'Conexiones', 'planner-demostracion':'Planner' }[item.image];
  return <>
    <Header locale={locale} homeHref={home} altHref={solutionPath(item, es ? 'en' : 'es')} />
    <main id="contenido" lang={es ? 'es-MX' : 'en'} className={css.page}>
      <div className={'wrap '+css.hero}>
        <div><strong>{t.label}</strong><h1>{t.title}</h1><p>{t.intro}</p>
          <a href={home+'#planes'}>{es ? 'Comparar planes' : 'Compare plans'} <ArrowUpRight aria-hidden size={20}/></a>
        </div>
        <figure>{item.es.slug === 'analisis-anuncios' ? (
          <div className={css.compare}>
            <strong>{es ? 'Costo por cita · Ejemplo' : 'Cost per booking · Example'}</strong>
            <h2>{es ? 'Mismo gasto, distintas citas' : 'Equal spend, different results'}</h2>
            <p>{es ? 'Inversión por anuncio' : 'Spend per ad'} · $2,000 MXN</p>
            {[['A',40,4,500],['B',20,5,400]].map(([ad,leads,bookings,cost]) => (
              <div key={ad}>
                <span>{es ? 'Anuncio' : 'Ad'} {ad}</span><b>${cost} MXN</b>
                <i aria-hidden="true" style={{width: (Number(cost)/5)+'%'}} />
                <small>{leads} leads · {bookings} {es ? 'citas' : 'bookings'}</small>
              </div>
            ))}
          </div>
        ) : <Image priority src={'/novedades/pawwer-2-0/'+item.image+'.jpg'} width={1196} height={item.image.endsWith('demo') ? 491 : 824} sizes="(max-width: 820px) 90vw, 600px" alt={es ? 'Vista de '+screen+' en PAWWER' : 'PAWWER '+t.label+' workspace in Spanish'} />}
        <figcaption><a href={es ? '/novedades/pawwer-2-0' : '/en/news/pawwer-2-0'}>{es ? 'Ver el recorrido de PAWWER 2.0' : 'Explore the PAWWER 2.0 walkthrough'} ↗</a></figcaption></figure>
      </div>
      <div className={'wrap '+css.guide}>
        <div><h2>{es ? 'Paso a paso' : 'How it works'}</h2>
          <ol>{t.steps.map(step => <li key={step}>{step}</li>)}</ol></div>
        <aside><strong>{es ? 'Ejemplo ilustrativo' : 'Illustrative example'}</strong><p>{t.example}</p></aside>
      </div>
      <section className={'wrap '+css.faq}><h2>{t.question}</h2><p>{t.answer}</p>
        <a href={planHref(locale, plan.slug)}>{es ? 'Ver qué incluye ' : 'Explore the features of '}{plan.name} ↗</a>
      </section>
      <SolutionLinks locale={locale} omit={slug}/>
    </main>
    <Footer locale={locale} homeHref={home} />
  </>;
}
