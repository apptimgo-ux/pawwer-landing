'use client';

import { useEffect, useRef, useState } from 'react';
import { Header } from './site-ui';
import { type Locale, CRM_URL } from './site-content';
import { useStage } from './use-stage';

type Preview = {src:string; title:string; photo?:boolean};
const hero = '/videos/hero-pawwer-cliente';

function Clip({base, poster = base + '.webp'}:{base:string;poster?:string}) {
  return <video key={base} muted playsInline loop preload="none" poster={poster} data-src={base+'.mp4'} aria-hidden="true"/>;
}

export default function Studio({locale, children}:{locale:Locale; children:React.ReactNode}) {
  const es = locale === 'es';
  const t = (mx:string,en:string) => es ? mx : en;
  const [still,setStill] = useState(false);
  const [strip,setStrip] = useState(true);
  const modal = useRef<HTMLDialogElement>(null);
  const [media,setMedia] = useState<Preview|null>(null);
  const [cut,setCut] = useState(0);
  const [sector,setSector] = useState(0);
  const [follow,setFollow] = useState(false);
  const [question,setQuestion] = useState(0);
  const [featured,setFeatured] = useState(3);
  const rail=useRef<HTMLDivElement>(null);
  const {moveTo, sync} = useStage(rail,still,strip,cut,!!media,setFeatured);
  useEffect(()=>{
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setStill(reduced.matches);
    update();
    reduced.addEventListener('change',update);
    return ()=>reduced.removeEventListener('change',update);
  },[]);
  useEffect(()=>{ if(media) modal.current?.showModal() },[media]);
  function toggleMotion(){
    const before=document.querySelector('.channels')!.getBoundingClientRect().top;
    setStill(!still);
    requestAnimationFrame(()=>{
      const after=document.querySelector('.channels')!.getBoundingClientRect().top;
      window.scrollTo({top:before<innerHeight?scrollY+after-before:0,behavior:'instant'});
    });
  }
  const samples = [
    es ? ['/estilos/brandforge-pop-art','Arte pop','Convierte un sillón en una portada de cómic.'] as const : ['/portada/premium','Interiors','Reveal a golden armchair as sunlight fills a loft.'] as const,
    ['/portada/gastronomia',t('Gastronomía','Food & dining'),t('Muestra una comida en familia, desde la cocina hasta el brindis.','Show a family meal, from the kitchen to the toast.')],
    ['/portada/comercial',t('Comerciales','Commercials'),t('Cuenta una historia de vacaciones en familia, desde el campo de golf hasta la playa.','Tell a family vacation story from the golf course to the beach.')],
    ['/portada/ugc','UGC',t('Presenta un reloj a cámara en una plaza mexicana el Día de Muertos.','Show a watch on camera in a Mexican plaza on the Day of the Dead.')],
    ['/summit-inmobiliario/assets/summit-real-estate-hero-9x16',t('Bienes raíces','Real estate'),t('Recorre la fachada de una casa moderna con ventanales de piso a techo.','Tour a modern home with floor-to-ceiling windows.'),'/portada/inmueble.webp'],
    ['/portada/luxury',t('Belleza','Beauty'),t('Presenta un perfume con luz de estudio y reflejos dorados.','Reveal a perfume bottle with studio lighting and golden reflections.')],
    es ? ['/estilos/brandforge-victorian-style','Clásico','Presenta una bocina en una sala de época con luz cálida.'] as const : [hero,'Travel','Follow a skier down a sunlit mountain.'] as const,
    es ? ['/estilos/brandforge-y2k','Y2K','Crea un anuncio de audio con reflejos metálicos sobre un lago azul.'] as const : ['/videos/pawwer-example-02','Lifestyle','Capture a day with family, from fishing to dinner.'] as const
  ] as const;
  function viewSample(index:number) {
    const [src,title]=samples[index];
    moveTo(index);
    setMedia({src:src+'.mp4',title});
  }
  const cuts=[
    [t('Historia','Story'),t('Estilo de vida','Lifestyle'),'/videos/pawwer-example-02'],
    [t('Producto','Product'),t('Lanzamiento de producto','Product launch'),'/portada/luxury'],
    [t('Cocina','Food'),t('Gastronomía','Food & dining'),'/portada/gastronomia'],
    [t('Interior','Interiors'),t('Diseño de interiores','Interior design'),'/portada/premium'],
  ];
  const steps = [
    ['create',t('Creación','Create'),t('Una foto, muchas posibilidades.','One photo, many possibilities.'),t('Sube una foto de producto a Media Library, elige un estilo y prepara versiones de tu anuncio para distintas redes.','Upload a product photo to Media Library, choose a style and create versions of your ad for different networks.'),'cms'],
    ['planner','Planner',t('Tu calendario de publicaciones.','Your publishing calendar.'),t('Mueve tus piezas al calendario, elige los canales y revisa qué se publicará cada día.','Drag content to the calendar, pick your channels and review what goes live each day.'),'planner'],
    ['campaign',t('Campañas','Campaigns'),t('Del anuncio a la persona correcta.','Get leads to the right person.'),t('Elige el contenido de tu campaña de Meta y define quién atenderá cada contacto. Puedes dirigirlo a una sucursal o a un asesor.','Choose your Meta ad creative and route each lead to a branch or a team member.'),''],
    ['studio','Video',t('Un video para cada canal.','A video for every channel.'),t('Trabaja con tu video o crea una pieza desde fotos. Ajusta el formato y los textos antes de compartirlo.','Start with footage or photos. Adjust the format and captions for each channel before you share.'),'pawwer-studio'],
    ['data',t('Análisis','Analytics'),t('¿En qué paso se detienen las ventas?','Where do your leads drop off?'),t('Compara cuántas consultas llegan, cuántas se vuelven citas y cuáles terminan en ventas. Detecta dónde hace falta dar seguimiento.','Compare inquiries, appointments and sales. Identify the customers who need a follow-up.'),'']
  ];
  const chats=es?[
    ['Inmobiliarias','inmobiliario-01','Una visita al departamento','¿Todavía está disponible el departamento que vi en Instagram?','¡Hola! Te ayudo a confirmar la disponibilidad con el asesor. ¿Qué día te gustaría conocerlo?','Registrar el inmueble de interés y pedir al asesor que confirme la visita.'],
    ['Autos','autos-01','Una prueba de manejo','Vi la camioneta del anuncio. ¿Puedo manejarla el sábado?','¡Claro! Puedo pedir una prueba de manejo. ¿Te queda mejor en la mañana o en la tarde?','Pasar la solicitud al equipo de piso con el modelo y la fecha de interés.'],
    ['Restaurantes','gastronomia','Una mesa para cuatro','¿Tienen mesa para cuatro este viernes?','¡Hola! ¿A qué hora les gustaría venir? Con ese dato le pido al equipo que revise las mesas disponibles.','Enviar el horario y el número de personas al responsable de reservaciones.'],
    ['Servicios','recepcion-01','Una primera cita','Es mi primera visita. ¿Puedo agendar para la tarde?','¡Bienvenida! ¿Qué día te queda mejor? Así puedo pedir que te confirmen los horarios disponibles por la tarde.','Registrar la preferencia de horario para que recepción confirme una cita.']
  ]:[
    ['Real estate','inmobiliario-01','An apartment tour','Is the apartment I saw on Instagram still available?','Hi! I can check with the agent. What day would you like to see it?','Record the listing and ask the agent to confirm a visit.'],
    ['Automotive','autos-01','A test drive','Can I test drive the SUV in the ad on Saturday?','I can request a test drive. Would you prefer the morning or afternoon?','Share the model and date with the showroom team.'],
    ['Restaurants','gastronomia','A table for four','Do you have a table for four this Friday?','Hi! What time are you thinking? I can ask our team to check availability.','Send the time and party size to the reservations team.'],
    ['Services','recepcion-01','A first appointment','This is my first visit. Can I come in the afternoon?','Welcome! Which day works best? I can ask about available afternoon slots.','Record the preferred time and ask the front desk to confirm.']
  ];
  const chat=chats[sector];
  const questions=es?[
    ['¿Qué anuncio trajo más contactos?','El anuncio de la casa con terraza generó 18 contactos esta semana. El del departamento generó 11.','Consultar contactos por anuncio'],
    ['¿Qué citas tengo esta tarde?','Hoy tienes dos citas. Una visita al departamento a las 16:00 y una llamada de seguimiento a las 17:30.','Consultar citas'],
    ['¿Qué quedó pendiente en el chat?','El prospecto pidió el plano de la casa y dos horarios para visitarla. El asesor quedó en confirmarlos hoy.','Leer mensajes de conversaciones']
  ]:[
    ['Which ad brought in the most leads?','The house with a terrace generated 18 leads this week. The apartment ad brought in 11.','Read leads by ad'],
    ['What appointments do I have today?','Two this afternoon. An apartment tour at 4 pm and a follow-up call at 5:30 pm.','Read appointments'],
    ['What was left open in the chat?','The prospect asked for a floor plan and two possible viewing times. The agent promised to confirm today.','Read conversations']
  ];
  const cls='p2'+(still?' still':'');
  return <>
    {strip && <div className="p2"><div className="announce"><a href={t('/novedades/pawwer-2-0','/en/news/pawwer-2-0')}><b>PAWWER 2.0</b><span>{t('Conoce a Katie y las novedades','Meet Katie and see what’s new')}</span></a>
      <button aria-label={t('Cerrar aviso','Dismiss')} onClick={()=>setStrip(false)}>{t('Cerrar','Close')}</button></div></div>}
    <Header locale={locale} homeHref={t('/','/en')} altHref={t('/en','/')} motion={!still} toggleMotion={toggleMotion}/>
    <main id="contenido" className="portada" lang={es?'es-MX':'en'}>
      <div className={cls+(strip?'':' no-strip')}>
        <section className="gather" aria-labelledby="claim">
          <div className="p2-stage">
            <div className="shots" aria-hidden="true">
              <div className="shot portrait"><img src="/portada/cms-crear.webp" alt=""/></div>
              <div className="shot meal"><Clip base="/portada/gastronomia"/></div>
              <div className="shot team"><img src="/portada/katie-aprobada.webp" alt=""/></div>
              <div className="shot nature"><img src="/videos/pawwer-example-02.webp" alt=""/></div>
              <div className="shot studio"><img src="/portada/premium.webp" alt=""/></div>
              <div className="shot pop"><Clip base="/portada/luxury"/></div>
              <div className="shot beauty"><img src="/portada/cms-biblioteca.webp" alt=""/></div>
            </div>
            <div className="reel">
              <Clip base={hero}/>
              <div className="filmbar"><div><small>PAWWER STUDIO</small><strong>{t('Video cinemático para tus contenidos','Cinematic video for your content')}</strong></div>
                <button className="btn glass" onClick={()=>setMedia({title:'PAWWER Studio',src:hero+'.mp4'})}>{t('Ver video','Watch video')}</button></div>
            </div>
            <div className="intro">
              <h1 id="claim"><span>{t('Crea anuncios.','Create ads.')}</span><span>{t('Atrae clientes.','Get leads.')}</span><span>{t('Cierra ventas.','Close deals.')}</span></h1>
              <p>{t('Genera imágenes y videos con IA, lanza campañas y sigue cada conversación hasta la venta en un solo CRM.','Create AI images and videos, launch campaigns and follow every conversation through to the sale in one CRM.')}</p>
              <a className="btn primary" href="#estudio">{t('Explorar PAWWER','Explore PAWWER')}</a>
            </div>
          </div>
        </section>
        <div className="channels"><p>{t('Las conversaciones de tu negocio, en un solo lugar','Your business conversations, all in one place')}</p>
        <div className="network-marks"><span>WhatsApp</span>
 <span>Instagram</span>
 <span>Facebook</span>
 <span>TikTok</span>
 </div>
        </div>
        <section className="studioSection" id="estudio">
          <div className="section-intro reveal"><small>PAWWER STUDIO</small>
            <h2>{t('Tu propio estudio','Your own')} <em>{t('de IA.','AI studio.')}</em></h2>
            <p>{t('Explora videos estilo UGC, comerciales y recorridos inmobiliarios. Elige una muestra para verla completa.','Explore UGC-style videos, commercials and property tours. Pick a sample to watch it in full.')}</p></div>
          <div className="carousel" aria-label={t('Ejemplos del estudio','Studio examples')}>
            <div id="rail" ref={rail} onKeyDown={e=>{
              if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
              e.preventDefault();
              const i=(featured+(e.key==='ArrowRight'?1:-1)+samples.length)%samples.length;
              moveTo(i);(rail.current?.children[i] as HTMLElement)?.focus({preventScroll:true});
            }}>
              {samples.map(([file,label,,poster],i)=><button className={'sample'+(featured===i?' active':'')} key={file} onClick={()=>viewSample(i)} onPointerEnter={sync} onPointerLeave={sync} aria-label={t('Ver ejemplo de ','Watch ')+label}>
                <span className="cover"><Clip base={file} poster={poster}/></span><b>{label}</b>
              </button>)}
            </div>
            <div className="sample-nav"><button className="previous" aria-label={t('Estilo anterior','Previous style')} onClick={()=>moveTo(featured-1)}>{t('Anterior','Previous')}</button><span aria-live="polite">{featured+1} / {samples.length}</span>
            <button className="following" aria-label={t('Estilo siguiente','Next style')} onClick={()=>moveTo(featured+1)}>{t('Siguiente','Next')}</button></div>
          </div>
          <button className="prompt" onClick={()=>viewSample(featured)}><span key={featured}>{samples[featured][2]}</span><strong>{t('Ver video','Watch video')}</strong></button>
        </section>
        <section id="director">
          <div className="section-intro reveal"><small>DIRECTOR</small><h2>{t('Tu marca','Your brand')} <em>{t('en movimiento.','in motion.')}</em></h2>
          <p>{t('Prueba distintos encuadres y ritmos para contar la historia de tu producto.','Try different shots and pacing to tell your product’s story.')}</p></div>
          <div className="showcase reveal">
            <Clip base={cuts[cut][2]}/>
            <button className="round large" aria-label={t('Abrir video','Open video')} onClick={()=>setMedia({src:cuts[cut][2]+'.mp4',title:cuts[cut][1]})}>{t('Ver video','Watch video')}</button>
            <div className="showText"><strong>{cuts[cut][1]}</strong><div id="cuts">{cuts.map(([tab],i)=><button key={tab} aria-pressed={cut===i} onClick={()=>setCut(i)}>{tab}</button>)}</div></div>
          </div>
        </section>
        <div className="day" id="recorrido">
          <section id="producto" aria-labelledby="productTitle">
            <div className="section-intro reveal" id="beneficios"><small>MARKETING {es?'Y':'&'} CRM</small>
              <h2 id="productTitle">{t('Un solo lugar.','One place.')}<br/><em>{t('Del anuncio a la venta.','From ad to sale.')}</em></h2>
              <p>{t('Recorre el trabajo de tu equipo con PAWWER 2.0.','Explore how your team works with PAWWER 2.0.')}</p>
            </div>
            <div className="tabdock"><div id="steps" aria-label={t('Recorrido del producto','Product tour')}>
              {steps.map(([id,tab],i)=><button key={id} aria-controls={'section-'+id} aria-pressed={i===0} onClick={()=>document.getElementById('section-'+id)?.scrollIntoView({behavior:still?'instant':'smooth',block:'start'})}>{tab}</button>)}
            </div></div>
            <div id="route">
              {steps.map(([id,tab,title,copy,file],i)=>{
                const src='/img/crm-'+file+'-'+locale+'.webp';
                const show=()=>setMedia({title:tab+' · PAWWER',src,photo:true});
                return <article className="feature reveal" key={id} id={'section-'+id}>
                  {file ? <button className="frame" aria-label={t('Ampliar ','Enlarge ')+tab} onClick={show}>
                    <img src={src} loading="lazy" alt={tab+' · PAWWER'}/><span className="zoom">{t('Ampliar','Enlarge')}</span></button>
                    : id==='data' ? <div className="frame concept"><div className="chart"><strong>{t('Recorrido de clientes','Customer journey')}</strong>
                      {[80,64,25,12].map((n,j)=><div key={n}><span>{(es?['Consultas','Respuestas','Citas','Ventas']:['Inquiries','Replies','Bookings','Sales'])[j]}</span><i style={{width:n*.7+'%'}}/><b>{n}</b></div>)}</div>
                      <small className="sampleNote">{t('Datos ilustrativos','Illustrative data')}</small></div>
                      : <div className="frame concept"><div className="card"><img src="/portada/food_producto.webp" loading="lazy" alt={t('Anuncio de hamburguesa','Burger ad')}/><div>
                        <span>Meta Ads · {t('Ejemplo','Example')}</span><strong>{t('La especial de la casa','House special')}</strong><span>{t('Reserva tu mesa para el viernes.','Book your table for Friday.')}</span>
                        <b>{t('Enviar mensaje','Send message')}</b></div></div><small className="sampleNote">{t('Destino · Equipo de reservaciones','Destination · Reservations team')}</small></div>}
                  <div className="feature-copy"><small>0{i+1}　/　{tab}</small><h3>{title}</h3><p>{copy}</p>
                    {file?<button className="btn dark" onClick={show}>{t('Ver pantalla','View screen')}</button>:<a className="btn dark" href="#ejemplos">{t('Ver un ejemplo','See an example')}</a>}
                  </div>
                </article>
              })}
            </div>
          </section>
          <section id="katie" className="reveal">
            <div className="katie"><img src="/novedades/pawwer-2-0/katie-y-sus-bots-lanzamiento.jpg" alt={t('Katie y los asistentes de PAWWER','Katie and the PAWWER assistants')} loading="lazy"/>
              <div><small>KATIE + AUTOPILOT</small><h2>{t('Tu cliente acaba de escribir.','Your customer just messaged you.')}</h2>
                <p>{t('Katie te ayuda a responder con la información de tu negocio. Con Autopilot eliges qué puede contestar y cuándo debe intervenir tu equipo.','Katie helps you reply with information from your business. With Autopilot, you decide what it can answer and when your team takes over.')}</p>
                <a className="btn primary" href="#ejemplos">{t('Ver cómo responde','See how it works')}</a></div>
            </div>
          </section>
          <section id="ejemplos" className="reveal">
            <div className="section-intro"><h2>{t('¿Cómo sería','How would it work')} <em>{t('en tu negocio?','for you?')}</em></h2><p>{t('Explora una conversación de ejemplo para cada giro.','Explore a sample conversation for each industry.')}</p></div>
            <div id="sectors" aria-label={t('Elegir industria','Choose an industry')}>{chats.map(([label],i)=><button key={label} aria-pressed={i===sector} onClick={()=>{setSector(i);setFollow(false)}}>{label}</button>)}</div>
            <div className="scenario">
              <figure><img id="sectorPhoto" alt={chat[0]} loading="lazy" src={'/portada/'+chat[1]+'.webp'}/><figcaption>{chat[2]}</figcaption></figure>
              <div className="inbox"><div className="topchat"><img alt="" loading="lazy" src="/portada/katie-aprobada.webp"/><div><b>Katie · PAWWER</b><small>{t('Ejemplo de seguimiento','Follow-up example')}</small></div></div>
                <div id="talk" aria-live="polite" key={sector}><p>{chat[3]}</p><p>{chat[4]}</p>{follow&&<p className="result"><b>{t('Acción sugerida en el CRM','Suggested CRM action')}</b>{chat[5]}</p>}</div>
                <button className="btn dark" aria-expanded={follow} onClick={()=>setFollow(!follow)}>{follow?t('Volver al inicio del ejemplo','Restart example'):t('Ver siguiente paso','See next step')}</button>
              </div>
            </div>
          </section>
        </div>
        <section id="asistentes" className="reveal">
          <div className="section-intro"><small>{t('INTEGRACIONES','INTEGRATIONS')} · MCP</small><h2>{t('Pregúntale','Ask')} <em>{t('a tu CRM.','your CRM.')}</em></h2>
            <p>{t('Conecta un asistente de IA compatible con MCP y elige qué información de PAWWER puede consultar.','Connect an MCP-compatible AI assistant and choose which PAWWER data it can read.')}</p></div>
          <div className="assistant"><div className="topics"><span>{t('Elige una pregunta de ejemplo','Choose a sample question')}</span>
            {questions.map(([q],i)=><button key={q} aria-pressed={question===i} aria-controls="answer" onClick={()=>setQuestion(i)}>{q}</button>)}
          </div>
          <div className="reply"><div><img src="/favicon.svg" alt="PAWWER"/><b>{t('Consulta de ejemplo','Sample request')}</b></div>
            <div id="answer" aria-live="polite"><p key={question}>{questions[question][1]}</p><small>{t('Permiso requerido','Permission needed')} · {questions[question][2]}</small></div>
            <small>{t('Datos ficticios · Sin acceso a tu cuenta','Example data · No access to your account')}</small>
          </div></div>
        </section>
        <dialog id="viewer" ref={modal} aria-labelledby="mediaName" onClose={()=>setMedia(null)} onClick={e=>{if(e.target===modal.current)modal.current?.close()}}>
          <div className="viewerHead"><h3 id="mediaName">{media?.title}</h3><button className="icon" aria-label={t('Cerrar','Close')} onClick={()=>modal.current?.close()}>{t('Cerrar','Close')}</button></div>
          <div id="projector">{media&&(media.photo?<img src={media.src} alt={media.title}/>:<video controls playsInline muted loop autoPlay src={media.src}/>)}</div>
        </dialog>
      </div>
      {children}
      <div className="p2"><section className="last" id="contacto">
        <img src="/portada/katie-equipo.webp" loading="lazy" alt=""/>
        <div><h2>{t('Tu próxima campaña','Your next campaign')}<br/>{t('empieza aquí.','starts here.')}</h2><a className="btn primary" href={CRM_URL}>{t('Entrar a PAWWER','Get started')}</a></div>
      </section></div>
    </main>
  </>;
}
