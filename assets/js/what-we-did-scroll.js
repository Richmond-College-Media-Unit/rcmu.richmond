(function(){
  function initWhatWeDidRail(){
    const rail=document.querySelector('[data-work-scroller]');
    if(!rail || rail.dataset.scrollReady==='true') return;

    const originals=Array.from(rail.children).filter(card=>!card.hasAttribute('data-scroll-clone'));
    if(originals.length<2) return;

    rail.dataset.scrollReady='true';
    const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
    if(motionPreference.matches) return;

    const clones=originals.map(card=>{
      const clone=card.cloneNode(true);
      clone.dataset.scrollClone='';
      clone.setAttribute('aria-hidden','true');
      clone.setAttribute('inert','');
      rail.appendChild(clone);
      return clone;
    });

    let paused=false;
    let previousTime=0;
    let cycleWidth=0;
    let frameId=0;
    const speed=48;

    function measure(){
      if(!originals[0] || !clones[0]) return;
      const first=originals[0].getBoundingClientRect();
      const firstClone=clones[0].getBoundingClientRect();
      cycleWidth=firstClone.left-first.left;
      if(!Number.isFinite(cycleWidth) || cycleWidth<=0){
        cycleWidth=rail.scrollWidth/2;
      }
    }

    function pause(){paused=true;}
    function resume(){paused=false;previousTime=0;}

    function animate(now){
      if(!previousTime) previousTime=now;
      const elapsed=Math.min((now-previousTime)/1000,0.05);
      previousTime=now;

      if(!paused && !document.hidden && cycleWidth>0 && rail.scrollWidth>rail.clientWidth){
        rail.scrollLeft+=speed*elapsed;
        if(rail.scrollLeft>=cycleWidth) rail.scrollLeft-=cycleWidth;
      }
      frameId=requestAnimationFrame(animate);
    }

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
    if(document.fonts && document.fonts.ready){
      document.fonts.ready.then(measure);
    }
    originals.forEach(card=>{
      const image=card.querySelector('img');
      if(image && !image.complete) image.addEventListener('load',measure,{once:true});
    });

    measure();
    requestAnimationFrame(measure);
    frameId=requestAnimationFrame(animate);
    window.addEventListener('pagehide',()=>cancelAnimationFrame(frameId),{once:true});
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',initWhatWeDidRail,{once:true});
  }else{
    initWhatWeDidRail();
  }
})();