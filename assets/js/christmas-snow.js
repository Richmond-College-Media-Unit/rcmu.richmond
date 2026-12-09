(() => {
  const canvas = document.getElementById('rcmu-christmas-snow');
  const hero = canvas && canvas.closest('.hero');
  if (!canvas || !hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  let width = 0, height = 0, flakes = [], frame = 0, running = false;
  const rand = (min, max) => Math.random() * (max - min) + min;
  const makeFlake = (initial = false) => ({x:rand(0,width),y:initial?rand(0,height):rand(-35,-5),radius:rand(.7,3.4),speed:rand(.45,1.9),drift:rand(-.34,.34),phase:rand(0,Math.PI*2),sway:rand(.25,1.1),alpha:rand(.28,.9),glow:Math.random()>.78});
  function resize(){const rect=hero.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);width=rect.width;height=rect.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.width=width+'px';canvas.style.height=height+'px';ctx.setTransform(dpr,0,0,dpr,0,0);const count=Math.max(75,Math.min(175,Math.round(width/8)));flakes=Array.from({length:count},()=>makeFlake(true));}
  function draw(){if(!running)return;ctx.clearRect(0,0,width,height);for(const f of flakes){f.phase+=.009*f.sway;f.y+=f.speed;f.x+=f.drift+Math.sin(f.phase)*.38;if(f.y>height+8)Object.assign(f,makeFlake());if(f.x< -8)f.x=width+8;if(f.x>width+8)f.x=-8;ctx.beginPath();ctx.arc(f.x,f.y,f.radius,0,Math.PI*2);ctx.fillStyle='rgba(245,250,255,'+f.alpha+')';if(f.glow&&f.radius>2){ctx.shadowBlur=11;ctx.shadowColor='rgba(194,224,255,.9)';}else ctx.shadowBlur=0;ctx.fill();}ctx.shadowBlur=0;frame=requestAnimationFrame(draw);}
  function start(){if(!running&&!document.hidden){running=true;frame=requestAnimationFrame(draw);}}
  function stop(){running=false;cancelAnimationFrame(frame);}
  resize();start();window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
})();