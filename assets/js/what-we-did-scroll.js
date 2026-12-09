(function(){
  const rail=document.querySelector('[data-work-scroller]');
  if(!rail || rail.dataset.scrollReady==='true') return;
  rail.dataset.scrollReady='true';
  const originals=Array.from(rail.children);
  if(originals.length<2) return;
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduceMotion) return;
  originals.forEach(card=>{
    const clone=card.cloneNode(true);
    clone.setAttribute('aria-hidden','true');
    clone.setAttribute('inert','');
    rail.appendChild(clone);
  });
  let paused=false;
  let frame=0;
  let previous=0;
  let cycleWidth=0;
  const speed=24;
  const measure=()=>{cycleWidth=rail.scrollWidth/2;};
  const pause=()=>{paused=true;};
  const resume=()=>{paused=false;};
  const tick=(now)=>{
    if(!previous) previous=now;
    const delta=Math.min((now-previous)/1000,.05);
    previous=now;
    if(!paused && !document.hidden && cycleWidth>0){
      rail.scrollLeft+=speed*delta;
      if(rail.scrollLeft>=cycleWidth) rail.scrollLeft-=cycleWidth;
    }
    frame=requestAnimationFrame(tick);
  };
  rail.addEventListener('pointerenter',pause);
  rail.addEventListener('pointerleave',resume);
  rail.addEventListener('focusin',pause);
  rail.addEventListener('focusout',event=>{
    if(!rail.contains(event.relatedTarget)) resume();
  });
  rail.addEventListener('touchstart',pause,{passive:true});
  rail.addEventListener('touchend',resume,{passive:true});
  document.addEventListener('visibilitychange',()=>{previous=0;});
  window.addEventListener('resize',measure,{passive:true});
  if('ResizeObserver' in window) new ResizeObserver(measure).observe(rail);
  measure();
  frame=requestAnimationFrame(tick);
  window.addEventListener('pagehide',()=>cancelAnimationFrame(frame),{once:true});
})();