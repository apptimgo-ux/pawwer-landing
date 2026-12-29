'use client';
import { AI_DISCLAIMER } from './aiDisclaimer';
import { useState, useEffect, useRef } from 'react';
import { content, type Content, type Locale, CRM_URL, EMAIL, PHONE_HREF, PHONE_LABEL, ADDRESS_LINES, planHref } from './site-content';
import { REDES_SOCIALES } from './redes-sociales';

export function Header({ motion, toggleMotion, locale, homeHref, altHref, draft, crmUrl = CRM_URL }: { motion?: boolean; toggleMotion?: () => void; locale: Locale; homeHref: string; altHref: string; draft?: Content; crmUrl?: string }) {
  const [open, setOpen] = useState(false);
  const [tools, setTools] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const es = locale === 'es';
  const close = () => {setOpen(false);setTools(false)};
  const link = (id: string) => (toggleMotion ? '' : homeHref) + '#' + id;
  useEffect(() => {
    if (!open && !tools) return;
    function outside(e: MouseEvent) { if (!ref.current?.contains(e.target as Node)) close(); }
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        ref.current?.querySelector<HTMLButtonElement>(open ? '#hamb' : '.sub > button')?.focus();
        close();
      }
    }
    document.addEventListener('click', outside);
    document.addEventListener('keydown', key);
    return () => {document.removeEventListener('click',outside);document.removeEventListener('keydown',key)};
  }, [tools, open]);
  const t = (draft || content[locale]).nav;
  const alternativo = locale === 'es' ? 'en' : 'es';

  function cambiarIdioma(enlace: HTMLAnchorElement) {
    // Conservar la campaña, el periodo y la sección al cambiar de idioma.
    const destino = new URL(altHref, location.origin);
    destino.search = location.search;
    if (destino.searchParams.has('lang')) destino.searchParams.delete('lang');
    destino.hash = location.hash;
    enlace.href = destino.href;
    try {
      const seguro = location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `locale=manual-${alternativo}; Path=/; Max-Age=31536000; SameSite=Lax${seguro}`;
    } catch { /* El enlace sigue funcionando aunque las cookies estén bloqueadas. */ }
  }

  return (
    <>
      <a className="skip" href="#contenido">{t.skip}</a>
      <header className="p2" ref={ref}>
        <div className="navwrap">
          <a className="logo" href={homeHref} aria-label="PAWWER">
            <img src="/portada/pawwer-marca-blanca.png" alt="PAWWER" width={150} height={32} />
            <img className="daymark" src="/portada/pawwer-marca.png" alt="" width={150} height={32} />
          </a>
          <nav id="links" className={open ? 'open' : ''} aria-label={es ? 'Principal' : 'Main'}>
            {draft ? t.links.map(l => <a key={l.hash} onClick={close} href={homeHref+l.hash}>{l.label}</a>) : <>
            <div className="sub">
              <button aria-expanded={tools} aria-controls="tools" onClick={() => setTools(!tools)}>{es ? 'Herramientas IA' : 'AI tools'}</button>
              <div className="dropdown" id="tools" onClick={close}>
                <a href={link('estudio')}><span>{es?'Estudio creativo':'Creative studio'}<small>{es?'UGC, comerciales y más':'UGC, commercials and more'}</small></span></a>
                <a href={link('director')}><span>Director<small>{es?'Videos con IA':'AI videos'}</small></span></a>
                <a href={link('asistentes')}><span>{es?'Asistentes y MCP':'Assistants and MCP'}<small>{es?'Consulta tu CRM':'Ask your CRM'}</small></span></a>
                <a href={link('katie')}><span>Katie + Autopilot<small>{es?'Del mensaje a la cita':'From chat to booking'}</small></span></a>
              </div>
            </div>
            <a href={link('producto')} onClick={close}>Marketing {es?'y':'&'} CRM</a>
            <a href={link('ejemplos')} onClick={close}>{es?'Por industria':'Industries'}</a>
            <a href={link('planes')} onClick={close}>{es?'Planes':'Plans'}</a>
            <a href={link('faq')} onClick={close}>{es?'Preguntas':'FAQ'}</a>
            </>}
            <a className="lang-switch" href={altHref} aria-label={t.langAria} hrefLang={alternativo}
              onClick={event => cambiarIdioma(event.currentTarget)}
              onAuxClick={event => { if (event.button === 1) cambiarIdioma(event.currentTarget); }}
            >{t.langLabel}</a>
            </nav>
          <div className="actions">
            {toggleMotion && <button className="icon" id="motion" aria-label={motion ? (es?'Pausar movimiento':'Pause motion') : (es?'Reproducir animaciones':'Play animations')} onClick={toggleMotion}>{motion ? (es?'Pausar':'Pause') : (es?'Reanudar':'Resume')}</button>}
            <a className="btn light login" href={crmUrl}>{es?'Iniciar sesión':'Sign in'}</a>
            <button className="menu-btn" id="hamb" aria-expanded={open} aria-controls="links" aria-label={open?t.menuClose:t.menuOpen} onClick={()=>open ? close() : setOpen(true)}>{open ? (es?'Cerrar':'Close') : (es?'Menú':'Menu')}</button>
          </div>
        </div>
        {toggleMotion && <div className="progress" />}
      </header>
    </>
  );
}

export function Footer({ locale, homeHref, draft, crmUrl = CRM_URL }: { locale: Locale; homeHref: string; draft?: Content; crmUrl?: string }) {
  const current = draft || content[locale];
  const t = current.footer;
  const notes = current.blocks.find(block => block.type === 'notes');
  const planes = current.plans;
  return (
      <footer className="site-footer">
        <div className="wrap site-footer__disclaimer"><p>{AI_DISCLAIMER[locale].landing} <a href={`https://crm.pawwerapp.com/legal/contenido-ia?lang=${locale}`}>{locale === 'es' ? 'Aviso sobre contenido generado con IA' : 'AI-generated content disclosure'}</a></p></div>
      {/*
        Los enlaces a los planes viven en el PIE, no solo en la seccion de
        precios, y es a proposito. Hasta el 28 de septiembre de 2026 las
        cuatro paginas de plan —que son las paginas que venden— solo se
        alcanzaban desde el bloque de precios de la portada: cuatro clics
        de profundidad para un rastreador que entra por la politica de
        privacidad, y cero enlaces internos apuntandoles desde el resto del
        sitio. Un enlace en el pie las pone a UN clic desde cualquier
        pagina, que es lo que un buscador lee como «esto importa».
      */}
      <div className="wrap site-footer__map">
        <span className="site-footer__maplabel">{locale === 'es' ? 'Planes' : 'Plans'}</span>
        {planes.map(plan => (
          <a key={plan.slug} href={planHref(locale, plan.slug)}>{plan.name}</a>
        ))}
        <a href={locale === 'es' ? '/programa-beta' : '/en/beta-program'}>
          {locale === 'es' ? 'Programa beta' : 'Beta program'}
        </a>
      </div>
      <div className="wrap site-footer__inner">
        <a href={homeHref} className="brand" aria-label="PAWWER"><img width={130} src="/portada/pawwer-marca-blanca.png" alt="PAWWER" /></a>
        <a href={locale === 'es' ? '/distribuidores' : '/en/distributors'}>{locale === 'es' ? 'Distribuidores' : 'Distributors'}</a>
        <a href={t.privacyHref}>{t.privacy}</a>
        {t.terms && t.termsHref && <a href={t.termsHref}>{t.terms}</a>}
        {t.refunds && t.refundsHref && <a href={t.refundsHref}>{t.refunds}</a>}
        {t.dataProcessing && t.dataProcessingHref && <a href={t.dataProcessingHref}>{t.dataProcessing}</a>}
        <a href={crmUrl}>{locale==='es'?'Iniciar sesión':'Sign in'}</a>
        <div className="site-footer__redes" aria-label={locale === 'es' ? 'PAWWER en redes sociales' : 'PAWWER on social media'}>
          {REDES_SOCIALES.map(red => (
            <a key={red.id} href={red.url} target="_blank" rel="noopener noreferrer" aria-label={`PAWWER ${locale === 'es' ? 'en' : 'on'} ${red.nombre}`} title={red.nombre}>
              {red.nombre}
            </a>
          ))}
        </div>
        <div className="site-footer__company" aria-label={locale === 'es' ? 'Datos de la empresa' : 'Company details'}>
          <strong>Pawwer S.A.S de C.V.</strong>
          <span>{ADDRESS_LINES.join(' ')}</span>
          <a href={PHONE_HREF}>{PHONE_LABEL}</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </div>
        {/* La razón social EXACTA del registro de Meta: la verificación del
            negocio exige que el nombre legal esté en el sitio (15-oct-2026). */}
        <p className="site-footer__spacer">© {new Date().getFullYear()} Pawwer S.A.S de C.V. {locale === 'es' ? 'PAWWER es una marca de Pawwer S.A.S de C.V.' : 'PAWWER is a brand of Pawwer S.A.S de C.V.'}</p>
        {notes?.type === 'notes' && <div className="site-footer__disclaimer">{notes.items.map((note, i) => <p key={i}>{note.lead && <strong>{note.lead} </strong>}{note.body}</p>)}</div>}
      </div>
    </footer>
  );
}
