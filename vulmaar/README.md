# Vulmaar

Webshop waarin medewerkers met een budget hun eigen kerstpakket samenstellen.

- **Medewerker**: opent zijn pakket met een persoonlijke link of code, kiest producten, kiest bezorging en kan een restbedrag weggeven. Een persoonlijk account mag, maar hoeft niet.
- **Werkgever**: stelt per actie budget, planning (kiezen vanaf, kiezen tot en met, uiterlijk bezorgd), herinnering, adressen, assortiment, logo en kleur in. Ziet wie klaar is, niet wat iemand kiest.
- **Magazijn**: keurt acties goed, krijgt een inkooplijst per leverancier, werkt paklijsten af en beheert producten.

Het bedrijfsplan staat in `docs/bedrijfsplan.html`, de rekensom erachter in `docs/rekenmodel.js`.

## Uitproberen

Node 22.13 of nieuwer. De server zelf heeft geen pakketten nodig.

    npm run voorbeeld    # http://localhost:3000, gevuld met een verzonnen bedrijf; inloggegevens staan in de uitvoer
    npm test
    npm install && npm run demo   # versie zonder server, in demo/

## Live zetten

GitHub Pages kan dit niet draaien: er is een server met een schijf nodig. De `Dockerfile` werkt op elke host met een vaste schijf op `/app/data`.

| Variabele | Waarvoor |
|---|---|
| `ADRES` | Adres van de site, bijvoorbeeld `https://vulmaar.nl`. Met https worden cookies beveiligd. |
| `BEHEER_EMAIL`, `BEHEER_WACHTWOORD` | Inlog voor het magazijn |
| `RESEND_API_KEY`, `MAIL_VAN` | Mail versturen via Resend. Zonder deze twee blijven berichten in de wachtrij. |
| `ACHTER_PROXY=1` | Alleen zetten als een proxy ervoor `X-Forwarded-For` invult |
| `DATABASE` | Pad naar het SQLite-bestand |

Zet `VOORBEELD` nooit aan op de echte site: de wachtwoorden staan in de code.

## Nog te doen voor de eerste echte klant

- Prijzen en leveranciers in `kern/producten.js` zijn schattingen. Vraag inkoopprijzen op en vul ze in bij Producten. Het bestand vult alleen een lege database.
- Ingrediënten, allergenen, voedingswaarde, netto-inhoud en fabrikant van het echte etiket. Zet een product pas daarna op gecontroleerd.
- Productfoto's van de leverancier. De foto's in `public/foto` komen van Pexels en laten het soort product zien; de bron per foto staat in `public/foto/fotos.txt`.
- Privacyverklaring, algemene voorwaarden en verwerkersovereenkomst op de site.
- Wachtwoord vergeten: dat bestaat nog niet.
- Facturen maak je zelf met de bedragen uit het kostenoverzicht; er is geen koppeling met boekhouding of betalingen.
- Verzending met Resend is geschreven maar niet met een echt account getest.
- Elke nacht een kopie van de database buiten de server.

## Hoe het in elkaar zit

`kern/dienst.js` bevat alle regels en draait in de server én in de demo. `server.js` doet http, cookies en mail. `public/` is de webshop, zonder bouwstap. Bedragen staan in centen, exclusief btw; één punt is € 1.
