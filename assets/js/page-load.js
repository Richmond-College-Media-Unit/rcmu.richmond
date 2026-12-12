/* RCMU page-load enhancement.
   The inline head bootstrap provides the 8-second fallback even if this
   external file cannot be downloaded. */
(() => {
  const reveal = () => {
    if (typeof window.__rcmuPageReady === 'function') {
      window.__rcmuPageReady();
    }
  };

  if (document.readyState === 'complete') {
    reveal();
  } else {
    window.addEventListener('load', reveal, { once: true });
  }

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) reveal();
  });
})();
