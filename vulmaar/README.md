# Vulmaar

Webshop waarin medewerkers met een budget hun eigen kerstpakket samenstellen.

- **Medewerker**: opent zijn pakket met een persoonlijke link of code, vertelt waar hij van houdt, vult een doos met vakjes (één vakje is € 5) uit suggesties, kant-en-klare sets of alle winkels, met een eigen wens of met een cadeaukaart, en kiest de bezorging. Wat overblijft gaat op een cadeaukaart, naar de voedselbank of blijft leeg. Een persoonlijk account mag, maar hoeft niet.
- **Werkgever**: vraagt een offerte aan, geeft online akkoord en vindt zijn facturen terug. Stelt per actie budget, planning (kiezen vanaf, kiezen tot en met, uiterlijk bezorgd), herinnering, adressen, assortiment, logo en kleur in. Ziet wie klaar is, niet wat iemand kiest.
- **Magazijn**: stuurt offertes, krijgt een inkooplijst per winkel met links en prijzen, ziet per persoon welke eigen wens er is, werkt paklijsten af, maakt facturen en creditnota's, en beheert producten, foto's en bedrijfsgegevens.

Het bedrijfsplan staat in `docs/bedrijfsplan.html`, de rekensom erachter in `docs/rekenmodel.js`. Wat bol en concurrenten bieden en wat wij overnamen, staat in `docs/aanbod-en-zoeken.md`. Welke regels gelden en wat je zelf moet doen, staat in `docs/wetten-en-regels.md`.

## Uitproberen

Node 22.13 of nieuwer. De server zelf heeft geen pakketten nodig.

    npm run voorbeeld    # http://localhost:3000, gevuld met een verzonnen bedrijf; inloggegevens staan in de uitvoer
    npm test
    npm run prijzen      # zoekt de winkelprijzen opnieuw op en zegt wat afwijkt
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

In het magazijn staat bij Acties een lijst met stappen. Begin met je bedrijfsgegevens bij Instellingen: zonder die gegevens kun je geen offerte of factuur maken.

- Prijzen in `kern/producten.js` zijn gewone winkelprijzen van december 2026, met de bron in `kern/bronnen.js`. Draai `npm run prijzen` voor elke actie en vraag zakelijke korting. Het bestand voegt bij het opstarten alleen nieuwe producten toe; wat het magazijn heeft gewijzigd, blijft staan.
- Leeftijden zijn een richtlijn. Neem voor speelgoed de leeftijd en waarschuwingen van de verpakking over, en controleer of er een CE-markering op staat.
- Ingrediënten, allergenen, voedingswaarde, netto-inhoud en fabrikant van het echte etiket. Zet een product pas daarna op gecontroleerd.
- Productfoto's van de leverancier. De foto's in `public/foto` zijn vrij te gebruiken en laten het soort product zien; de bron per foto staat in `public/foto/fotos.txt`.
- De privacyverklaring, algemene voorwaarden en verwerkersovereenkomst staan op de site als concept. Laat een jurist ze nakijken en zet dat aan bij Instellingen.
- Na een akkoord stuurt de site een voorschotnota (60%, aan te passen bij Instellingen). Een actie komt pas op de inkooplijst als die op betaald staat. Laat je boekhouder kijken of de voorschotnota zonder btw mag.
- Facturen maakt de site zelf, met een doorlopend nummer. Je zet ze zelf op betaald: er is geen koppeling met je bank, iDEAL of boekhouding.
- Verzending met Resend is geschreven maar niet met een echt account getest.
- De server bewaart zeven reservekopieën in `data/reserve`. Zet die elke nacht ook ergens buiten de server neer.

## Zoeken en filteren

`public/js/zoek.js` is de zoekmachine: puur JavaScript, zonder dienst van buiten. Per product tellen naam, merk, groep, `zoek` (extra zoekwoorden), soort en omschrijving mee. Vindt iemand iets niet? Vul in het magazijn bij Producten extra zoekwoorden in. Synoniemen en persoonswoorden staan bovenin het bestand. Onder Berichten zie je wat klanten misten.

## Twee kanten

- **Voorkant voor werkgevers**: de homepage (`thuis.js`), de vaste pagina's en het assortiment. Het menu en de knoppen gaan alleen over kerstpakketten geven.
- **Kant voor medewerkers**: alleen via de link `#c-…` of een code op `#code`. Eerst de voordeur, dan de vraag waar je van houdt, dan kiezen (`doos.js`). Daar staat geen menu voor werkgevers.

Het tekenwerk staat in `straat.js` en `straat.css`, de vallende sneeuw en de sneeuw op de knoppen in `sneeuw.js`, de rest van de vormgeving in `stijl.css`. Een productsoort krijgt vanzelf een eigen winkel; welke foto in de etalage ligt, staat in `BORD` in `winkel.js`.

## Hoe het in elkaar zit

`kern/dienst.js` bevat alle regels en draait in de server én in de demo. `server.js` doet http, cookies en mail. `public/` is de webshop, zonder bouwstap: `paginas.js` heeft de vaste en juridische pagina's, `papier.js` de offerte en factuur. Pas je de voorwaarden aan, wijzig dan ook `VOORWAARDEN` in `kern/dienst.js`, want die versie wordt bij elk akkoord bewaard. Bedragen staan in centen, exclusief btw; het budget staat in hele euro's (`munten`) en een vakje is € 5.
