(function(){
  'use strict';

  function initWhatWeDidCarousel(){
    const rail=document.querySelector('[data-work-scroller]');
    if(!rail || rail.dataset.carouselReady==='true') return;

    const cards=Array.from(rail.children).filter(card=>!card.hasAttribute('data-scroll-clone'));
    if(cards.length<2) return;
    rail.dataset.carouselReady='true';

    /* Observe the real cards only. No duplicate/clone cards are created. */
    if('IntersectionObserver' in window){
      const visibilityObserver=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          entry.target.classList.toggle('is-in-view',entry.isIntersecting && entry.intersectionRatio>=0.16);
        });
      },{root:rail,threshold:[0,0.16,0.5,1],rootMargin:'0px 10px 0px 10px'});
      cards.forEach(card=>visibilityObserver.observe(card));
    }else{
      cards.forEach(card=>card.classList.add('is-in-view'));
    }

    let lastTime=0;
    let paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame=0;
    let step=0;
    const speed=38;

    function measure(){
      const first=rail.querySelector('.rcmu-work-card');
      if(!first) return;
      const styles=window.getComputedStyle(rail);
      const gap=parseFloat(styles.columnGap || styles.gap) || 0;
      step=first.getBoundingClientRect().width+gap;
    }

    /* Recycle the first real card to the end after it leaves the viewport.
       This creates a continuous loop without rendering a second copy. */
    function recyclePassedCards(){
      if(!step) measure();
      if(!step) return;
      while(rail.scrollLeft>=step){
        const first=rail.querySelector('.rcmu-work-card');
        if(!first) break;
        rail.appendChild(first);
        rail.scrollLeft-=step;
      }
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

      if(!paused && !document.hidden && rail.scrollWidth>rail.clientWidth){
        rail.scrollLeft+=speed*elapsed;
        recyclePassedCards();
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
    rail.addEventListener('scroll',recyclePassedCards,{passive:true});
    /* Vertical wheel over a card must move the document, never the card rail. */
    rail.addEventListener('wheel',event=>{
      if(Math.abs(event.deltaY)>=Math.abs(event.deltaX) && event.deltaY!==0){
        event.preventDefault();
        window.scrollBy({top:event.deltaY,left:0,behavior:'auto'});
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
