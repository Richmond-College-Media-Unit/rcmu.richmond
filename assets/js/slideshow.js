document.addEventListener('DOMContentLoaded', () => {
  const slides = [...document.querySelectorAll('.hero-slide')];
  const dots = [...document.querySelectorAll('.slide-dot')];
  if (!slides.length) return;

  let current = 0;
  let timer = 0;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const show = index => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      dot.setAttribute('aria-pressed', String(i === current));
    });
  };

  const stop = () => {
    window.clearInterval(timer);
    timer = 0;
  };

  const start = () => {
    stop();
    if (slides.length > 1 && !document.hidden && !motion.matches) {
      timer = window.setInterval(() => show(current + 1), 2200);
    }
  };

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      show(index);
      start();
    });
  });

  show(0);
  start();
  document.addEventListener('visibilitychange', start);
  if (motion.addEventListener) motion.addEventListener('change', start);
  else if (motion.addListener) motion.addListener(start);
});
