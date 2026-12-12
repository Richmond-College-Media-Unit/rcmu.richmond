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
    const nav=mount.querySelector('.site-nav');
    const toggle=mount.querySelector('.nav-toggle');
    const links=mount.querySelector('.nav-links');
    if(!nav||!toggle||!links)return;

    const setMenu=(open)=>{
      links.classList.toggle('open',open);
      toggle.setAttribute('aria-expanded',String(open));
      toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    };

    toggle.addEventListener('click',()=>{
      setMenu(toggle.getAttribute('aria-expanded')!=='true');
    });

    links.querySelectorAll('a').forEach(link=>{
      link.addEventListener('click',()=>setMenu(false));
    });

    document.addEventListener('click',event=>{
      if(toggle.getAttribute('aria-expanded')==='true'&&!nav.contains(event.target)){
        setMenu(false);
      }
    });

    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize',()=>{
      if(window.innerWidth>980)setMenu(false);
    },{passive:true});

    const current=location.pathname.split('/').pop().replace('.html','')||'index';
    mount.querySelectorAll('[data-page]').forEach(link=>{
      if(link.dataset.page===current){
        link.classList.add('active');
        link.setAttribute('aria-current','page');
      }
    });
  });

  loadComponent('[data-include="footer"]','components/footer.html').then(mount=>{
    if(!mount)return;
    const year=mount.querySelector('[data-year]');
    if(year)year.textContent=new Date().getFullYear();
  });
});