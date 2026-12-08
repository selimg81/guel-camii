import { berlinJetzt, countdownText, datumText, minuten, naechstes, naechsterTag, type Jahr, type Tag } from '../lib/vakit';

type Labels = { countdown: string; countdownMin: string; countdownNow: string; tomorrow: string; noData: string };
const cache: Record<string, Promise<Jahr | null>> = {};
const ladeJahr = (j: string) =>
  (cache[j] ??= fetch(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/vakitler/${j}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null));

async function tag(key: string): Promise<{ t?: Tag; beispiel: boolean }> {
  const j = await ladeJahr(key.slice(0, 4));
  return { t: j?.tage[key], beispiel: j?.beispiel ?? true };
}

/** Vakit-Tafel: nächstes Gebet, Countdown, Fortschritt seit dem letzten Gebet, Chip im Kopf. */
export function initVakit() {
  const root = document.querySelector<HTMLElement>('[data-vakit]');
  if (!root) return;
  const chips = [...document.querySelectorAll<HTMLElement>('[data-chip]')];
  const lang = (root.dataset.lang as 'de' | 'tr') ?? 'de';
  const L: Labels = JSON.parse(root.dataset.labels ?? '{}');
  const items = [...root.querySelectorAll<HTMLElement>('.v')];
  const names = items.map((li) => li.querySelector('.vn')!.textContent ?? '');
  const q = <T extends Element = HTMLElement>(s: string, r: ParentNode = root) => r.querySelector<T>(s);
  const live = q('[data-vakit-live]');
  let lastNext = '';
  let first = true;

  async function update() {
    const jetzt = berlinJetzt();
    const { t: heute, beispiel } = await tag(jetzt.key);
    q('[data-vakit-date]')!.textContent = datumText(jetzt.key, lang);
    root!.querySelectorAll<HTMLElement>('[data-vakit-example]').forEach((el) => (el.hidden = !beispiel));
    if (!heute) {
      items.forEach((li) => { q('.vt', li)!.textContent = '–'; li.classList.remove('next', 'past'); });
      chips.forEach((c) => (c.hidden = true));
      return;
    }
    const m = minuten(heute);
    let n = naechstes(heute, jetzt.min);
    let morgen: Tag | undefined;
    let von: number, bis: number;
    if (n) {
      bis = m[n.index];
      von = n.index > 0 ? m[n.index - 1] : m[5] - 1440; // vor İmsak: seit Yatsı von gestern (ungefähr)
    } else {
      // nach Yatsı: İmsak von morgen
      morgen = (await tag(naechsterTag(jetzt.key))).t;
      if (!morgen) return;
      n = { index: 0, rest: minuten(morgen)[0] + 1440 - jetzt.min };
      von = m[5];
      bis = minuten(morgen)[0] + 1440;
    }
    const p = Math.min(1, Math.max(0, (jetzt.min - von) / (bis - von)));
    const zeitNext = morgen ? morgen[0] : heute[n.index];
    const left = (morgen ? `${L.tomorrow}, ` : '') + countdownText(n.rest, L);

    items.forEach((li, i) => {
      const on = i === n!.index;
      li.classList.toggle('next', on);
      li.classList.toggle('past', morgen ? i !== 0 : i < n!.index);
      if (on) li.setAttribute('aria-current', 'time');
      else li.removeAttribute('aria-current');
      q('.vt', li)!.textContent = i === 0 && morgen ? morgen[0] : heute[i];
      q('[data-count]', li)!.textContent = on ? left : '';
      q('.vp', li)?.style.setProperty('--p', on ? p.toFixed(3) : '0');
    });

    const bnName = q('[data-bn-name]');
    if (bnName) {
      bnName.textContent = names[n.index];
      q('[data-bn-time]')!.textContent = zeitNext;
      q('[data-bn-left]')!.textContent = left;
      q('[data-bn-bar]')?.style.setProperty('--p', p.toFixed(3));
    }
    chips.forEach((chip) => {
      chip.hidden = false;
      q('[data-chip-name]', chip)!.textContent = names[n!.index];
      q('[data-chip-time]', chip)!.textContent = zeitNext;
    });
    const key = names[n.index];
    if (live && key !== lastNext && !first) live.textContent = `${key} ${zeitNext}`;
    lastNext = key;
    first = false;
  }

  update();
  const tick = () => { update(); setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
  setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
}
