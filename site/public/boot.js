/* Läuft vor dem ersten Zeichnen (extern wegen CSP). Setzt .js und merkt sich das Intro pro Sitzung. */
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  try {
    if (sessionStorage.getItem('gc-intro')) d.classList.add('intro-seen');
    else sessionStorage.setItem('gc-intro', '1');
  } catch (e) {}
  // Sicherheitsnetz: Wenn das Animationsskript nicht lädt, alles sichtbar machen.
  setTimeout(function () { if (!window.__gcReady) d.classList.add('no-motion'); }, 3500);
})();
