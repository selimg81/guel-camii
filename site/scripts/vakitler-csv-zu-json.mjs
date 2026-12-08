// Echte Gebetszeiten einspielen: CSV → src/data/vakitler/<jahr>.json
// Aufruf: npm run vakitler -- pfad/zur/datei.csv "Quelle, z. B. DITIB/Diyanet Bad Segeberg"
// CSV-Format (Kopfzeile optional, Trenner , oder ;):
//   datum,imsak,gunes,ogle,ikindi,aksam,yatsi
//   2027-01-01,06:25,08:39,12:28,14:02,16:11,17:59
// Datum auch als 01.01.2027 möglich.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const [datei, quelle = 'Gebetskalender der Gemeinde'] = process.argv.slice(2);
if (!datei) {
  console.error('Bitte CSV-Datei angeben: npm run vakitler -- zeiten.csv "Quelle"');
  process.exit(1);
}
const zeit = /^([01]?\d|2[0-3]):[0-5]\d$/;
const jahre = {};
const zeilen = readFileSync(datei, 'utf8').split(/\r?\n/).map((z) => z.trim()).filter(Boolean);
let fehler = 0;
for (const [i, z] of zeilen.entries()) {
  const t = z.split(/[;,\t]/).map((s) => s.trim());
  let d = t[0];
  const de = d.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (de) d = `${de[3]}-${de[2].padStart(2, '0')}-${de[1].padStart(2, '0')}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { if (i > 0) { console.warn(`Zeile ${i + 1}: Datum unlesbar, übersprungen`); fehler++; } continue; }
  const z6 = t.slice(1, 7).map((s) => s.padStart(5, '0'));
  if (z6.length !== 6 || !z6.every((s) => zeit.test(s))) { console.warn(`Zeile ${i + 1}: Zeiten unvollständig`); fehler++; continue; }
  (jahre[d.slice(0, 4)] ??= {})[d] = z6;
}
mkdirSync('src/data/vakitler', { recursive: true });
for (const [jahr, tage] of Object.entries(jahre)) {
  writeFileSync(`src/data/vakitler/${jahr}.json`, JSON.stringify({ jahr: Number(jahr), beispiel: false, quelle, tage }) + '\n');
  console.log(`${jahr}: ${Object.keys(tage).length} Tage geschrieben`);
}
if (fehler) console.warn(`${fehler} Zeile(n) mit Fehlern, bitte prüfen.`);
