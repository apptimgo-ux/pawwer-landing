import Image from 'next/image';
import type { Metadata } from 'next';
import { Header, Footer } from '../../site-ui';
import { CRM_URL, type Locale } from '../../site-content';
import style from './novedad.module.css';

export const RUTA_ES = '/novedades/pawwer-2-0';
export const RUTA_EN = '/en/news/pawwer-2-0';
const assets = '/novedades/pawwer-2-0';

const copy = {
  es: {
    etiqueta: 'Novedades de PAWWER',
    titulo: 'PAWWER 2.0 ya está disponible',
    entrada: 'Sigue entrando desde el mismo enlace y con tu cuenta de siempre. No necesitas crear otra cuenta.',
    intro: 'Actualizamos la interfaz. Aquí te mostramos dónde encontrar las herramientas que ya usas.',
    inicioTitulo: 'Inicio e Inbox',
    inicio: 'Desde Inicio puedes abrir el pipeline, el Inbox o la agenda. En el Inbox, filtra por canal y sucursal para encontrar la conversación que buscas.',
    inicioAlt: 'Nuevo inicio de PAWWER: accesos rápidos, indicadores y vista del pipeline',
    inicioPic: 'Vista de Inicio de PAWWER con datos de demostración.',
    cmsTitulo: 'CMS y Planner',
    cms: 'En el CMS puedes crear y editar contenido. Abre Planner para revisar tus borradores y publicaciones programadas.',
    cmsAlt: 'Centro de contenido de PAWWER con herramientas para posts, comerciales, Studio y BrandForge',
    cmsPic: 'Centro de contenido con datos de demostración. Algunas herramientas dependen de tu plan.',
    conexionesTitulo: 'Conexiones',
    conexiones: 'puedes revisar las cuentas y los canales vinculados a tu negocio.',
    gracias: 'Gracias por usar PAWWER',
    ayuda: 'Si necesitas ayuda para entrar o encontrar una herramienta, escríbenos a',
    cta: 'Entrar a PAWWER',
    equipo: 'Marcos y el equipo de PAWWER',
    katie: 'Katie recibe a sus tres bots en el estudio de PAWWER',
  },
  en: {
    etiqueta: 'What’s new at PAWWER',
    titulo: 'PAWWER 2.0 is now available',
    entrada: 'Keep signing in using the same link and account. There’s no need to create a new account.',
    intro: 'We updated the interface. Here’s where to find the tools you already use.',
    inicioTitulo: 'Home and Inbox',
    inicio: 'Open your pipeline, Inbox or calendar from Home. In Inbox, filter by channel and branch to find the conversation you’re looking for.',
    inicioAlt: 'The new PAWWER home: shortcuts, indicators and pipeline view',
    inicioPic: 'PAWWER Home shown with demo data.',
    cmsTitulo: 'CMS and Planner',
    cms: 'Create and edit content in CMS. Open Planner for your drafts and scheduled posts.',
    cmsAlt: 'The PAWWER content hub with tools for posts, ads, Studio and BrandForge',
    cmsPic: 'Content hub shown with demo data. Some tools depend on your plan.',
    conexionesTitulo: 'Connections',
    conexiones: 'lets you review the accounts and channels connected to your business.',
    gracias: 'Thanks for using PAWWER',
    ayuda: 'If you need help signing in or finding a tool, email us at',
    cta: 'Open PAWWER',
    equipo: 'Marcos and the PAWWER team',
    katie: 'Katie welcomes her three bots to the PAWWER studio',
  },
};

export function metadataNovedad(locale: Locale): Metadata {
  const t = copy[locale];
  return {
    title: t.titulo,
    description: t.entrada,
    alternates: { canonical: locale === 'es' ? RUTA_ES : RUTA_EN, languages: { 'es-MX': RUTA_ES, en: RUTA_EN, 'x-default': RUTA_ES } },
    openGraph: { title: t.titulo, description: t.entrada, type: 'article', images: [{ url: assets + '/katie-y-sus-bots-lanzamiento.jpg', width: 1280, height: 720, alt: t.katie }] },
  };
}

type Capture = { file: string; width: number; height: number; alt: string; caption: string };
function Captura({ file, width, height, alt, caption }: Capture) {
  return <figure className={style.captura}>
    <Image src={assets + '/' + file} alt={alt} width={width} height={height} sizes="(max-width: 800px) 92vw, 960px" />
    <figcaption>{caption}</figcaption>
  </figure>;
}

export default function NovedadPawwer({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const es = locale === 'es';
  const home = es ? '/' : '/en';
  return <>
    <Header locale={locale} homeHref={home} altHref={es ? RUTA_EN : RUTA_ES} />
    <main id="contenido" className={style.main} lang={locale}>
      <article>
        <header className={style.hero}>
          <div className={style.wrap}>
            <p className={style.kicker}>{t.etiqueta}</p>
            <h1>{t.titulo}</h1>
            <p className={style.lead}>{t.entrada}</p>
            <a className={style.cta} href={CRM_URL}>{t.cta} <span aria-hidden>↗</span></a>
            <Image className={style.katie} src={assets + '/katie-y-sus-bots-lanzamiento.jpg'} width={1280} height={720} sizes="(max-width: 800px) 92vw, 1020px" alt={t.katie} priority />
          </div>
        </header>
        <div className={style.body}>
          <p className={style.intro}>{t.intro}</p>
          <section className={style.section}>
            <h2>{t.inicioTitulo}</h2>
            <p>{t.inicio}</p>
            <Captura file="inicio-demo.jpg" width={1536} height={630} alt={t.inicioAlt} caption={t.inicioPic} />
          </section>
          <section className={style.section}>
            <h2>{t.cmsTitulo}</h2>
            <p>{t.cms}</p>
            <Captura file="contenido-demo.jpg" width={1536} height={630} alt={t.cmsAlt} caption={t.cmsPic} />
            <Captura file="planner-demostracion.jpg" width={1190} height={820}
              alt={es ? "Planner de PAWWER con calendario y publicaciones programadas" : "PAWWER Planner calendar with scheduled posts"}
              caption={es ? "Planner de publicaciones. Vista con datos de demostración." : "Publishing Planner. Shown with demo data."} />
          </section>
          <section className={style.section}>
            <h2>{t.conexionesTitulo}</h2>
            <p>{es ? <>En <strong>Conexiones</strong> {t.conexiones}</> : <><strong>Connections</strong> {t.conexiones}</>}</p>
            <Captura file="conexiones-demostracion.jpg" width={1196} height={824}
              alt={es ? "Conexiones de PAWWER: tarjetas de canales de ejemplo" : "PAWWER Connections with sample channel cards"}
              caption={es ? "Conexiones de canales. Vista de demostración; estados ilustrativos." : "Channel connections. Demo view; statuses are illustrative."} />
          </section>
          <section className={style.cierre}>
            <h2>{t.gracias}</h2>
            <p>{t.ayuda} <a href="mailto:info@pawwerapp.com">info@pawwerapp.com</a>.</p>
            <a className={style.cta} href={CRM_URL}>{t.cta} <span aria-hidden>↗</span></a>
            <p>{t.equipo}</p>
          </section>
        </div>
      </article>
    </main>
    <Footer locale={locale} homeHref={home} />
  </>;
}
