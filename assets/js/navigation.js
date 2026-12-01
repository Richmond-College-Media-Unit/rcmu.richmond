document.addEventListener('DOMContentLoaded',()=>{
  // Show the pre-release notice once per browser session.
  try{
    if(!sessionStorage.getItem('rcmu-release-notice-seen')){
      const notice=document.createElement('div');
      notice.className='release-notice';
      notice.setAttribute('role','dialog');
      notice.setAttribute('aria-modal','true');
      notice.setAttribute('aria-labelledby','release-notice-title');
      notice.innerHTML=`<div class="release-notice__panel"><div class="release-notice__mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2.8 19a1.4 1.4 0 0 0 1.2 2h16a1.4 1.4 0 0 0 1.2-2L12 3Z"/><path d="M12 9v4m0 3h.01"/></svg></div><p class="release-notice__eyebrow">Richmond College Media Unit</p><h2 class="release-notice__title" id="release-notice-title">This Website Is Not Released Yet</h2><p class="release-notice__copy">Welcome! This website is currently being prepared for its official release. Some content and features may still be updated.</p><button class="release-notice__continue" type="button">Continue to Website</button></div>`;
      document.body.appendChild(notice);
      document.body.classList.add('release-notice-open');
      requestAnimationFrame(()=>notice.classList.add('is-visible'));
      const close=()=>{notice.classList.remove('is-visible');document.body.classList.remove('release-notice-open');try{sessionStorage.setItem('rcmu-release-notice-seen','1')}catch{};setTimeout(()=>notice.remove(),300)};
      notice.querySelector('.release-notice__continue').addEventListener('click',close);
      notice.addEventListener('click',event=>{if(event.target===notice)close()});
      document.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.body.contains(notice))close()},{once:true});
    }
  }catch(error){console.warn('Release notice could not be displayed.',error)}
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