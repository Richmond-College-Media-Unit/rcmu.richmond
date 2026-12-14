/* Competition page effects: motion, particles and next-card reveal. */
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const runMotion = () => {
    const hero = document.querySelector('.competition-hero');
    if (!hero || hero.dataset.motionPlayed === 'true') return;
    hero.dataset.motionPlayed = 'true';

    const eyebrow = hero.querySelector('.competition-eyebrow');
    const title = hero.querySelector('.competition-title');
    const copy = hero.querySelector('.competition-intro');
    const bottom = hero.querySelector('.competition-hero-bottom');
    const mark = hero.querySelector('.competition-hero-mark');
    const targets = [eyebrow, title, copy, bottom, mark].filter(Boolean);
    const nextCard = document.querySelector('.competition-next-card');

    if (reducedMotion.matches || !window.gsap) {
      targets.forEach((item) => {
        item.style.opacity = '1';
        item.style.visibility = 'visible';
        item.style.transform = 'none';
        item.style.filter = 'none';
      });
      if (nextCard) nextCard.classList.add('is-visible');
      return;
    }

    const gsap = window.gsap;
    if (gsap.registerPlugin && window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    gsap.set(targets, { willChange: 'transform,opacity' });
    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (eyebrow) timeline.fromTo(eyebrow, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .65 }, 0);
    if (mark) timeline.fromTo(mark, { x: 70, yPercent: -50, rotationY: 24, scale: .78, autoAlpha: 0 }, { x: 0, yPercent: -50, rotationY: 0, scale: 1, autoAlpha: 1, duration: 1.15, ease: 'expo.out' }, .08);
    if (title) timeline.fromTo(title, { y: 58, rotationX: 16, scale: .94, filter: 'blur(10px)', autoAlpha: 0 }, { y: 0, rotationX: 0, scale: 1, filter: 'blur(0px)', autoAlpha: 1, duration: 1.05, ease: 'power4.out' }, .18);
    if (copy) timeline.fromTo(copy, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .75 }, .62);
    if (bottom) timeline.fromTo(bottom, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .65 }, .82);

    if (nextCard && window.ScrollTrigger) {
      gsap.fromTo(nextCard, { y: 54, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: nextCard, start: 'top 88%', once: true }
      });
    }
  };

  document.addEventListener('competition:ready', runMotion, { once: true });
  window.addEventListener('load', () => {
    if (document.body.classList.contains('intro-ready')) runMotion();
  }, { once: true });

  const canvas = document.querySelector('.competition-particles');
  const hero = document.querySelector('.competition-hero');
  if (canvas && hero) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let frame = 0;
    let particles = [];

    const resize = () => {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(58, Math.max(24, Math.round(width / 19)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: .5 + Math.random() * 1.5,
        vx: (Math.random() - .5) * .22,
        vy: -.12 - Math.random() * .22,
        a: .18 + Math.random() * .48
      }));
    };

    const draw = (animate = true) => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (animate) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -8) { p.y = height + 8; p.x = Math.random() * width; }
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(177,211,247,' + p.a + ')';
        ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 105) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(137,181,226,' + ((1 - distance / 105) * .105) + ')';
            ctx.lineWidth = .7;
            ctx.stroke();
          }
        }
      }
      if (animate && !document.hidden && !reducedMotion.matches) {
        frame = requestAnimationFrame(() => draw(true));
      }
    };

    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    const start = () => {
      stop();
      draw(!reducedMotion.matches && !document.hidden);
    };

    resize();
    start();
    window.addEventListener('resize', () => { resize(); start(); }, { passive: true });
    document.addEventListener('visibilitychange', start);
    reducedMotion.addEventListener?.('change', start);
  }

  const card = document.querySelector('.competition-next-card');
  if (!card) return;
  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    card.classList.add('is-visible');
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        card.classList.add('is-visible');
        observer.unobserve(card);
      }
    });
  }, { threshold: .18 });
  observer.observe(card);
})();
