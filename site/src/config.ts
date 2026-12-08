/**
 * Zentrale Einstellungen der Website.
 *
 * Alles, was mit TODO_ beginnt oder `bestaetigt: false` hat, ist NICHT bestätigt
 * und wird auf der Seite als Platzhalter markiert. Gesammelt in OFFEN.md.
 */

/** Akzentfarbe: 'gonca' (Rosé, Standard) oder 'pirinc' (Messing). Eine Zeile umstellen. */
export const AKZENT: 'gonca' | 'pirinc' = 'gonca';

/** Bis zur Freigabe: nicht indexieren. Vor Livegang auf false setzen. */
export const NOINDEX = true;

export const SITE = {
  url: 'https://guelcamii.de',
  name: 'Gül Camii',
  verein: 'DITIB-Türkisch Islamische Gemeinde zu Bad Segeberg e. V.',
  strasse: 'Theodor-Storm-Straße 1a',
  plz: '23795',
  ort: 'Bad Segeberg',
  email: 'info@guelcamii.de',
  telefon: 'TODO_TELEFON',
  gegruendet: 1995,
  verband: 'DITIB Nord',
  register: 'Amtsgericht Kiel, VR 734 SE',
  instagram: 'TODO_INSTAGRAM',
};

export const SPENDEN = {
  /** PayPal-Link ohne Betrag. Betrag wird angehängt (paypal.me/<konto>/<betrag>). */
  paypal: 'https://www.paypal.com/paypalme/gulcamiibadsegeberg', // TODO_PAYPAL: öffentlich gefunden, nicht bestätigt
  paypalBestaetigt: false,
  kontoinhaber: 'DITIB-Türkisch Islamische Gemeinde zu Bad Segeberg e. V.',
  iban: 'DE00 0000 0000 0000 0000 00', // TODO_IBAN
  bic: 'TODO_BIC',
  ibanBestaetigt: false,
  betraege: [20, 50, 100, 250],
  standardBetrag: 50,
};

export const isTodo = (v: unknown) => typeof v === 'string' && v.startsWith('TODO_');

export const MAPS = {
  google:
    'https://www.google.com/maps/search/?api=1&query=Theodor-Storm-Stra%C3%9Fe%201a%2C%2023795%20Bad%20Segeberg',
  apple: 'https://maps.apple.com/?q=Theodor-Storm-Stra%C3%9Fe%201a%2C%2023795%20Bad%20Segeberg',
};
