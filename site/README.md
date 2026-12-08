# Website Gül Camii Bad Segeberg

Statische Website mit Astro, zweisprachig (Deutsch unter `/`, Türkisch unter `/tr/`). Keine Cookies, kein Tracking, keine externen Anfragen beim Laden. Schriften und GSAP liegen lokal.

> **Entwurf.** Impressum und Datenschutz sind Entwürfe und müssen vor der Veröffentlichung rechtlich geprüft werden. Bis zur Freigabe ist die Seite auf `noindex` gestellt. Offene Punkte stehen in [`OFFEN.md`](OFFEN.md).

## Lokal starten

```bash
cd site
npm install
npm run dev        # http://localhost:4321
npm run build      # erzeugt site/dist
npm run preview    # gebaute Seite ansehen
```

Node 22 oder neuer.

## Auf Netlify veröffentlichen

1. Auf netlify.com: *Add new site → Import from Git → GitHub →* `selimg81/guel-camii`.
2. Branch wählen. Die Einstellungen kommen aus `netlify.toml` im Repo-Hauptordner (Basisordner `site`, Befehl `npm run build`, Ausgabe `dist`).
3. Bis zur Freigabe: unter *Site configuration → Access control* einen Passwortschutz setzen, oder nur Branch-Deploys nutzen.
4. Domain `guelcamii.de` unter *Domain management* verbinden, HTTPS ist automatisch.
5. Vor dem Livegang: in `src/config.ts` `NOINDEX = false` setzen und in `netlify.toml` die Zeile `X-Robots-Tag` entfernen.

Netlify setzt die Sicherheits-Header aus `netlify.toml` (CSP ohne `unsafe-inline`, HSTS, Referrer-Policy, Permissions-Policy).

## Texte ändern

Alle Texte stehen in zwei Dateien:

- `site/src/content/de.json` (Deutsch)
- `site/src/content/tr.json` (Türkisch)

Beide Dateien haben denselben Aufbau. Text ändern, speichern, neu bauen. `"todo": true` markiert Angaben, die noch nicht bestätigt sind (sie erscheinen gestrichelt unterstrichen).

Vereinsdaten, E-Mail, Telefon, IBAN, BIC, PayPal und Instagram stehen in `site/src/config.ts`. Alles mit `TODO_` oder `bestaetigt: false` ist ein Platzhalter.

## Gebetszeiten einspielen

Die Seite liest die Zeiten aus `site/src/data/vakitler/<jahr>.json` (ein Eintrag pro Tag, sechs Zeiten). Im Browser wählt sie den heutigen Tag (Zeitzone Europe/Berlin), berechnet das nächste Gebet mit Countdown und springt nach Yatsı auf das İmsak des nächsten Tages. Ohne JavaScript stehen die Zeiten vom Tag des letzten Builds da.

**Im Moment sind es Beispielzeiten** (`"beispiel": true`), die Seite zeigt deshalb sichtbar „Beispielzeiten“. Echte Zeiten einspielen:

1. Gebetskalender der Gemeinde als CSV speichern, eine Zeile pro Tag:
   ```
   datum,imsak,gunes,ogle,ikindi,aksam,yatsi
   2027-01-01,06:25,08:39,12:28,14:02,16:11,17:59
   ```
   (Datum auch als `01.01.2027`, Trenner `,` oder `;`)
2. `cd site && npm run vakitler -- pfad/zur/datei.csv "DITIB Bad Segeberg"`
3. Das Skript schreibt `src/data/vakitler/2027.json` mit `"beispiel": false`, der Hinweis verschwindet. Neu bauen.

Für jedes Jahr eine CSV. Zum Jahreswechsel muss das neue Jahr da sein.

## Akzentfarbe umschalten

In `site/src/config.ts`:

```ts
export const AKZENT: 'gonca' | 'pirinc' = 'gonca';
```

`'pirinc'` schaltet auf Messing. Die Farbe ist eine einzige CSS-Variable (`--acc` in `src/styles/global.css`).

## Fotos einsetzen

Bildflächen sind beschriftete Platzhalter (`<Photo … />`, Motiv und Format stehen dran). Foto nach `site/src/assets/fotos/` legen und in der jeweiligen Komponente einsetzen:

```astro
---
import { Image } from 'astro:assets';
import gebetsraum from '../assets/fotos/gebetsraum.jpg';
---
<Photo shape="arch" ratio="4/5" format="…" motiv="…">
  <Image src={gebetsraum} alt="Der leere Gebetsraum im Morgenlicht" widths={[480, 800, 1200]} formats={['avif', 'webp']} />
</Photo>
```

Regel: keine erkennbaren Gesichter von Betenden, keine Personen beim Gebet.

## Icons und OG-Bilder

`npm run icons` erzeugt aus den Logo-Pfaden Favicon (SVG + PNG), App-Icons und die OG-Bilder `og-de.png` / `og-tr.png` (1200×630).

## Aufbau

```
site/
  src/
    config.ts            Vereinsdaten, Spendenkonto, Akzent, noindex
    content/de.json      Texte Deutsch
    content/tr.json      Texte Türkisch
    data/vakitler/       Gebetszeiten pro Jahr
    data/pfade.json      Logo-Pfade (unverändert aus dem Markenpaket)
    components/          ein Abschnitt pro Datei
    pages/               /, /tr/, /impressum/, /datenschutz/, 404
    scripts/main.ts      Bewegung (GSAP), Kopf, Sprache, Spenden
    scripts/vakit.ts     Gebetszeiten im Browser
  scripts/               CSV-Import, Beispielzeiten, Icons
netlify.toml             Build und Header
```

## Bewegung

Grundlage ist der Prototyp aus dem Paket (Portal, Bögen, Vakit-Tafel, Rose im Tor). Seine Bewegungen sind übernommen und verfeinert, dazu kommen neue:

- **Einstieg:** Die drei Bögen wachsen von unten, das Licht darin setzt sich, die Wortmarke treibt ihre Ü-Blätter aus, danach baut sich die Vakit-Tafel Zelle für Zelle auf.
- **Licht im Portal:** Am Desktop folgt der Lichtpunkt in den Bögen gedämpft der Maus.
- **Bogenkanten:** Jeder Farbwechsel zwischen zwei Bändern ist ein flacher Spitzbogen (`Edge.astro`), der beim Scrollen aufsteigt: das nächste Band öffnet sich wie ein Tor.
- **Vakit-Tafel:** Das nächste Gebet füllt sich von unten mit dem Akzent, eine feine Linie zeigt, wie viel Zeit seit dem letzten Gebet vergangen ist.
- **Überschriften** steigen aus einer Kante auf, **Bilder** öffnen sich von unten und setzen sich, **Linien** (Fakten, Angebote, Termine, Spendenblock) werden wie auf einem Bauplan gezogen.
- **Neubau:** Der Bogen konstruiert sich mit Zirkel und Maßlinie wie ein Bauplan (bewusst ohne Spendenstand).
- **Warum Gül:** Die Rose wächst gepinnt im Tor, die Schritte daneben werden nacheinander aktiv.
- **Menü (Handy):** Vorhang von oben, Einträge gestaffelt, der Spitzbogen zeichnet sich im Hintergrund, aktueller Abschnitt mit kleinem Bogen markiert.
- **Fuß:** Die große Wortmarke treibt ihre Blätter aus.

Gepinnte Abschnitte nur ab 900 px Breite. Bei „Bewegung reduzieren“ steht alles sofort im Endzustand. Ohne JavaScript ist die Seite vollständig lesbar und bedienbar (Menü als Popover, Spendenauswahl als Radio-Buttons, FAQ als `<details>`).
