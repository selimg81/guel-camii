import { berlinJetzt, bogenPunkt, bogenPfad, countdownText, datumText, minuten, naechstes, naechsterTag, type Jahr, type Tag } from '../lib/vakit';

type Labels = { countdown: string; countdownMin: string; countdownNow: string; tomorrow: string; noData: string };
const cache: Record<string, Promise<Jahr | null>> = {};
const ladeJahr = (j: string) =>
  (cache[j] ??= fetch(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/vakitler/${j}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null));

async function tag(key: string): Promise<{ t?: Tag; beispiel: boolean }> {
  const j = await ladeJahr(key.slice(0, 4));
  return { t: j?.tage[key], beispiel: j?.beispiel ?? true };
}

export function initVakit(onFirst?: (s: { nowMin: number; m: number[] }) => void) {
  const root = document.querySelector<HTMLElement>('[data-vakit]');
  const chip = document.querySelector<HTMLElement>('[data-chip]');
  if (!root) return;
  const lang = (root.dataset.lang as 'de' | 'tr') ?? 'de';
  const L: Labels = JSON.parse(root.dataset.labels ?? '{}');
  const items = [...root.querySelectorAll<HTMLElement>('.zt-item')];
  const names = items.map((li) => li.querySelector('.zt-name')!.textContent ?? '');
  const live = root.querySelector<HTMLElement>('[data-vakit-live]');
  let lastNext = '';
  let first = true;

  async function update() {
    const jetzt = berlinJetzt();
    const { t: heute, beispiel } = await tag(jetzt.key);
    root!.querySelector('[data-vakit-date]')!.textContent = datumText(jetzt.key, lang);
    root!.querySelectorAll<HTMLElement>('[data-vakit-example]').forEach((el) => (el.hidden = !beispiel));
    if (!heute) {
      items.forEach((li) => (li.querySelector('.zt-time')!.textContent = '–'));
      if (chip) chip.hidden = true;
      return;
    }
    const m = minuten(heute);
    let n = naechstes(heute, jetzt.min);
    let morgen = false;
    let zeiten = heute;
    if (!n) {
      // nach Yatsı: İmsak von morgen
      const { t: tm } = await tag(naechsterTag(jetzt.key));
      if (tm) { n = { index: 0, rest: minuten(tm)[0] + 1440 - jetzt.min }; morgen = true; zeiten = heute; }
    }
    items.forEach((li, i) => {
      const on = !!n && i === n.index;
      li.classList.toggle('is-next', on);
      li.toggleAttribute('aria-current', on);
      if (on) li.setAttribute('aria-current', 'time');
      li.querySelector('.zt-time')!.textContent = zeiten[i];
      const c = li.querySelector<HTMLElement>('[data-count]')!;
      c.textContent = on && n ? (morgen ? `${L.tomorrow}, ` : '') + countdownText(n.rest, L) : '';
    });

    // Sonnenbogen
    const svg = root!.querySelector('[data-arc]');
    if (svg) {
      svg.querySelector('[data-arc-day]')?.setAttribute('d', bogenPfad(m[1], m[4]));
      svg.querySelectorAll<SVGGElement>('.zt-mark').forEach((g, i) => {
        const p = bogenPunkt(m[i]);
        g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
        g.classList.toggle('is-next', !!n && i === n.index && !morgen);
      });
      if (!first) {
        const p = bogenPunkt(jetzt.min);
        svg.querySelector('[data-arc-now]')?.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      }
    }

    if (chip && n) {
      chip.hidden = false;
      chip.querySelector('[data-chip-name]')!.textContent = names[n.index];
      chip.querySelector('[data-chip-time]')!.textContent = (morgen ? (await tag(naechsterTag(jetzt.key))).t![0] : heute[n.index]);
    }
    const key = n ? names[n.index] : '';
    if (live && key && key !== lastNext && !first) live.textContent = `${key} ${chip?.querySelector('[data-chip-time]')?.textContent ?? ''}`;
    lastNext = key;
    if (first) { first = false; onFirst?.({ nowMin: jetzt.min, m }); }
  }

  update();
  const tick = () => { update(); setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
  setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
}
