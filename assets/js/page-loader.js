(() => {
  const loader = document.getElementById('rcmu-page-loader');
  if (!loader) return;

  const waitForWindowLoad = () => new Promise(resolve => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve, { once: true });
  });

  const waitForHeroImages = async () => {
    const slides = [...document.querySelectorAll('.hero-slide')];
    const urls = slides.map(slide => {
      const match = getComputedStyle(slide).backgroundImage.match(/url\(["']?(.*?)["']?\)/);
      return match && match[1];
    }).filter(Boolean);

    await Promise.all(urls.map(url => new Promise(resolve => {
      const image = new Image();
      image.onload = async () => {
        try { if (image.decode) await image.decode(); } catch (_) {}
        resolve();
      };
      image.onerror = resolve;
      image.src = url;
      if (image.complete) resolve();
    })));
  };

  const finish = async () => {
    await waitForWindowLoad();
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_) {}
    }
    await waitForHeroImages();
    requestAnimationFrame(() => {
      loader.classList.add('is-hidden');
      window.setTimeout(() => loader.remove(), 650);
    });
  };

  finish();
})();