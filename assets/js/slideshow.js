document.addEventListener('DOMContentLoaded', () => {
  const slides = [...document.querySelectorAll('.hero-slide')];
  const dots = [...document.querySelectorAll('.slide-dot')];
  if (!slides.length) return;

  let current = Math.max(0, slides.findIndex((slide) => slide.classList.contains('active')));
  let timer = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const loadSlide = (index) => {
    const slide = slides[(index + slides.length) % slides.length];
    if (!slide || slide.dataset.loaded === 'true') return;
    const source = slide.dataset.backgroundImage;
    if (!source) return;
    slide.style.backgroundImage = `url("${source}")`;
    slide.dataset.loaded = 'true';
  };

  const show = (index) => {
    current = (index + slides.length) % slides.length;
    loadSlide(current);
    slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === current));
    if (!reducedMotion.matches) loadSlide(current + 1);
  };

  const stop = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  const start = () => {
    stop();
    if (slides.length < 2 || document.hidden || reducedMotion.matches) return;
    loadSlide(current + 1);
    timer = window.setInterval(() => show(current + 1), 2200);
  };

  show(current);
  dots.forEach((dot, index) => dot.addEventListener('click', () => {
    show(index);
    start();
  }));

  document.addEventListener('visibilitychange', start);
  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', start);
  } else if (typeof reducedMotion.addListener === 'function') {
    reducedMotion.addListener(start);
  }
  start();
});