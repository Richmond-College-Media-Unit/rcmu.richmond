document.addEventListener('DOMContentLoaded',()=>{
  const loadComponent=async(selector,url)=>{
    const mount=document.querySelector(selector);
    if(!mount)return;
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
    toggle?.addEventListener('click',()=>{
      const open=links.classList.toggle('open');
      toggle.setAttribute('aria-expanded',String(open));
    });
    const current=location.pathname.split('/').pop().replace('.html','')||'index';
    mount.querySelectorAll('[data-page]').forEach(link=>{
      if(link.dataset.page===current)link.classList.add('active');
    });
  });
  loadComponent('[data-include="footer"]','components/footer.html').then(mount=>{
    if(!mount)return;
    const year=mount.querySelector('[data-year]');
    if(year)year.textContent=new Date().getFullYear();
  });
});