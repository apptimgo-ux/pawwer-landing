import {useCallback,useEffect,useRef,type RefObject} from 'react';

export function useStage(rail:RefObject<HTMLDivElement|null>,still:boolean,strip:boolean,cut:number,viewing:boolean,select:(n:number)=>void){
  const started=useRef(false);
  const current=useRef(3);
  const syncRef=useRef<()=>void>(()=>{});
  const sync=useCallback(()=>syncRef.current(),[]);
  const moveTo=useCallback((n:number, instant=false)=>{
    const el=rail.current;
    if(!el) return;
    const total=el.children.length;
    const card=el.children[(n+total)%total] as HTMLElement;
    el.scrollTo({left:card.offsetLeft-(el.clientWidth-card.clientWidth)/2,behavior:instant||still?'instant':'smooth'});
  },[rail,still]);

  // Solo carga los clips que se están viendo. El diálogo tiene prioridad.
  useEffect(()=>{
    if(still||viewing) return;
    const visible=new Set<HTMLVideoElement>();
    const videos=Array.from(document.querySelectorAll<HTMLVideoElement>('.p2 video[data-src]'));
    function playVisible(){
      for(const video of videos){
        const item=video.closest('.sample');
        const active=video.closest('.reel')?started.current:(!item||item===rail.current?.children[current.current]||item.matches(':hover'));
        if(!active||document.hidden||!visible.has(video)){video.pause();continue}
        if(!video.hasAttribute('src'))video.src=video.dataset.src!;
        if(video.paused){ video.muted=true;void video.play().catch(()=>{}); }
      }
    }
    syncRef.current=playVisible;
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries) {
        const video=e.target as HTMLVideoElement;
        if(e.isIntersecting)visible.add(video);else visible.delete(video);
      }
      playVisible();
    },{threshold:.06});
    videos.forEach(v=>observer.observe(v));
    document.addEventListener('visibilitychange',playVisible);
    return ()=>{
      observer.disconnect();document.removeEventListener('visibilitychange',playVisible);
      syncRef.current=()=>{};videos.forEach(v=>v.pause());
    };
  },[still,viewing,cut,rail]);

  useEffect(()=>{
    const moving=!still;
    const one=(sel:string)=>document.querySelector<HTMLElement>(sel)!;
    const all=(sel:string)=>Array.from(document.querySelectorAll<HTMLElement>('.portada '+sel));
    const track=rail.current!;
    const cards=all('.sample');
    function markSample(){
      const x=track.scrollLeft+track.clientWidth/2;
      let d=Infinity,choice=0;
      cards.forEach((card,i)=>{
        const dx=(card.offsetLeft+card.clientWidth/2-x)/card.clientWidth;
        if(Math.abs(dx)<d){choice=i;d=Math.abs(dx)}
        card.style.setProperty('--lt',Math.max(0,4.5-Math.pow(dx-.5,2)*.66)+'%');
        card.style.setProperty('--rt',Math.max(0,4.5-Math.pow(dx+.5,2)*.66)+'%');
      });
      if(choice!==current.current){
        current.current=choice;select(choice);sync();
      }
    }

    const gather=one('.gather'), stage=one('.p2-stage'), reel=one('.reel'), intro=one('.intro'), shots=all('.shot'), day=one('.day');
    const header=one('header.p2');
    const features=all('.feature');
    const buttons=all('#steps button');
    type Geometry=ReturnType<typeof geometry>;
    let geom:Geometry;
    let scrollFrame=0,prevProgress=-1,lastFrame=0;
    const unit=(t:number)=>Math.max(0,Math.min(1,t)),ease=(x:number)=>x*x*(3-2*x);
    function geometry(){
     const w=stage.clientWidth,h=stage.clientHeight,small=w<761;
     return {w,h,rw:reel.offsetWidth,rh:reel.offsetHeight,len:gather.offsetHeight-h,
      sw:small?w*.33:w*.195,sh:small?h*.17:Math.min(w*.115,h*.26),
      cx:w*(small ? .515 : .61),cy:h*(small ? .13 : .155),
      points:shots.map(s=>[s.offsetLeft+s.offsetWidth/2,s.offsetTop+s.offsetHeight/2])};
    }
    function measure(){
     geom=geometry(); prevProgress=-1;render();
    }
    function render(){
     scrollFrame=0;
     const y=window.scrollY,view=innerHeight;
     header.style.setProperty('--done',String(unit(y/Math.max(1,document.documentElement.scrollHeight-view))));
     const zone=day.getBoundingClientRect();
     header.classList.toggle('pale',zone.top<44&&zone.bottom>44);
     const {len,rw,rh,w,h,cx,cy,sw,sh,points}=geom;
     const animated=moving&&len>0&&rh>0;
     const goal=animated?unit(y/len):0;
     const now=performance.now(),dt=Math.max(5,Math.min(32,now-lastFrame));
     lastFrame=now;
     // Suavizar el movimiento de las piezas sin interceptar la rueda ni el gesto táctil.
     const gap=goal-prevProgress;
     const amount=prevProgress<0||Math.abs(gap)<.001||Math.abs(gap)>.65||!animated
        ?goal:prevProgress+gap*(1-Math.exp(-dt/68));
     if(amount!==goal)schedule();
     if(started.current!==(amount>.12)){
      started.current=amount>.12;
      syncRef.current();
     }
     if(amount!==prevProgress){
      prevProgress=amount;
      const t=ease(unit(amount/.82)),a=ease(unit(amount/.41)),b=ease(unit((amount-.5)/.24));
      intro.style.opacity=String(1-a);
      intro.style.transform='translateY('+(-h*.48*a)+'px) scale('+(1-.14*a)+')';
      intro.inert=a>.94;
      if(animated){
       const width=sw+(rw-sw)*t,height=sh+(rh-sh)*t;
       const centerX=cx+(w/2-cx)*t,centerY=cy+(h/2-cy)*t;
       reel.style.transform='translate3d('+(centerX-w/2)+'px,'+(centerY-h/2)+'px,0) scale('+width/rw+','+height/rh+')';
       reel.style.borderRadius=(18+6*t)*rw/width+'px / '+(18+6*t)*rh/height+'px';
       reel.querySelector('video')!.style.transform='scale('+Math.max(1,rw*height/(rh*width))+','+Math.max(1,rh*width/(rw*height))+')';
       reel.style.setProperty('--light',String(.62+.38*b));reel.style.setProperty('--bar',String(b));
       reel.style.zIndex=b>.6?'2':'-1';reel.inert=b<.65;
      }else{
       reel.removeAttribute('style');reel.querySelector('video')!.style.transform='none';reel.inert=false
      }
      shots.forEach((s,i)=>{
       const q=ease(unit((amount-.018*(i%3))/.46));
       s.style.transform='translate3d('+(w/2-points[i][0])*q+'px,'+(h/2-points[i][1])*q+'px,0) scale('+(1-.54*q)+')';
       s.style.opacity=String(1-q);
      })
     }
     if(zone.top<view&&zone.bottom>0){
      let active=0;
      features.forEach((el,i)=>{if(el.getBoundingClientRect().top<Math.max(175,view*.48))active=i});
      if(buttons[active]?.getAttribute('aria-pressed')!=='true'){
        buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===active)));
        const btn=buttons[active], parent=btn.parentElement!;
        if(parent.scrollWidth>parent.clientWidth) parent.scrollTo({left:btn.offsetLeft-(parent.clientWidth-btn.clientWidth)/2,behavior:moving?'smooth':'instant'});
      }
     }
    }

    function schedule(){if(!scrollFrame) scrollFrame=requestAnimationFrame(render)}
    function layout(){ moveTo(current.current,true);markSample();measure() }
    const resize=new ResizeObserver(layout);
    const reveal=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.isIntersecting){e.target.classList.remove('wait');reveal.unobserve(e.target)}
    },{rootMargin:'0px 0px -4% 0px'});
    const sections=all('.reveal');
    if(moving)for(const el of sections){
      if(el.getBoundingClientRect().top>innerHeight){el.classList.add('wait');reveal.observe(el)}
    }
    layout();resize.observe(stage);
    track.addEventListener('scroll',markSample,{passive:true});
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',layout);
    return ()=>{
      cancelAnimationFrame(scrollFrame);
      reveal.disconnect();resize.disconnect();
      sections.forEach(el=>el.classList.remove('wait'));
      track.removeEventListener('scroll',markSample);
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',layout);
    };
  },[rail,select,moveTo,still,strip,sync]);
  return {moveTo,sync};
}
