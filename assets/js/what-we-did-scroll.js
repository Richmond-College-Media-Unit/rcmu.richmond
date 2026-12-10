(function(){
  'use strict';

  function initWhatWeDidCarousel(){
    const rail=document.querySelector('[data-work-scroller]');
    if(!rail || rail.dataset.carouselReady==='true') return;

    const originals=Array.from(rail.children).filter(card=>!card.hasAttribute('data-scroll-clone'));
    if(originals.length<2) return;
    rail.dataset.carouselReady='true';

    /* Keep five source cards; duplicate them only as the seamless loop buffer. */
    originals.forEach(card=>{
      const clone=card.cloneNode(true);
      clone.setAttribute('data-scroll-clone','true');
      /* Loop copies must remain fully interactive and keyboard accessible. */
      clone.removeAttribute('aria-hidden');
      clone.querySelectorAll('a,button,[tabindex]').forEach(el=>el.removeAttribute('tabindex'));
      rail.appendChild(clone);
    });

    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        entries.forEach(entry=>entry.target.classList.toggle('is-in-view',entry.isIntersecting && entry.intersectionRatio>=0.16));
      },{root:rail,threshold:[0,0.16,0.5,1],rootMargin:'0px 10px'});
      Array.from(rail.children).forEach(card=>observer.observe(card));
    }else{
      Array.from(rail.children).forEach(card=>card.classList.add('is-in-view'));
    }

    let paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastTime=0;
    let frame=0;
    let loopWidth=0;
    let touchResumeTimer=0;
    const speed=38;

    function measure(){
      const firstClone=rail.querySelector('[data-scroll-clone]');
      if(!firstClone) return;
      const first=originals[0];
      loopWidth=firstClone.offsetLeft-first.offsetLeft;
    }

    function pause(){paused=true;}
    function resume(){
      if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        paused=false;
        lastTime=0;
      }
    }

    function animate(now){
      if(!lastTime) lastTime=now;
      const elapsed=Math.min((now-lastTime)/1000,.032);
      lastTime=now;
      if(!paused && !document.hidden && loopWidth>0){
        rail.scrollLeft+=speed*elapsed;
        if(rail.scrollLeft>=loopWidth) rail.scrollLeft-=loopWidth;
      }
      frame=requestAnimationFrame(animate);
    }

    /* Pause over every visible card, including the second-round loop clones. */
    rail.addEventListener('pointerover',event=>{
      if(event.pointerType==='mouse' && event.target.closest('.rcmu-work-card')) pause();
    });
    rail.addEventListener('pointerout',event=>{
      if(event.pointerType==='mouse' &&
         event.target.closest('.rcmu-work-card') &&
         !event.relatedTarget?.closest('.rcmu-work-card')) resume();
    });
    rail.addEventListener('focusin',pause);
    rail.addEventListener('focusout',event=>{if(!rail.contains(event.relatedTarget)) resume();});
    rail.addEventListener('touchstart',()=>{clearTimeout(touchResumeTimer);pause();},{passive:true});
    rail.addEventListener('touchend',()=>{clearTimeout(touchResumeTimer);touchResumeTimer=setTimeout(resume,700);},{passive:true});
    rail.addEventListener('touchcancel',()=>{clearTimeout(touchResumeTimer);touchResumeTimer=setTimeout(resume,300);},{passive:true});
    rail.addEventListener('wheel',event=>{
      if(Math.abs(event.deltaY)>=Math.abs(event.deltaX) && event.deltaY!==0){
        event.preventDefault();
        window.scrollBy({top:event.deltaY,left:0,behavior:'auto'});
      }
    },{passive:false});

    document.addEventListener('visibilitychange',()=>{lastTime=0;});
    window.addEventListener('resize',measure,{passive:true});
    if(document.fonts?.ready) document.fonts.ready.then(measure);
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    if(motion.addEventListener) motion.addEventListener('change',e=>e.matches?pause():resume());
    else if(motion.addListener) motion.addListener(e=>e.matches?pause():resume());

    requestAnimationFrame(()=>{measure();frame=requestAnimationFrame(animate);});
    window.addEventListener('pagehide',()=>cancelAnimationFrame(frame),{once:true});
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initWhatWeDidCarousel,{once:true});
  else initWhatWeDidCarousel();
})();
