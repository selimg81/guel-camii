import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initVakit } from './vakit';
import { bogenPunkt } from '../lib/vakit';

declare global { interface Window { __gcReady?: boolean } }
window.__gcReady = true;
gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const motion = () => !reduce.matches && !document.documentElement.classList.contains('no-motion');

/* ── Kopf ──────────────────────────────────────────────── */
function initHeader() {
  const hd = $('[data-header]');
  if (!hd) return;
  const hero = $('#start');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - hd.offsetHeight - 2 : 0;
    hd.classList.toggle('at-top', !!hero && y < heroEnd);
    const past = y > Math.max(heroEnd, 200);
    if (past && y > lastY + 6) hd.classList.add('tucked');
    else if (y < lastY - 6 || !past) hd.classList.remove('tucked');
    lastY = y;
  };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // aktiver Navigationspunkt
  const links = $$<HTMLAnchorElement>('.hd-nav a');
  const map = new Map(links.map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.removeAttribute('aria-current'));
      map.get(e.target.id)?.setAttribute('aria-current', 'true');
    }),
    { rootMargin: '-45% 0px -50% 0px' },
  );
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });

  // Menü-Blatt schließen, wenn ein Link gewählt wird
  const sheet = $('#sheet');
  $$('[data-close]', sheet ?? document).forEach((a) => a.addEventListener('click', () => sheet?.hidePopover?.()));
}

/* ── Sprache merken ────────────────────────────────────── */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
function initLang() {
  $$<HTMLAnchorElement>('[data-lang]').forEach((a) =>
    a.addEventListener('click', () => {
      try { localStorage.setItem('gc-lang', a.dataset.lang!); } catch {}
      if (location.hash && (a.pathname === BASE + '/' || a.pathname === BASE + '/tr/')) a.hash = location.hash;
    }),
  );
  const lang = document.documentElement.lang;
  let stored: string | null = null;
  try { stored = localStorage.getItem('gc-lang'); } catch {}
  const fromSite = document.referrer && new URL(document.referrer).origin === location.origin;
  if (stored === 'tr' && lang === 'de' && location.pathname === BASE + '/' && !location.hash && !fromSite) location.replace(BASE + '/tr/');
}

/* ── Spenden ───────────────────────────────────────────── */
function initDonate() {
  const root = $('[data-donate]');
  if (!root) return;
  const pay = $('[data-pay]', root);
  const own = $<HTMLInputElement>('input[name="eigen"]', root)!;
  const refOut = $('[data-ref-out]', root);
  const base = root.dataset.paypal;

  const segs = $$('[data-seg]', root);
  const place = (seg: HTMLElement) => {
    const ind = $('.seg-ind', seg)!;
    const on = $<HTMLInputElement>('input:checked', seg)?.closest('label') as HTMLElement | null;
    if (!on) return;
    ind.style.setProperty('--x', on.offsetLeft + 'px');
    ind.style.setProperty('--y', on.offsetTop + 'px');
    ind.style.setProperty('--w', on.offsetWidth + 'px');
    ind.style.setProperty('--h', on.offsetHeight + 'px');
  };
  segs.forEach((seg) => { seg.setAttribute('data-ready', ''); place(seg); seg.addEventListener('change', () => place(seg)); });
  new ResizeObserver(() => segs.forEach(place)).observe(root);

  const amount = () => {
    const v = Math.round(Number(own.value));
    if (own.value && v > 0) return v;
    return Number($<HTMLInputElement>('input[name="betrag"]:checked', root)?.value ?? 50);
  };
  const sync = () => {
    const n = amount();
    if (pay) {
      pay.textContent = (root.dataset.btn ?? '').replace('{n}', String(n));
      if (base && pay instanceof HTMLAnchorElement) pay.href = `${base}/${n}EUR`;
    }
    const z = $<HTMLInputElement>('input[name="zweck"]:checked', root);
    if (refOut && z) refOut.textContent = z.dataset.ref ?? '';
    const amountSeg = $('input[name="betrag"]', root)?.closest('[data-seg]');
    amountSeg?.toggleAttribute('data-custom', !!own.value);
  };
  root.addEventListener('change', sync);
  own.addEventListener('input', () => {
    if (own.value) $$<HTMLInputElement>('input[name="betrag"]', root).forEach((r) => (r.checked = false));
    sync();
  });
  $$<HTMLInputElement>('input[name="betrag"]', root).forEach((r) => r.addEventListener('change', () => { own.value = ''; sync(); }));

  // Neubau-Knopf wählt den Zweck vor
  $$<HTMLAnchorElement>('[data-purpose]').forEach((a) => a.addEventListener('click', () => {
    const r = $<HTMLInputElement>(`input[name="zweck"][value="${a.dataset.purpose}"]`, root);
    if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  }));

  const btn = $<HTMLButtonElement>('[data-copy-btn]', root);
  const iban = $('[data-iban]', root);
  if (btn && iban && navigator.clipboard) {
    btn.hidden = false;
    const live = $('[data-copy-live]', root);
    let t = 0;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText((iban.textContent ?? '').replace(/\s/g, ''));
        btn.textContent = root.dataset.copied ?? '';
        btn.setAttribute('data-done', '');
        if (live) live.textContent = root.dataset.copied ?? '';
        clearTimeout(t);
        t = window.setTimeout(() => { btn.textContent = root.dataset.copy ?? ''; btn.removeAttribute('data-done'); }, 1800);
      } catch {}
    });
  }
  sync();
}

/* ── Freitag: Datum des nächsten Freitags ──────────────── */
function initFriday() {
  const el = $('[data-friday]');
  if (!el) return;
  const d = new Date();
  d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7));
  el.textContent = new Intl.DateTimeFormat(document.documentElement.lang === 'tr' ? 'tr-TR' : 'de-DE', { day: 'numeric', month: 'long' }).format(d);
}

/* ── Bewegung ──────────────────────────────────────────── */
function drawable(el: SVGGeometryElement) {
  const len = el.getTotalLength();
  gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
  return el;
}

function initMotion() {
  const mm = gsap.matchMedia();
  mm.add(
    { desk: '(min-width: 900px)', mobile: '(max-width: 899px)', ok: '(prefers-reduced-motion: no-preference)' },
    (ctx) => {
      const { desk, ok } = ctx.conditions as { desk: boolean; mobile: boolean; ok: boolean };
      if (!ok || !motion()) return;

      /* 1 · Hero: durch das Tor */
      const hero = $('#start');
      const door = $('[data-hero-door]');
      if (hero && door) {
        hero.classList.add('door-ready');
        const scaleTo = () => {
          const w = door.offsetWidth, h = door.offsetHeight;
          return Math.max(innerWidth / w, innerHeight / h) * 3.2;
        };
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
        });
        tl.to('[data-hero-copy]', { yPercent: -18, autoAlpha: 0, duration: 0.3, ease: 'power1.in' }, 0)
          .to('.hero-cue', { autoAlpha: 0, duration: 0.1 }, 0)
          .to(door, { scale: scaleTo, duration: 1, ease: 'power2.in' }, 0)
          .fromTo('.hero-room .ph-img', { scale: 1.18 }, { scale: 1, duration: 1 }, 0)
          .to('[data-hero-cap]', { autoAlpha: 1, duration: 0.15 }, 0.85);
      }

      /* 2 · Sonnenbogen zeichnet sich, „Jetzt“ wandert an seine Stelle */
      // (Startwerte hier, Ablauf nach dem Laden der Zeiten → siehe arcIntro)

      /* 3 · Laufband: Geschwindigkeit folgt dem Scrollen */
      const track = $('[data-marquee-track]');
      if (track) {
        const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
        let dir = 1;
        ScrollTrigger.create({
          trigger: '#cuma', start: 'top bottom', end: 'bottom top',
          onToggle: (s) => (s.isActive ? loop.play() : loop.pause()),
          onUpdate: (s) => {
            const v = s.getVelocity();
            dir = v < 0 ? -1 : 1;
            gsap.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) / 250, 6)), duration: 0.2, overwrite: true });
            gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.2, ease: 'power2.out' });
          },
        });
      }

      /* 4 · Angebote: Arkade fährt horizontal vorbei (Desktop) */
      const an = $('[data-arcade]');
      const anTrack = $('[data-arcade-track]');
      const anView = $('[data-arcade-viewport]');
      if (desk && an && anTrack && anView) {
        anView.classList.add('is-pinned');
        const dist = () => Math.max(0, anTrack.scrollWidth - anView.clientWidth);
        gsap.to(anTrack, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: an, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 },
        });
      }

      /* 5 · Neubau: Spitzbogen konstruiert sich wie ein Bauplan */
      const bp = $('[data-blueprint]');
      if (bp) {
        const q = (s: string) => $$<SVGGeometryElement>(`[data-bp="${s}"]`, bp);
        q('draw').forEach(drawable);
        const arch = $<SVGGeometryElement>('[data-bp="arch"]', bp)!;
        gsap.set(arch, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(q('pop'), { autoAlpha: 0 });
        gsap.set(q('grid'), { autoAlpha: 0 });
        gsap.set(q('visual'), { autoAlpha: 0 });
        gsap.set($('[data-bp="cap"]', bp), { autoAlpha: 0, y: 8 });
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: desk
            ? { trigger: $('[data-blueprint-pin]', bp), start: 'center center', end: '+=110%', pin: true, scrub: 0.6, anticipatePin: 1 }
            : { trigger: bp, start: 'top 60%', toggleActions: 'play none none none' },
        });
        const draws = q('draw');
        tl.to(q('grid'), { autoAlpha: 1, duration: 0.3 })
          .to(draws.slice(0, 2), { strokeDashoffset: 0, duration: 0.5, stagger: 0.1 }, '<')
          .to(draws.slice(2, 4), { strokeDashoffset: 0, duration: 0.9, stagger: 0.15 })
          .to(q('pop').slice(0, 2), { autoAlpha: 1, duration: 0.15, stagger: 0.08 }, '<0.2')
          .to(draws.slice(4), { strokeDashoffset: 0, duration: 0.3 })
          .to(q('pop')[2], { autoAlpha: 1, duration: 0.1 })
          .to(arch, { strokeDashoffset: 0, duration: 1.1, ease: desk ? 'none' : 'power2.inOut' })
          .to(q('pop')[3], { autoAlpha: 1, duration: 0.15 })
          .to(q('visual'), { autoAlpha: 1, duration: 0.4 })
          .to($('[data-bp="cap"]', bp), { autoAlpha: 1, y: 0, duration: 0.3 }, '<0.1');
        if (!desk) tl.duration(3.2);
      }

      /* 6 · Über uns: das Statement hellt sich Wort für Wort auf */
      const words = $$('[data-words] .ub-w');
      if (words.length) {
        gsap.fromTo(words, { opacity: 0.16 }, {
          opacity: 1, ease: 'none', stagger: 0.1,
          scrollTrigger: { trigger: '[data-words]', start: 'top 82%', end: 'bottom 42%', scrub: true },
        });
      }

      /* 7 · Warum Gül: die Rose wächst im Tor */
      const rs = $('[data-rose]');
      if (rs) {
        rs.classList.add('gs');
        const steps = $$('.wg-step', rs);
        const ra = { arch: $('.ra-arch', rs), stem: $('.ra-stem', rs), head: $('.ra-head', rs), leaf: $('.ra-leaf', rs) };
        const leaves = $$('.wg-word .wm-leaf', rs);
        gsap.set(ra.arch, { clipPath: 'inset(100% 0 0 0)' });
        gsap.set(ra.stem, { scaleY: 0, transformOrigin: '50% 100%' });
        gsap.set(ra.head, { scale: 0.35, autoAlpha: 0, transformOrigin: '50% 100%' });
        gsap.set(ra.leaf, { scale: 0, rotation: -30, transformOrigin: '0% 100%' });
        gsap.set(leaves, { scale: 0.2, autoAlpha: 0, transformOrigin: '50% 100%' });
        gsap.set($('.wg-word .wm-letters', rs), { autoAlpha: 0.25 });
        const setStep = (i: number) => steps.forEach((s, k) => s.classList.toggle('on', k <= i));
        const tl = gsap.timeline({
          scrollTrigger: desk
            ? {
                trigger: $('[data-rose-pin]', rs), start: 'center center', end: '+=140%', pin: true, scrub: 0.6, anticipatePin: 1,
                onUpdate: (s) => setStep(s.progress < 0.3 ? 0 : s.progress < 0.68 ? 1 : 2),
              }
            : { trigger: rs, start: 'top 55%', toggleActions: 'play none none none', onEnter: () => setStep(2) },
        });
        tl.to(ra.arch, { clipPath: 'inset(0% 0 0 0)', duration: 0.28, ease: 'power2.out' })
          .to(ra.stem, { scaleY: 1, duration: 0.18, ease: 'power2.out' })
          .to(ra.leaf, { scale: 1, rotation: 0, duration: 0.12, ease: 'back.out(1.6)' }, '<0.1')
          .to(ra.head, { scale: 1, autoAlpha: 1, duration: 0.18, ease: 'back.out(1.4)' })
          .to($('.wg-word .wm-letters', rs), { autoAlpha: 1, duration: 0.12 })
          .to(leaves, { scale: 1, autoAlpha: 1, duration: 0.12, stagger: 0.05, ease: 'back.out(1.8)' });
        if (!desk) tl.duration(2.4);
        setStep(desk ? 0 : -1);
      }

      /* 8 · Fuß: die große Wortmarke treibt ihre Blätter aus */
      const ftLeaves = $$('.ft-word .wm-leaf');
      if (ftLeaves.length) {
        gsap.from(ftLeaves, {
          scale: 0.2, autoAlpha: 0, rotation: (i) => (i ? 18 : -18), transformOrigin: '50% 100%', duration: 0.9, stagger: 0.12, ease: 'back.out(1.6)',
          scrollTrigger: { trigger: '.ft-word', start: 'top 92%' },
        });
      }

      /* Licht in den Bildflächen: leichte Parallaxe */
      $$('[data-parallax]').forEach((el) => {
        if (el.closest('.hero')) return;
        gsap.fromTo(el, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });

      /* Bildflächen öffnen sich von unten (einmal) */
      $$('[data-reveal]').forEach((el) => {
        gsap.from(el, { clipPath: 'inset(100% 0 0 0)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
      });

      return () => {
        hero?.classList.remove('door-ready');
        anView?.classList.remove('is-pinned');
        rs?.classList.remove('gs');
      };
    },
  );
}

function arcIntro(s: { nowMin: number; m: number[] }) {
  const root = $('[data-vakit]');
  if (!root || !motion()) return;
  const day = $<SVGPathElement>('[data-arc-day]', root);
  const marks = $$('.zt-mark-in', root);
  const now = $('[data-arc-now]', root);
  const items = $$('.zt-item', root);
  if (!day || !now) return;
  gsap.set(day, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(marks, { autoAlpha: 0, y: 6 });
  gsap.set(now.firstElementChild, { autoAlpha: 0 });
  gsap.set(items, { autoAlpha: 0, y: 18 });
  const p = { t: 0 };
  const tl = gsap.timeline({ paused: true });
  tl.to(day, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', onComplete: () => gsap.set(day, { clearProps: 'strokeDasharray,strokeDashoffset' }) })
    .to(marks, { autoAlpha: 1, y: 0, duration: 0.5, stagger: { each: 0.07 }, ease: 'expo.out' }, 0.35)
    .to(items, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.05, ease: 'expo.out' }, 0.2)
    .set(now.firstElementChild, { autoAlpha: 1 }, 0.6)
    .to(p, {
      t: s.nowMin, duration: 1.6, ease: 'power3.inOut',
      onUpdate: () => { const q = bogenPunkt(p.t); now.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`); },
    }, 0.6);
  ScrollTrigger.create({ trigger: root, start: 'top 70%', once: true, onEnter: () => tl.play() });
}

/* ── Start ─────────────────────────────────────────────── */
initHeader();
initLang();
initDonate();
initFriday();
initMotion();
initVakit(arcIntro);
document.fonts?.ready.then(() => ScrollTrigger.refresh());
