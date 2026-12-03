document.addEventListener('DOMContentLoaded',()=>{
  const loadComponent=async(selector,url)=>{
    const mount=document.querySelector(selector);
    if(!mount)return null;
    try{
      const response=await fetch(url);
      if(!response.ok)throw new Error(url+' could not load');
      mount.innerHTML=await response.text();
      return mount;
    }catch(error){console.error(error);return null;}
  };

  loadComponent('[data-include="navbar"]','components/navbar.html').then(mount=>{
    if(!mount)return;
    const toggle=mount.querySelector('.nav-toggle');
    const links=mount.querySelector('.nav-links');
    if(!toggle||!links)return;

    const closeMenu=()=>{
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded','false');
      toggle.setAttribute('aria-label','Open navigation');
    };
    const openMenu=()=>{
      links.classList.add('open');
      toggle.setAttribute('aria-expanded','true');
      toggle.setAttribute('aria-label','Close navigation');
    };

    toggle.addEventListener('click',()=>{
      toggle.getAttribute('aria-expanded')==='true'?closeMenu():openMenu();
    });
    links.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
    document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
    document.addEventListener('click',event=>{
      if(!mount.contains(event.target))closeMenu();
    });
    window.addEventListener('resize',()=>{
      if(window.matchMedia('(min-width: 981px)').matches)closeMenu();
    });

    const current=location.pathname.split('/').pop().replace('.html','')||'index';
    mount.querySelectorAll('[data-page]').forEach(link=>{
      if(link.dataset.page===current){
        link.classList.add('active');
        link.setAttribute('aria-current','page');
      }
    });
  });

  loadComponent('[data-include="footer"]','components/footer.html');
});