/* Show the Ninnada '26 announcement on every RCMU homepage visit. */
(() => {
  "use strict";
  const init = () => {
    const modal = document.getElementById("ninnada26Popup");
    if (!modal || modal.dataset.initialized === "true") return;
    modal.dataset.initialized = "true";
    let previousFocus = null;
    const close = () => {
      modal.hidden = true;
      document.body.classList.remove("ninnada26-open");
      if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
    };
    const open = () => {
      previousFocus = document.activeElement;
      modal.hidden = false;
      document.body.classList.add("ninnada26-open");
      modal.querySelector(".ninnada26-close")?.focus();
    };
    modal.querySelectorAll("[data-ninnada-close]").forEach(button => button.addEventListener("click", close));
    document.addEventListener("keydown", event => {
      if (!modal.hidden && event.key === "Escape") close();
    });
    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      window.setTimeout(open, 250);
    };
    if (document.documentElement.classList.contains("mct-page-ready")) show();
    else {
      window.addEventListener("load", show, { once: true });
      window.setTimeout(show, 2200);
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
