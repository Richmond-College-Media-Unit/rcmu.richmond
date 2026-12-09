(function(){
  'use strict';

  function initWhatWeDidCarousel(){
    const rail=document.querySelector('[data-work-scroller]');
    if(!rail || rail.dataset.carouselReady==='true') return;

    const originalCards=Array.from(rail.children).filter(card=>!card.hasAttribute('data-scroll-clone'));
    if(originalCards.length<2) return;
    rail.dataset.carouselReady='true';

    const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
    if(reducedMotion.matches) return;

    let clones=[];
    let loopDistance=0;
    let lastTime=0;
    let paused=false;
    let animationFrame=0;
    const pixelsPerSecond=32;

    function removeClones(){
      clones.forEach(card=>card.remove());
      clones=[];
      loopDistance=0;
    }

    function measureAndBuild(){
      removeClones();
      originalCards.forEach(card=>{
        const clone=card.cloneNode(true);
        clone.dataset.scrollClone='';
        clone.setAttribute('aria-hidden','true');
        clone.setAttribute('inert','');
        clone.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach(node=>{
          node.setAttribute('tabindex','-1');
        });
        rail.appendChild(clone);
        clones.push(clone);
      });
      requestAnimationFrame(()=>{
        if(!originalCards[0] || !clones[0]) return;
        loopDistance=clones[0].offsetLeft-originalCards[0].offsetLeft;
        if(!Number.isFinite(loopDistance) || loopDistance<=0){
          loopDistance=originalCards.reduce((total,card)=>total+card.getBoundingClientRect().width,0)
            +((originalCards.length-1)*parseFloat(getComputedStyle(rail).columnGap||'0'));
        }
      });
    }

    function pause(){paused=true;}
    function resume(){paused=false;lastTime=0;}

    function animate(now){
      if(!lastTime) lastTime=now;
      const elapsed=Math.min((now-lastTime)/1000,.05);
      lastTime=now;

      if(!paused && !document.hidden && loopDistance>0 && rail.scrollWidth>rail.clientWidth){
        rail.scrollLeft+=pixelsPerSecond*elapsed;
        if(rail.scrollLeft>=loopDistance){
          rail.scrollLeft-=loopDistance;
        }
      }
      animationFrame=requestAnimationFrame(animate);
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
    rail.addEventListener('wheel',event=>{
      if(Math.abs(event.deltaY)>Math.abs(event.deltaX) && !event.shiftKey){
        rail.scrollLeft+=event.deltaY;
        event.preventDefault();
      }
    },{passive:false});
    document.addEventListener('visibilitychange',()=>{lastTime=0;});
    window.addEventListener('resize',measureAndBuild,{passive:true});

    if('ResizeObserver' in window){
      const observer=new ResizeObserver(()=>measureAndBuild());
      observer.observe(rail);
    }
    if(document.fonts && document.fonts.ready){
      document.fonts.ready.then(measureAndBuild);
    }
    measureAndBuild();
    animationFrame=requestAnimationFrame(animate);
    window.addEventListener('pagehide',()=>cancelAnimationFrame(animationFrame),{once:true});
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',initWhatWeDidCarousel,{once:true});
  }else{
    initWhatWeDidCarousel();
  }
})();