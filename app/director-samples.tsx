'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Maximize2, Pause, Play } from 'lucide-react';
import styles from './director-samples.module.css';

type Props = {
  es: boolean;
  still: boolean;
  viewing: boolean;
  preview: (media: {src:string; title:string}) => void;
};

export default function DirectorSamples({ es, still, viewing, preview }: Props) {
  const t = (mx: string, en: string) => es ? mx : en;
  const examples = [
    ['01-producto', t('Producto','Product'), t('Del detalle al anuncio','Turn a detail into an ad'),
      t('Una gota de sérum basta para mostrar la textura. Acerca la cámara al producto y deja que el gesto cuente cómo se usa.',
        'A drop of serum shows its texture. Frame the product up close and let the gesture show how to use it.')],
    ['02-variantes-ab', t('Variantes A/B','A/B variations'), t('Dos formas de abrir la historia','Two ways to open a story'),
      t('Prueba abrir con la caja de cerámica o con la pieza ya en la mesa. Mantén la misma oferta para comparar qué inicio atrae más consultas.',
        'Start with the unboxing or show the ceramic bowl on the table. Keep the offer the same to compare which opening brings in more inquiries.')],
    ['03-ugc','UGC', t('Una recomendación frente a cámara','A recommendation on camera'),
      t('Presenta el producto en una cocina con luz natural. Una toma a la altura de los ojos le da cercanía a la demostración.',
        'Show the product in a kitchen with natural light. An eye-level shot makes the demonstration feel personal.')],
    ['04-video-por-canal', t('Video por canal','Video by channel'), t('La misma escena en cada red','One scene for every channel'),
      t('Para un reel, sigue la taza de café de mano en mano. Para un anuncio horizontal, abre el encuadre y muestra también la cafetería.',
        'For a reel, follow the coffee cup from hand to hand. For a landscape ad, widen the shot to show the café.')],
    ['05-presentaciones', t('Presentaciones','Presentations'), t('Abre la puerta a una visita','Invite them in'),
      t('Empieza la presentación de una propiedad con su fachada al atardecer. Después muestra la distribución e invita a agendar un recorrido.',
        'Open your property presentation with a view of the house at sunset. Walk buyers through the layout, then invite them to book a tour.')],
  ];
  const [index, select] = useState(0);
  const [paused, setPaused] = useState(false);
  const [manual, setManual] = useState(false);
  const [failed,setFailed] = useState(false);
  const [file,label,title,body] = examples[index];
  const base = '/portada/director/' + file;
  const video = useRef<HTMLVideoElement>(null);
  const stopped = paused || (still && !manual) || failed;
  useEffect(() => { setManual(false); }, [still]);
  useEffect(() => {
    const node = video.current;
    if (!node || viewing || stopped) return;
    let visible = false, active = true;
    const update = () => {
      if (!visible || document.hidden) { node.pause(); return; }
      if (!node.hasAttribute('src')) node.src = base + '.mp4';
      node.muted = true;
      void node.play().catch(() => { if (active && visible && !document.hidden) setFailed(true); });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(node);
    document.addEventListener('visibilitychange', update);
    return () => { active = false; observer.disconnect(); document.removeEventListener('visibilitychange',update); node.pause(); };
  },[base, stopped, viewing]);
  const action = stopped ? t('Reproducir','Play') : t('Pausar','Pause');

  return <section id="director-ejemplos" aria-labelledby="director-heading" className={styles.examples}>
    <h3 id="director-heading">{t('¿Qué necesitas producir?', 'What are you creating?')}</h3>
    <div className={styles.tabs} role="group" aria-labelledby="director-heading">
      {examples.map(([id,tab], i) => <button type="button" key={id} aria-pressed={index===i}
        aria-controls="director-demo" onClick={()=>{select(i);setFailed(false);setManual(false);}}>{tab}</button>)}
    </div>
    <div id="director-demo" className={styles.demo}>
      <div className={styles.frame}>
        <video key={file} ref={video} loop muted playsInline preload="none" poster={base+'.webp'} aria-label={title}/>
        <div className={styles.actions}>
          <button type="button" aria-label={action} title={action} onClick={()=>{
            setFailed(false); setPaused(!stopped); setManual(stopped);
          }}>{stopped?<Play/>:<Pause/>}</button>
          <button type="button" aria-label={t('Ampliar video','Expand video')}
            onClick={()=>preview({src:base+'.mp4',title:label})}><Maximize2/></button>
        </div>
      </div>
      <div className={styles.copy} aria-live="polite" aria-atomic="true">
        <small>PAWWER DIRECTOR &nbsp; / &nbsp; 0{index+1} · 05</small>
        <h4>{title}</h4>
        <p>{body}</p>
        <a href="#planes" className="btn primary">{t('Ver planes','View plans')} <ArrowUpRight/></a>
      </div>
    </div>
  </section>;
}
