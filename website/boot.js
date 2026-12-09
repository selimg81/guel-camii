/* Läuft vor dem ersten Zeichnen (extern wegen CSP). Setzt .js und spielt den Einstieg. */
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  if (!window.matchMedia || !matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('intro');
  // Sicherheitsnetz: Wenn das Animationsskript nicht lädt, alles sichtbar machen.
  setTimeout(function () { if (!window.__gcReady) d.classList.add('no-motion'); }, 3500);
})();
