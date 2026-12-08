// Favicons, App-Icons und OG-Bilder aus den Logo-Pfaden erzeugen (sharp).
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';

const p = JSON.parse(readFileSync('src/data/pfade.json', 'utf8'));
const lockup = readFileSync('src/assets/logos/b-lockup.svg', 'utf8');
const lockInner = lockup.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<metadata[\s\S]*?<\/metadata>/g, '');
const GUL = '#4E0F24', KALK = '#EFEBE4', ACC = '#F4A3B5';

// Icon: Rose im Tor (Kalk) auf Gül-Fläche, Schutzraum ringsum.
const icon = (pad = 34) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${256 + 2 * pad} ${256 + 2 * pad}"><rect x="${-pad}" y="${-pad}" width="${256 + 2 * pad}" height="${256 + 2 * pad}" fill="${GUL}"/><path fill="${KALK}" fill-rule="evenodd" d="${p.symbol}"/></svg>`;
writeFileSync('public/favicon.svg', icon(20));
for (const [n, s, pad] of [['favicon-32.png', 32, 14], ['apple-touch-icon.png', 180, 34], ['icon-192.png', 192, 34], ['icon-512.png', 512, 34], ['icon-maskable-512.png', 512, 90]]) {
  await sharp(Buffer.from(icon(pad))).resize(s, s).png().toFile(`public/${n}`);
}

// OG-Bild 1200×630: Lockup in Kalk links, Rose im Tor im Akzent rechts.
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="${GUL}"/>
<g transform="translate(96 238) scale(0.62)" fill="${KALK}">${lockInner.replace(/fill="#000"/g, `fill="${KALK}"`)}</g>
<g transform="translate(830 110) scale(1.6)"><path fill="${ACC}" fill-rule="evenodd" d="${p.symbol}"/></g>
</svg>`;
for (const l of ['de', 'tr']) await sharp(Buffer.from(og)).png().toFile(`public/og-${l}.png`);
console.log('Icons und OG-Bilder erzeugt.');
