document.addEventListener('DOMContentLoaded', () => {
  const slides = [...document.querySelectorAll('.hero-slide')];
  const dots = [...document.querySelectorAll('.slide-dot')];

  if (!slides.length) return;

  let current = 0;
  let timer = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const show = (index) => {
    current = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === current);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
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
    timer = window.setInterval(() => show(current + 1), 2200);
  };

  show(0);
  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => show(index));
  });

  document.addEventListener('visibilitychange', start);
  reducedMotion.addEventListener?.('change', start);
  start();
});
