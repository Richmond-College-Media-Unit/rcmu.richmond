(() => {
  const canvas = document.getElementById('rcmu-premium-snow');
  const hero = canvas && canvas.closest('.hero');
  if (!canvas || !hero) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  let w=0,h=0,dpr=1,flakes=[],raf=0,running=false,last=0,wind=0,windTarget=0,gust=0;
  const rand=(a,b)=>Math.random()*(b-a)+a;
  const makeFlake=(layer,initial=false)=> {
    const scale=[.45,.78,1.25][layer];
    return {x:rand(0,w),y:initial?rand(0,h):rand(-30,-4),r:rand(1.0,2.2)*scale,
      vy:rand(.32,.9)*scale,vx:rand(-.16,.16),phase:rand(0,Math.PI*2),
      sway:rand(.12,.42)*scale,alpha:rand(.22,.72)*(layer===0?.72:1),
      rot:rand(0,Math.PI*2),spin:rand(-.008,.008),layer,crystal:layer===2&&Math.random()>.87};
  };
  function resize(){
    const box=hero.getBoundingClientRect();w=box.width;h=box.height;dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
    const mobile=w<700,counts=mobile?[42,30,10]:[95,65,22];
    flakes=counts.flatMap((n,layer)=>Array.from({length:n},()=>makeFlake(layer,true)));
  }
  function drawFlake(f){
    ctx.save();ctx.globalAlpha=f.alpha;
    if(f.layer===0){ctx.fillStyle='rgba(224,240,255,.9)';}
    else ctx.fillStyle='#fff';
    if(f.layer===2)ctx.shadowBlur=9,ctx.shadowColor='rgba(225,242,255,.8)';
    ctx.translate(f.x,f.y);ctx.rotate(f.rot);
    if(f.crystal){
      ctx.strokeStyle='rgba(255,255,255,.92)';ctx.lineWidth=.8;
      for(let k=0;k<6;k++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-f.r*2.1);ctx.moveTo(0,-f.r*1.2);ctx.lineTo(-f.r*.55,-f.r*1.65);ctx.moveTo(0,-f.r*1.2);ctx.lineTo(f.r*.55,-f.r*1.65);ctx.stroke();}
    } else {ctx.beginPath();ctx.arc(0,0,f.r,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }
  function tick(now){
    if(!running)return;
    const dt=Math.min((now-last)/16.67||1,2);last=now;
    if(Math.random()<.006)windTarget=rand(-.48,.48);
    if(Math.random()<.002)gust=rand(-.75,.75);
    wind+=(windTarget-wind)*.004;gust*=.985;
    ctx.clearRect(0,0,w,h);
    for(const f of flakes){
      f.phase+=.012*dt;f.y+=f.vy*dt;f.x+=(f.vx+wind+gust+Math.sin(f.phase)*f.sway)*dt;f.rot+=f.spin*dt;
      if(f.y>h+12){Object.assign(f,makeFlake(f.layer));}
      if(f.x<-12)f.x=w+12;if(f.x>w+12)f.x=-12;
      drawFlake(f);
    }
    raf=requestAnimationFrame(tick);
  }
  function start(){if(!running&&!document.hidden&&!reduced.matches){running=true;last=performance.now();raf=requestAnimationFrame(tick);}}
  function stop(){running=false;cancelAnimationFrame(raf);}
  resize();start();
  addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  reduced.addEventListener?.('change',e=>e.matches?stop():start());
})();
