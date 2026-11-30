document.addEventListener('DOMContentLoaded', () => {
  const slides = [...document.querySelectorAll('.hero-slide')];
  const dots = [...document.querySelectorAll('.slide-dot')];

  if (!slides.length) return;

  let current = 0;

  const show = (index) => {
    current = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === current);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
  };

  slides.forEach(slide => slide.classList.remove('active'));
  dots.forEach(dot => dot.classList.remove('active'));

  requestAnimationFrame(() => show(0));

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => show(index));
  });

  // Keep cycling forever, including from the final slide back to the first.
  setInterval(() => show(current + 1), 2200);
});