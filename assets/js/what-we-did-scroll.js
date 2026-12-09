(function(){
  'use strict';

  function initWhatWeDidCarousel(){
    const rail=document.querySelector('[data-work-scroller]');
    if(!rail || rail.dataset.carouselReady==='true') return;

    const originals=Array.from(rail.children).filter(card=>!card.hasAttribute('data-scroll-clone'));
    if(originals.length<2) return;
    rail.dataset.carouselReady='true';

    const clones=originals.map(card=>{
      const clone=card.cloneNode(true);
      clone.dataset.scrollClone='';
      clone.setAttribute('aria-hidden','true');
      clone.setAttribute('inert','');
      clone.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach(node=>node.setAttribute('tabindex','-1'));
      rail.appendChild(clone);
      return clone;
    });

    if('IntersectionObserver' in window){
      const visibilityObserver=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          entry.target.classList.toggle('is-in-view',entry.isIntersecting && entry.intersectionRatio>=0.16);
        });
      },{root:rail,threshold:[0,0.16,0.5,1],rootMargin:'0px 10px 0px 10px'});
      [...originals,...clones].forEach(card=>visibilityObserver.observe(card));
    }else{
      [...originals,...clones].forEach(card=>card.classList.add('is-in-view'));
    }

    let loopDistance=0;
    let lastTime=0;
    let paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame=0;
    const speed=38;

    function measure(){
      if(!clones[0] || !originals[0]) return;
      loopDistance=clones[0].getBoundingClientRect().left-originals[0].getBoundingClientRect().left+rail.scrollLeft;
      if(!Number.isFinite(loopDistance) || loopDistance<=0) loopDistance=rail.scrollWidth/2;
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

      if(!paused && !document.hidden && loopDistance>0 && rail.scrollWidth>rail.clientWidth){
        rail.scrollLeft+=speed*elapsed;
        if(rail.scrollLeft>=loopDistance) rail.scrollLeft-=loopDistance;
      }
      frame=requestAnimationFrame(animate);
    }

    rail.addEventListener('pointerover',event=>{
      if(event.pointerType==='mouse' && event.target.closest('.rcmu-work-card')) pause();
    });
    rail.addEventListener('pointerout',event=>{
      if(event.pointerType==='mouse' && event.target.closest('.rcmu-work-card') && !event.relatedTarget?.closest('.rcmu-work-card')) resume();
    });

    rail.addEventListener('focusin',pause);
    rail.addEventListener('focusout',event=>{
      if(!rail.contains(event.relatedTarget)) resume();
    });
    rail.addEventListener('touchstart',pause,{passive:true});
    rail.addEventListener('touchend',resume,{passive:true});
    rail.addEventListener('touchcancel',resume,{passive:true});
    rail.addEventListener('wheel',event=>{
      if(Math.abs(event.deltaY)>Math.abs(event.deltaX) && !event.shiftKey){
        rail.scrollLeft+=event.deltaY;
        event.preventDefault();
      }
    },{passive:false});
    document.addEventListener('visibilitychange',()=>{lastTime=0;});
    window.addEventListener('resize',measure,{passive:true});
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
    if(motionPreference.addEventListener){
      motionPreference.addEventListener('change',event=>event.matches?pause():resume());
    }else if(motionPreference.addListener){
      motionPreference.addListener(event=>event.matches?pause():resume());
    }

    requestAnimationFrame(()=>{
      measure();
      frame=requestAnimationFrame(animate);
    });
    window.addEventListener('pagehide',()=>cancelAnimationFrame(frame),{once:true});
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',initWhatWeDidCarousel,{once:true});
  }else{
    initWhatWeDidCarousel();
  }
})();