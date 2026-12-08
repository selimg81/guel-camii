/** Gemeinsame Gebetszeiten-Logik für Build (Fallback) und Browser. Zeitzone: Europe/Berlin. */
export type Tag = [string, string, string, string, string, string];
export type Jahr = { jahr: number; beispiel: boolean; quelle: string; tage: Record<string, Tag> };

const TZ = 'Europe/Berlin';

export function berlinJetzt(d = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }).formatToParts(d).map((x) => [x.type, x.value]),
  );
  return { key: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute + +p.second / 60 };
}

export function naechsterTag(key: string) {
  const d = new Date(key + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** Minuten seit 0:00, über Mitternacht fortlaufend (Yatsı im Sommer nach 0 Uhr). */
export function minuten(tag: Tag) {
  let prev = -1;
  return tag.map((t) => {
    let [h, m] = t.split(':').map(Number);
    let v = h * 60 + m;
    if (v < prev) v += 1440;
    prev = v;
    return v;
  });
}

/** Index des nächsten Gebets (Güneş ist kein Gebet, zählt aber als Zeitpunkt). */
export function naechstes(tag: Tag, jetztMin: number) {
  const m = minuten(tag);
  const i = m.findIndex((v) => v > jetztMin);
  return i === -1 ? null : { index: i, rest: m[i] - jetztMin };
}

/** Punkt auf dem Sonnenbogen (viewBox 0 0 1000 300) für eine Uhrzeit in Minuten. */
export const BOGEN = { cx: 500, cy: 280, rx: 470, ry: 250 };
export function bogenPunkt(min: number) {
  const t = Math.min(Math.max(min / 1440, 0), 1);
  const a = Math.PI * t;
  return { x: BOGEN.cx - BOGEN.rx * Math.cos(a), y: BOGEN.cy - BOGEN.ry * Math.sin(a) };
}
export function bogenPfad(von: number, bis: number, schritte = 48) {
  let d = '';
  for (let i = 0; i <= schritte; i++) {
    const p = bogenPunkt(von + ((bis - von) * i) / schritte);
    d += `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  return d;
}

export function datumText(key: string, lang: 'de' | 'tr') {
  return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'de-DE', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
  }).format(new Date(key + 'T12:00:00Z'));
}

export function countdownText(rest: number, t: { countdown: string; countdownMin: string; countdownNow: string }) {
  const r = Math.max(0, Math.ceil(rest));
  if (r < 1) return t.countdownNow;
  const h = Math.floor(r / 60), m = r % 60;
  return (h ? t.countdown : t.countdownMin).replace('{h}', String(h)).replace('{m}', String(m));
}
