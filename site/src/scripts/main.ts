import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initVakit } from './vakit';

declare global { interface Window { __gcReady?: boolean } }
window.__gcReady = true;
gsap.registerPlugin(ScrollTrigger);

const R = document.documentElement;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lang = R.lang === 'tr' ? 'tr' : 'de';

/** Klasse neu setzen, damit eine CSS-Animation (wieder) abspielt */
function play(el: Element | null) {
  if (!el) return;
  el.classList.remove('play');
  void (el as HTMLElement).offsetWidth;
  el.classList.add('play');
}

/* ── Kopf: Logo erscheint, wenn die große Wortmarke weg ist; Chip mit dem nächsten Gebet ── */
function initHeader() {
  const hd = $('#hd');
  if (!hd) return;
  const heroWord = $('#heroWord');
  if (heroWord) {
    new IntersectionObserver((es) => es.forEach((e) => hd.classList.toggle('top', e.isIntersecting)), {
      rootMargin: `-${hd.offsetHeight}px 0px 0px 0px`,
    }).observe(heroWord);
  } else hd.classList.remove('top');

  const board = $('#zeiten');
  if (board) {
    new IntersectionObserver((es) => es.forEach((e) => hd.classList.toggle('show-chip', !e.isIntersecting && e.boundingClientRect.top < 0)), {
      rootMargin: '-80px 0px 0px 0px',
    }).observe(board);
  }
  const onScroll = () => hd.classList.toggle('sc', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // aktiver Menüpunkt
  const links = $$<HTMLAnchorElement>('.nav a, .sheet nav a');
  const ids = ['zeiten', 'cuma', 'angebote', 'termine', 'neubau', 'spenden', 'ueber', 'warum', 'besuch', 'kontakt'];
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => (a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }), { rootMargin: '-22% 0px -73% 0px' });
  ids.forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  // Menü-Blatt (Popover): Burger wird zum X, Seite steht still, Link schließt
  const sheet = $<HTMLElement>('#sheet');
  if (sheet) {
    sheet.addEventListener('toggle', (e) => {
      const open = (e as ToggleEvent).newState === 'open';
      hd.classList.toggle('open', open);
      $('.mbtn', hd)?.setAttribute('aria-expanded', String(open));
      R.style.overflow = open ? 'hidden' : '';
      if (open) $<HTMLElement>('a', sheet)?.focus({ preventScroll: true });
    });
    $$('[data-close]', sheet).forEach((a) => a.addEventListener('click', () => sheet.hidePopover?.()));
  }
}

/* ── Sprache merken ── */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
function initLang() {
  $$<HTMLAnchorElement>('[data-lang]').forEach((a) =>
    a.addEventListener('click', () => {
      try { localStorage.setItem('gc-lang', a.dataset.lang!); } catch {}
      if (location.hash && (a.pathname === BASE + '/' || a.pathname === BASE + '/tr/')) a.hash = location.hash;
    }),
  );
  let stored: string | null = null;
  try { stored = localStorage.getItem('gc-lang'); } catch {}
  const fromSite = document.referrer && new URL(document.referrer).origin === location.origin;
  if (stored === 'tr' && lang === 'de' && location.pathname === BASE + '/' && !location.hash && !fromSite) location.replace(BASE + '/tr/');
}

/* ── Spenden ── */
function initDonate() {
  const root = $<HTMLFormElement>('[data-donate]');
  if (!root) return;
  const pay = $<HTMLElement>('[data-pay]', root)!;
  const num = $('.num', pay)!;
  const own = $<HTMLInputElement>('input[name="eigen"]', root)!;
  const ownWrap = own.closest('.amt-own')!;
  const status = $('[data-status]', root)!;
  const refOut = $('[data-ref-out]');
  const base = root.dataset.paypal;
  const fmt = (n: number) => new Intl.NumberFormat(lang === 'tr' ? 'tr-TR' : 'de-DE', { maximumFractionDigits: 2 }).format(n);

  const amount = () => {
    if (own.value.trim()) {
      const v = parseFloat(own.value.replace(/\s/g, '').replace(',', '.'));
      return v > 0 ? Math.round(v * 100) / 100 : 0;
    }
    return Number($<HTMLInputElement>('input[name="betrag"]:checked', root)?.value ?? 0);
  };
  let shown = num.textContent;
  const sync = () => {
    const n = amount();
    const txt = n > 0 ? fmt(n) : '–';
    if (txt !== shown) {
      num.textContent = txt;
      shown = txt;
      num.classList.remove('roll'); void num.offsetWidth; num.classList.add('roll');
    }
    if (base && pay instanceof HTMLAnchorElement) pay.href = n > 0 ? `${base}/${n}EUR` : base;
    const z = $<HTMLInputElement>('input[name="zweck"]:checked', root);
    if (refOut && z) refOut.textContent = z.dataset.ref ?? '';
    ownWrap.classList.toggle('on', !!own.value.trim());
    status.textContent = '';
  };
  root.addEventListener('change', sync);
  root.addEventListener('submit', (e) => e.preventDefault());
  own.addEventListener('input', () => {
    if (own.value) $$<HTMLInputElement>('input[name="betrag"]', root).forEach((r) => (r.checked = false));
    sync();
  });
  $$<HTMLInputElement>('input[name="betrag"]', root).forEach((r) => r.addEventListener('change', () => { own.value = ''; sync(); }));
  pay.addEventListener('click', (e) => {
    if (!(amount() > 0)) { e.preventDefault(); status.textContent = root.dataset.choose ?? ''; own.focus(); return; }
    if (!(pay instanceof HTMLAnchorElement)) status.textContent = root.dataset.pending ?? '';
  });

  // „Für den Neubau spenden“ wählt den Zweck vor
  $$<HTMLAnchorElement>('[data-purpose]').forEach((a) => a.addEventListener('click', () => {
    const r = $<HTMLInputElement>(`input[name="zweck"][value="${a.dataset.purpose}"]`, root);
    if (r) { r.checked = true; sync(); }
  }));

  const btn = $<HTMLButtonElement>('[data-copy-btn]');
  const iban = $('[data-iban]');
  if (btn && iban && navigator.clipboard) {
    btn.hidden = false;
    const live = $('[data-copy-live]');
    let t = 0;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText((iban.textContent ?? '').replace(/\s/g, ''));
        btn.textContent = root.dataset.copied ?? '';
        btn.setAttribute('data-done', '');
        if (live) live.textContent = root.dataset.copied ?? '';
        clearTimeout(t);
        t = window.setTimeout(() => { btn.textContent = root.dataset.copy ?? ''; btn.removeAttribute('data-done'); }, 2200);
      } catch {}
    });
  }
  sync();
}

/* ── Freitag: Datum des nächsten Freitags, freitags „Hayırlı cumalar“ ── */
function initFriday() {
  const el = $('[data-friday]');
  if (!el) return;
  const L = JSON.parse(el.dataset.labels ?? '{}');
  const loc = lang === 'tr' ? 'tr-TR' : 'de-DE';
  const now = new Date();
  const add = (5 - now.getDay() + 7) % 7;
  const f = new Date(now);
  f.setDate(f.getDate() + add);
  const dm = new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long' }).format(f);
  const full = new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long' }).format(f);
  $('[data-fri-lab]', el)!.textContent = add === 0 ? L.today : add === 1 ? L.tomorrow : L.thisWeek;
  $('[data-fri-date]', el)!.textContent = add === 0 ? `${L.todayPrefix}, ${dm}` : full;
  el.classList.toggle('friday', add === 0);
}

/* ── Auftritte beim Scrollen: Bögen öffnen sich, Überschriften steigen auf, Linien werden gezogen ── */
function initReveals() {
  // Gruppen staffeln: Geschwister mit .draw bekommen einen Index
  $$('.draw').forEach((el) => {
    const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains('draw')) : [el];
    el.style.setProperty('--i', String(sibs.indexOf(el)));
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.reveal, .rise, .draw').forEach((el) => io.observe(el));

  const ft = $('#ftWord');
  if (ft) {
    const fio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { play(e.target); fio.unobserve(e.target); } }), { threshold: 0.5 });
    fio.observe(ft);
  }
  // Rose ohne Pin (Handy, ohne GSAP): spielt einmal, wenn sie ins Bild kommt
  const rs = $('#warum'), stage = $('#rsStage'), word = $('#rsWord');
  if (rs && stage) {
    const rio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && !rs.classList.contains('gs')) { play(stage); play(word); rio.unobserve(e.target); }
    }), { threshold: 0.45 });
    rio.observe(stage);
  }
}

/* ── Licht im Portal folgt dem Zeiger (nur Maus) ── */
function initLight() {
  const facade = $('.facade');
  if (!facade || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const phis = $$('.facade .phi').map((el) => {
    const cs = getComputedStyle(el);
    const x = parseFloat(cs.getPropertyValue('--lx')) || 50, y = parseFloat(cs.getPropertyValue('--ly')) || 25;
    return { el, home: { x, y }, cur: { x, y }, to: { x, y } };
  });
  let raf = 0;
  const step = () => {
    let moving = false;
    phis.forEach((p) => {
      p.cur.x += (p.to.x - p.cur.x) * 0.08;
      p.cur.y += (p.to.y - p.cur.y) * 0.08;
      if (Math.abs(p.to.x - p.cur.x) > 0.05 || Math.abs(p.to.y - p.cur.y) > 0.05) moving = true;
      p.el.style.setProperty('--lx', p.cur.x.toFixed(2) + '%');
      p.el.style.setProperty('--ly', p.cur.y.toFixed(2) + '%');
    });
    raf = moving ? requestAnimationFrame(step) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  facade.addEventListener('pointermove', (e) => {
    phis.forEach((p) => {
      const r = p.el.parentElement!.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
      // Licht folgt gedämpft, bleibt im Bogen
      p.to.x = p.home.x + (Math.max(-20, Math.min(120, x)) - p.home.x) * 0.55;
      p.to.y = p.home.y + (Math.max(-10, Math.min(90, y)) - p.home.y) * 0.4;
    });
    kick();
  });
  facade.addEventListener('pointerleave', () => { phis.forEach((p) => (p.to = { ...p.home })); kick(); });
}

/* ── GSAP: Scroll-Momente ── */
function initMotion() {
  const hh = () => parseFloat(getComputedStyle(R).getPropertyValue('--hh')) || 72;
  const mm = gsap.matchMedia();

  mm.add({ desk: '(min-width: 901px)', mob: '(max-width: 900px)' }, (ctx) => {
    const desk = ctx.conditions!.desk;

    /* Bogenkanten: das Band darunter öffnet sich wie ein Tor */
    $$('.eg > .edge').forEach((edge) => {
      if (!edge.getClientRects().length) return;
      gsap.fromTo(edge, { scaleY: 0.12 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: edge.parentElement, start: 'top bottom', end: 'top 50%', scrub: 0.5 },
      });
    });

    /* Tiefe in der Arkade */
    gsap.to('.a2 .phi', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.a1 .phi, .a3 .phi', { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* Bilder treiben leicht gegen den Scroll */
    if (desk) {
      $$('.reveal .phi').forEach((phi) => {
        gsap.fromTo(phi, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: phi.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      const tile = $('.c-tile');
      if (tile) gsap.fromTo(tile, { y: 70 }, { y: -30, ease: 'none', scrollTrigger: { trigger: '.cuma', start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    /* Neubau: der Bogen wird gezeichnet wie auf einem Bauplan (kein Spendenstand) */
    const pl = $('#plan');
    if (pl) {
      const cap = $('figcaption', pl);
      const draw = (sel: string) => gsap.utils.toArray<SVGGeometryElement>(sel, pl).map((el) => {
        let L = 800;
        try { L = el.getTotalLength() + 2; } catch {}
        gsap.set(el, { strokeDasharray: `${L} ${L}`, strokeDashoffset: L });
        return el;
      });
      const base = draw('.ax, .sp, .gr'), radii = draw('.rd'), arch = draw('.arch'), dim = draw('.dim');
      const arcs = gsap.utils.toArray('.cc', pl), marks = gsap.utils.toArray('.ctr', pl);
      gsap.set(arcs, { opacity: 0 });
      gsap.set(marks, { scale: 0, rotation: -90, transformOrigin: '50% 50%' });
      gsap.set(cap, { opacity: 0, y: 8 });
      gsap.timeline({ scrollTrigger: { trigger: pl, start: 'top 85%', end: 'center 55%', scrub: 0.6 } })
        .to(base, { strokeDashoffset: 0, ease: 'none', duration: 0.26, stagger: 0.05 }, 0)
        .to(marks, { scale: 1, rotation: 0, ease: 'back.out(2)', duration: 0.1, stagger: 0.04 }, 0.2)
        .to(radii, { strokeDashoffset: 0, ease: 'power1.out', duration: 0.14, stagger: 0.03 }, 0.26)
        .to(arcs, { opacity: 0.4, ease: 'none', duration: 0.12 }, 0.34)
        .to(arch, { strokeDashoffset: 0, ease: 'power1.inOut', duration: 0.48 }, 0.38)
        .to(dim, { strokeDashoffset: 0, ease: 'power2.out', duration: 0.14 }, 0.78)
        .to(cap, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.16 }, 0.8);
    }

    /* Warum Gül: die Rose wächst beim Scrollen im Tor */
    const rs = $('#warum');
    if (desk && rs) {
      const steps = $$('.step', rs);
      const word = $('#rsWord');
      rs.classList.add('gs');
      const ra = { arch: $('.ra-arch', rs), stem: $('.ra-stem', rs), head: $('.ra-head', rs), leaf: $('.ra-leaf', rs) };
      gsap.set(ra.arch, { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(ra.stem, { scaleY: 0, transformOrigin: '50% 100%' });
      gsap.set(ra.head, { scale: 0.35, opacity: 0, transformOrigin: '50% 100%' });
      gsap.set(ra.leaf, { scale: 0, rotation: -30, transformOrigin: '0% 100%' });
      word?.classList.remove('play');
      let cur = -1;
      const setStep = (p: number) => {
        const s = p < 0.24 ? 0 : p < 0.48 ? 1 : p < 0.74 ? 2 : 3;
        if (s !== cur) { cur = s; steps.forEach((el, i) => el.classList.toggle('on', i === s)); }
        if (word) {
          if (p >= 0.76 && !word.classList.contains('play')) word.classList.add('play');
          if (p < 0.7 && word.classList.contains('play')) word.classList.remove('play');
        }
      };
      setStep(0);
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: rs, start: () => 'top ' + hh(), end: '+=160%', pin: true, scrub: 0.6, onUpdate: (self) => setStep(self.progress) } })
        .to(ra.arch, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.36, ease: 'power2.out' }, 0.04)
        .to(ra.stem, { scaleY: 1, duration: 0.12 }, 0.5)
        .to(ra.head, { scale: 1, opacity: 1, duration: 0.13, ease: 'back.out(1.7)' }, 0.58)
        .to(ra.leaf, { scale: 1, rotation: 0, duration: 0.1, ease: 'power2.out' }, 0.66)
        .to({}, { duration: 0.24 }, 0.76);
      return () => {
        rs.classList.remove('gs');
        steps.forEach((el) => el.classList.remove('on'));
        gsap.set([ra.arch, ra.stem, ra.head, ra.leaf], { clearProps: 'all' });
      };
    }
  });

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

initHeader();
initLang();
initDonate();
initFriday();
initVakit();
initReveals();
if (!reduce) {
  initLight();
  initMotion();
}
