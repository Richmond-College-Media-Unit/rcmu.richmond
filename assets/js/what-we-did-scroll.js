(function(){
  const rail=document.querySelector('[data-work-scroller]');
  if(!rail || rail.dataset.scrollReady==='true') return;
  rail.dataset.scrollReady='true';

  const originals=Array.from(rail.children).filter(card=>!card.hasAttribute('data-scroll-clone'));
  if(originals.length<2) return;
  const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(motionPreference.matches) return;

  const clones=originals.map(card=>{
    const clone=card.cloneNode(true);
    clone.setAttribute('data-scroll-clone','');
    clone.setAttribute('aria-hidden','true');
    clone.setAttribute('inert','');
    rail.appendChild(clone);
    return clone;
  });

  let paused=false;
  let frame=0;
  let previousTime=0;
  let cycleWidth=0;
  const speed=28;

  const measure=()=>{
    if(!originals[0] || !clones[0]) return;
    const first=originals[0].getBoundingClientRect();
    const copy=clones[0].getBoundingClientRect();
    cycleWidth=copy.left-first.left;
  };
  const pause=()=>{paused=true;};
  const resume=()=>{paused=false;previousTime=0;};
  const tick=(time)=>{
    if(!previousTime) previousTime=time;
    const delta=Math.min((time-previousTime)/1000,0.05);
    previousTime=time;
    if(!paused && !document.hidden && cycleWidth>0){
      rail.scrollLeft+=speed*delta;
      if(rail.scrollLeft>=cycleWidth){
        rail.scrollLeft-=cycleWidth;
      }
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
  rail.addEventListener('touchcancel',resume,{passive:true});
  document.addEventListener('visibilitychange',()=>{previousTime=0;});
  window.addEventListener('resize',measure,{passive:true});
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(measure);
    observer.observe(rail);
    originals.forEach(card=>observer.observe(card));
  }
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  originals.forEach(card=>{
    const img=card.querySelector('img');
    if(img && !img.complete) img.addEventListener('load',measure,{once:true});
  });
  measure();
  requestAnimationFrame(measure);
  frame=requestAnimationFrame(tick);
  window.addEventListener('pagehide',()=>cancelAnimationFrame(frame),{once:true});
})();