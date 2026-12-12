(function(){
  'use strict';

  function initWhatWeDidCarousel(){
    const rail=document.querySelector('[data-work-scroller]');
    if(!rail || rail.dataset.carouselReady==='true') return;

    const originals=Array.from(rail.children).filter(card=>!card.hasAttribute('data-scroll-clone'));
    if(originals.length<2) return;
    rail.dataset.carouselReady='true';

    originals.forEach(card=>{
      const clone=card.cloneNode(true);
      clone.setAttribute('data-scroll-clone','true');
      clone.setAttribute('aria-hidden','true');
      clone.inert=true;
      clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
      clone.querySelectorAll('a,button,input,select,textarea,[tabindex],[contenteditable="true"]').forEach(el=>el.setAttribute('tabindex','-1'));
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

    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused=motion.matches;
    let lastTime=0;
    let frame=0;
    let loopWidth=0;
    let touchResumeTimer=0;
    const speed=38;

    function measure(){
      const firstClone=rail.querySelector('[data-scroll-clone]');
      if(!firstClone) return;
      loopWidth=firstClone.offsetLeft-originals[0].offsetLeft;
    }

    function stopFrame(){
      if(frame) cancelAnimationFrame(frame);
      frame=0;
      lastTime=0;
    }

    function schedule(){
      if(!frame && !paused && !document.hidden) frame=requestAnimationFrame(animate);
    }

    function animate(now){
      frame=0;
      if(paused || document.hidden) return;
      if(!lastTime) lastTime=now;
      const elapsed=Math.min((now-lastTime)/1000,.032);
      lastTime=now;
      if(loopWidth>0){
        rail.scrollLeft+=speed*elapsed;
        if(rail.scrollLeft>=loopWidth) rail.scrollLeft-=loopWidth;
      }
      schedule();
    }

    function pause(){
      paused=true;
      stopFrame();
    }

    function resume(){
      if(!motion.matches){
        paused=false;
        lastTime=0;
        schedule();
      }
    }

    rail.addEventListener('pointerover',event=>{
      if(event.pointerType==='mouse' && event.target.closest('.rcmu-work-card')) pause();
    });
    rail.addEventListener('pointerout',event=>{
      if(event.pointerType==='mouse' && event.target.closest('.rcmu-work-card') &&
         !event.relatedTarget?.closest('.rcmu-work-card')) resume();
    });
    rail.addEventListener('focusin',pause);
    rail.addEventListener('focusout',event=>{if(!rail.contains(event.relatedTarget)) resume();});
    rail.addEventListener('touchstart',()=>{clearTimeout(touchResumeTimer);pause();},{passive:true});
    rail.addEventListener('touchend',()=>{clearTimeout(touchResumeTimer);touchResumeTimer=setTimeout(resume,700);},{passive:true});
    rail.addEventListener('touchcancel',()=>{clearTimeout(touchResumeTimer);touchResumeTimer=setTimeout(resume,300);},{passive:true});

    document.addEventListener('visibilitychange',()=>{
      if(document.hidden) stopFrame();
      else schedule();
    });
    window.addEventListener('resize',measure,{passive:true});
    if(document.fonts?.ready) document.fonts.ready.then(measure);
    if(motion.addEventListener) motion.addEventListener('change',event=>event.matches?pause():resume());
    else if(motion.addListener) motion.addListener(event=>event.matches?pause():resume());

    requestAnimationFrame(()=>{measure();schedule();});
    window.addEventListener('pagehide',()=>{
      stopFrame();
      clearTimeout(touchResumeTimer);
    },{once:true});
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initWhatWeDidCarousel,{once:true});
  else initWhatWeDidCarousel();
})();
