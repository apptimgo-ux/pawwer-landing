'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import styles from './marketing-hero.module.css';

const campaigns = [
  ['01-deportivo', 'Autos deportivos', 'Sports cars'],
  ['02-residencia', 'Bienes raíces', 'Real estate'],
  ['03-suv', 'SUV', 'SUV'],
  ['04-swimwear', 'Trajes de baño', 'Swimwear'],
] as const;

const count = campaigns.length;
const wrap = (i: number) => (i + count) % count;

export default function MarketingHero({es, still, viewing}: {es: boolean; still: boolean; viewing: boolean}) {
  const t = (mx:string, en:string) => es ? mx : en;
  const root = useRef<HTMLDivElement>(null);
  const swipe = useRef<{x:number; y:number; id:number} | null>(null);
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = root.current!;
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const watcher = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .25;
      if (inView) setReady(true);
      sync();
    }, {threshold: .25});
    watcher.observe(node);
    document.addEventListener('visibilitychange', sync);
    return () => {
      watcher.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  useEffect(() => { setAuto(!still); }, [still]);

  useEffect(() => {
    if (!auto || !visible || viewing) return;
    const timer = window.setInterval(() => setIndex(i => wrap(i + 1)), 2000);
    return () => window.clearInterval(timer);
  }, [auto, visible, viewing]);

  function select(i: number) {
    setAuto(false);
    setIndex(wrap(i));
  }

  const toggle = auto ? t('Pausar carrusel', 'Pause carousel') : t('Reproducir carrusel', 'Play carousel');
  const lang = es ? 1 : 2;
  return <div id="beneficios" ref={root} className={styles.hero} role="region"
    aria-roledescription={t('carrusel','carousel')} aria-label={t('Campañas de Marketing','Marketing campaigns')}
    onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0 || (e.target as HTMLElement).closest('a,button')) {
        swipe.current = null;
        return;
      }
      swipe.current = {x:e.clientX, y:e.clientY, id:e.pointerId};
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerCancel={() => {swipe.current = null;}}
    onPointerUp={e => {
      const start = swipe.current;
      swipe.current = null;
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.45) select(index + (dx < 0 ? 1 : -1));
    }}>
    <div className={styles.photos} aria-hidden="true">
      {campaigns.map(([src], i) => (i === 0 || i === index || ready) &&
        <Image key={src} alt="" src={'/portada/director/'+src+'.webp'} width={1672} height={941}
          unoptimized draggable={false} loading="lazy" fetchPriority={i === 0 ? 'auto' : 'low'}
          data-current={i === index} />)}
    </div>
    <div className={styles.copy}>
      <small>MARKETING {es ? 'Y' : '&'} CRM</small>
      <h2 id="productTitle">{t('Un solo lugar.', 'One place.')}<br/>{t('Del anuncio', 'From ad')}<br/>{t('a la venta.', 'to sale.')}</h2>
      <p>{t('Crea tu anuncio, elige dónde publicarlo y sigue cada conversación hasta la venta desde PAWWER.', 'Create your ad, choose where to publish it and follow every conversation through to the sale in PAWWER.')}</p>
      <div className={styles.links}>
        <a href="#section-create" className="btn primary">{t('Ver recorrido', 'Product tour')}<ArrowDown size={17} aria-hidden="true"/></a>
        <a href="#director-ejemplos">{t('Ejemplos', 'Examples')}<ArrowUp size={16} aria-hidden="true"/></a>
      </div>
    </div>
    <div className={styles.controls}>
      <span className={styles.label} aria-live={auto ? 'off' : 'polite'} aria-atomic="true">{campaigns[index][lang]}</span>
      <div className={styles.bar} role="group" aria-label={t('Controles de portada', 'Cover controls')}
        onFocus={e => { if (e.target.matches(':focus-visible') && e.target !== e.currentTarget.firstElementChild) setAuto(false); }}
        onKeyDown={e => {
          if (e.altKey || e.ctrlKey || e.metaKey) return;
          const keys: Record<string, number> = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:count-1};
          const next = /^[1-4]$/.test(e.key) ? Number(e.key)-1 : keys[e.key];
          if (next === undefined) return;
          e.preventDefault();
          select(next);
          e.currentTarget.querySelectorAll<HTMLButtonElement>('[aria-current]')[wrap(next)].focus({preventScroll:true});
        }}>
        <button type="button" aria-label={toggle} title={toggle} onClick={() => setAuto(value => !value)}>
          {auto ? <Pause size={17} fill="currentColor" aria-hidden="true"/> : <Play size={17} fill="currentColor" aria-hidden="true"/>}
        </button>
        <button type="button" aria-label={t('Imagen anterior','Previous image')} onClick={() => select(index-1)}><ChevronLeft size={21} aria-hidden="true"/></button>
        {campaigns.map((item, i) => <button key={item[0]} type="button" aria-current={i === index}
          aria-label={item[lang]+', '+(i+1)+t(' de ',' of ')+count} onClick={() => select(i)}>0{i+1}</button>)}
        <button type="button" aria-label={t('Imagen siguiente','Next image')} onClick={() => select(index+1)}><ChevronRight size={21} aria-hidden="true"/></button>
      </div>
    </div>
  </div>;
}
