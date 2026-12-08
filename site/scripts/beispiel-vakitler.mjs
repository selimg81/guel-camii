// Erzeugt BEISPIEL-Gebetszeiten (grobe Sonnenstandsrechnung für Bad Segeberg).
// NICHT die echten Zeiten der Gemeinde. Die Datei wird als { beispiel: true } markiert,
// die Website zeigt dann sichtbar „Beispielzeiten“. Echte Zeiten: siehe README, CSV-Import.
import { writeFileSync, mkdirSync } from 'node:fs';

const LAT = 53.936, LON = 10.31;
const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
const jahre = process.argv.slice(2).map(Number).filter(Boolean);
if (!jahre.length) jahre.push(new Date().getFullYear(), new Date().getFullYear() + 1);

function berlinOffsetMin(dateUtc) {
  const s = dateUtc.toLocaleString('en-US', { timeZone: 'Europe/Berlin', timeZoneName: 'shortOffset' });
  const m = s.match(/GMT([+-]\d+)/);
  return m ? Number(m[1]) * 60 : 60;
}
const hm = (min) => {
  min = Math.round(min);
  return `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
};

for (const jahr of jahre) {
  const tage = {};
  for (let d = new Date(Date.UTC(jahr, 0, 1)); d.getUTCFullYear() === jahr; d.setUTCDate(d.getUTCDate() + 1)) {
    const n = Math.round((d - Date.UTC(jahr, 0, 0)) / 864e5);
    const decl = rad(23.44 * Math.sin(rad((360 / 365) * (284 + n))));
    const B = rad((360 / 364) * (n - 81));
    const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const noonUtc = 720 - 4 * LON - eot;
    const phi = rad(LAT);
    const ha = (alt) => {
      const c = (Math.sin(rad(alt)) - Math.sin(phi) * Math.sin(decl)) / (Math.cos(phi) * Math.cos(decl));
      return c < -1 || c > 1 ? null : deg(Math.acos(c)) * 4;
    };
    const off = berlinOffsetMin(new Date(d.getTime() + 12 * 36e5));
    const noon = noonUtc + off;
    const rise = noon - ha(-0.833), set = noon + ha(-0.833);
    const asrAlt = deg(Math.atan(1 / (1 + Math.tan(Math.abs(phi - decl)))));
    const asr = noon + ha(asrAlt);
    // In hellen Sommernächten wird -18° nicht erreicht: Ersatz über Nachtanteil.
    const fajrHa = ha(-18), ishaHa = ha(-17);
    const night = 1440 - (set - rise);
    const imsak = fajrHa ? noon - fajrHa : rise - night / 3;
    const yatsi = ishaHa ? noon + ishaHa : set + night / 3;
    const key = d.toISOString().slice(0, 10);
    tage[key] = [imsak, rise, noon + 5, asr, set + 2, yatsi].map(hm);
  }
  mkdirSync('src/data/vakitler', { recursive: true });
  writeFileSync(
    `src/data/vakitler/${jahr}.json`,
    JSON.stringify({ jahr, beispiel: true, quelle: 'BEISPIEL, grob berechnet. Nicht verwenden.', tage }, null, 0) + '\n',
  );
  console.log(`src/data/vakitler/${jahr}.json (Beispiel)`);
}
