# Offene Punkte

Nichts davon ist erfunden. Im Code sind unbestätigte Angaben mit `data-todo="…"`, `TODO_` oder `"todo": true` markiert:

```bash
grep -rn "data-todo\|TODO_\|\"todo\": true" site/src
```

## Verein und Rechtliches
- [ ] Vorstandsnamen (Impressum: „Vertreten durch“)
- [ ] Inhaltlich Verantwortlicher nach § 18 Abs. 2 MStV, Name und Anschrift
- [ ] Telefonnummer
- [ ] Impressum mit aktuellem Registerauszug abgleichen (Amtsgericht Kiel, VR 734 SE)
- [ ] Datenschutzerklärung rechtlich prüfen: Netlify-DPA abschließen, vollständige Anschrift und Rechtsgrundlage der USA-Übermittlung, Speicherdauer der Logfiles
- [ ] Domain `guelcamii.de` registrieren, Postfach `info@guelcamii.de` einrichten
- [ ] Vor Livegang: `NOINDEX = false` (`site/src/config.ts`) und `X-Robots-Tag` aus `netlify.toml` entfernen

## Spenden
- [ ] IBAN und BIC des Vereinskontos
- [ ] PayPal: Ist `paypal.me/gulcamiibadsegeberg` das Vereinskonto? Dann `paypalBestaetigt: true`
- [ ] Gemeinnützigkeit / Spendenquittung: Satz anpassen

## Inhalte
- [ ] Quelle der echten Gebetszeiten (DITIB/Diyanet), CSV pro Jahr (Anleitung im README). Bis dahin: Beispielzeiten mit sichtbarem Hinweis
- [ ] Freitag: Hutbe-Uhrzeit, Sprache der Hutbe, Parkhinweis
- [ ] Angebote: Tage und Zeiten für Koranschule, Frauen, Jugend
- [ ] Termine mit Datum (Kermes usw.)
- [ ] Instagram-Handle (Konto wird angelegt), dann `instagram` in `config.ts`
- [ ] Neubau: Grundstück, Baubeginn, Visualisierung
- [ ] Akzentfarbe: Gonca (Rosé) oder Pirinç (Messing)
- [ ] Slogan duzt („Deine Moschee …“), Rest siezt: bestätigen
- [ ] Fotos (Shooting): Motive und Formate stehen an jeder Bildfläche

## Gegenlesen durch Imam und Vorstand
- [ ] Gebet: wirklich alle fünf Gebete in Gemeinschaft?
- [ ] Begleitung durch den Imam (Trauerfälle, Hochzeiten)
- [ ] Kermes: Speisen, Erlös
- [ ] Iftar: Sind Nachbarn eingeladen?
- [ ] Kandil-Nächte
- [ ] Warum Gül? (Formulierung mit s.a.w. / s.a.s.)
- [ ] Kleidung / Kopftuch
- [ ] Fotoregel

## Neue Kurztexte (nicht aus dem Prototyp, bitte prüfen)
- [x] „Durch das Tor“ / „Buyurun“ (Hinweis im Hero zum Scrollen), TR von Selim bestätigt
- [ ] Türkischer Vereinsname im Fließtext („Bad Segeberg DİTİB Türk İslam Cemiyeti“?) mit dem Vorstand klären
- [ ] Türkische Fassungen von: „Für heute liegen noch keine Zeiten vor“, Countdown „{h} sa. {m} dk. sonra“, „PayPal hesabı henüz teyit edilmedi“, „Kopyalandı“, 404-Seite, Hinweis auf den Rechtsseiten
