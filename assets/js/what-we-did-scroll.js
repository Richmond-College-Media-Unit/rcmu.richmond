(function(){
  'use strict';

  function initScrollStory(){
    const section=document.querySelector('.rcmu-work');
    const inner=section&&section.querySelector('.rcmu-work-inner');
    const track=inner&&inner.querySelector('[data-work-scroller]');
    if(!section||!inner||!track||section.dataset.scrollStoryReady==='true') return;
    section.dataset.scrollStoryReady='true';

    const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const stickyTop=()=>window.innerWidth<=640?76:104;
    let distance=0;
    let ticking=false;

    function resetForReducedMotion(){
      section.style.height='';
      section.style.minHeight='';
      inner.style.position='relative';
      inner.style.top='auto';
      track.style.transform='none';
      track.style.width='100%';
      track.style.overflowX='auto';
      track.style.display='flex';
    }

    function measure(){
      if(reduceMotion.matches){resetForReducedMotion();return;}
      inner.style.position='sticky';
      inner.style.top=stickyTop()+'px';
      track.style.width='max-content';
      track.style.transform='translate3d(0,0,0)';
      distance=Math.max(0,track.scrollWidth-inner.clientWidth);
      const contentHeight=inner.offsetHeight;
      section.style.height=(contentHeight+distance+stickyTop())+'px';
      section.style.minHeight='0';
      track.style.overflow='visible';
      update();
    }

    function update(){
      ticking=false;
      if(reduceMotion.matches||distance<=0){track.style.transform='none';return;}
      const start=section.getBoundingClientRect().top+window.scrollY-stickyTop();
      const progress=Math.max(0,Math.min(1,(window.scrollY-start)/distance));
      track.style.transform='translate3d('+(-distance*progress)+'px,0,0)';
    }

    function onScroll(){
      if(!ticking){ticking=true;requestAnimationFrame(update);}
    }

    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',measure,{passive:true});
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(measure);
    if(reduceMotion.addEventListener) reduceMotion.addEventListener('change',measure);
    else if(reduceMotion.addListener) reduceMotion.addListener(measure);
    window.addEventListener('load',measure,{once:true});
    measure();
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initScrollStory,{once:true});
  else initScrollStory();
})();