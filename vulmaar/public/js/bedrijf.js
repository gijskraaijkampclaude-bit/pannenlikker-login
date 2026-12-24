import { h, rauw, $, $$, api, zet, meld, euro, datum, meer, formulier, vak, tijdlijn, kopieer, verklein, voluit, DEMO } from './hulp.js';
import { vraag, toonDialoog, sluitDialoog } from './dialoog.js';
import { skyline } from './straat.js';
import { offertePapier, factuurstand, doePrint } from './papier.js';

export const STATUS = { concept: 'Concept', ingediend: 'Ingediend', open: 'Open', gesloten: 'Gesloten', ingekocht: 'Wordt ingepakt', afgerond: 'Verzonden' };
export const vlag = (s) => h`<span class="vlag ${s}">${STATUS[s]}</span>`;
export const voortgang = (n, van) => h`<div class="meter" role="img" aria-label="${n} van ${van} klaar"><i style="width:${van ? 100 * n / van : 0}%"></i></div>`;
const plus = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
/** De werkgever ziet euro's, met erachter wat zijn team ziet. */
export const bedrag = (n) => `€ ${n}`;
const vandaag = () => new Intl.DateTimeFormat('sv-SE').format(new Date());

export const bedrijfstabs = (nu) => h`<nav class="tabs scroll" aria-label="Je bedrijf">${[['bedrijf', 'Acties'], ['facturen', 'Facturen'], ['gegevens', 'Gegevens']].map(([k, t]) => h`<a href="#${k}" ${k === nu ? h`aria-current="page"` : ''}>${t}</a>`)}</nav>`;
/** De bedrijfsgegevens die op de offerte en factuur komen. */
const klantvelden = (g) => { const v = (n, t, x = 'required', u) => h`<div class="veld"><label for="k-${n}">${t}</label><input id="k-${n}" name="${n}" value="${g[n] ?? ''}" ${rauw(x)}>${u && h`<small>${u}</small>`}</div>`;
  return h`<div class="twee">${v('naam', 'Bedrijfsnaam')}${v('contact', 'Contactpersoon')}</div><div class="twee">${v('kvk', 'KVK-nummer', 'required inputmode="numeric" pattern="[0-9]{8}" data-uitleg="Een KVK-nummer heeft acht cijfers."')}${v('btw_id', 'Btw-id (mag leeg)', '', 'Bijvoorbeeld NL123456789B01')}</div>
    ${v('adres', 'Factuuradres, straat en huisnummer', 'required autocomplete="street-address"')}<div class="twee">${v('postcode', 'Postcode', 'required autocomplete="postal-code"')}${v('plaats', 'Plaats')}</div><div class="twee">${v('factuur_email', 'E-mailadres voor facturen (mag leeg)', 'type="email" data-uitleg="Vul een adres in zoals naam@bedrijf.nl."', 'Laat leeg om ze zelf te krijgen')}${v('telefoon', 'Telefoonnummer (mag leeg)', 'type="tel"')}</div>`; };
export async function toonGegevens(el) {
  zet(el, h`<section class="blad midden">${bedrijfstabs('gegevens')}<h1>Bedrijfsgegevens</h1><p>Deze gegevens komen op je volgende offerte en factuur. Een factuur die er al is, verandert niet.</p><form id="gform">${klantvelden(await api('gegevens'))}<div><button class="knop" type="submit">Gegevens bewaren</button></div></form></section>`);
  formulier($('#gform'), async (v) => { await api('gegevens.bewaren', v); meld('Gegevens bewaard.'); });
}

export async function toonBedrijf(el, ik) {
  const l = await api('acties');
  zet(el, h`<section class="paginakop"><div><div><h1>${ik.naam}</h1><p>Elke actie is één moment waarop je team een pakket kiest.</p></div>${l.length > 0 && h`<a class="knop groot" href="#nieuw">Nieuwe actie</a>`}</div>${skyline}</section><section class="blad">${bedrijfstabs('bedrijf')}
    ${l.length ? h`<ul class="acties">${l.map((a) => h`<li><a href="#actie-${a.id}"><span><b>${a.naam}</b><small>${bedrag(a.budget)} per persoon, sluit ${datum(a.deadline, true)}, bezorgd ${datum(a.bezorgd, true)}</small></span><span>${voortgang(a.kosten.klaar, a.kosten.aantal)}<small>${a.kosten.klaar} van ${a.kosten.aantal} klaar</small></span>${vlag(a.status)}</a></li>`)}</ul>`
      : h`<div class="leeg"><h2>Maak je eerste actie</h2><p>Kies een budget en je datums, en voeg daarna je team toe. Je zit nergens aan vast tot je akkoord geeft op de offerte.</p><a class="knop" href="#nieuw">Nieuwe actie</a></div>`}</section>`);
}

export async function toonActieForm(el, id) {
  const [{ producten, doorloop }, oud] = await Promise.all([api('assortiment'), id ? api('actie', { id }) : null]);
  const cats = [...new Set(producten.map((p) => p.categorie))], nu = vandaag(), loopt = oud?.status === 'open';
  const a = oud ?? { naam: '', budget: 50, start: nu, deadline: plus(nu, 21), bezorgd: plus(nu, 38), herinner: 3, soorten: '', levering: 'keuze', adres: '', boodschap: '', kleur: 'groen', logo: '', doneren: 1, geen_keuze: 'standaard' };
  const mag = a.soorten ? a.soorten.split('|') : cats; let logo = a.logo;
  const kies = (naam, w, t, u) => h`<label class="keus"><input type="radio" name="${naam}" value="${w}" ${a[naam] === w ? h`checked` : ''}><span><b>${t}</b>${u}</span></label>`;
  const opt = (naam, l) => l.map(([w, t]) => h`<option value="${w}" ${String(a[naam]) === String(w) ? h`selected` : ''}>${t}</option>`);
  const deel = (t, u, v) => h`<div class="deel"><div><h2>${t}</h2><p class="klein">${u}</p></div><div class="velden">${v}</div></div>`;
  const dag = (naam, label, uitleg) => h`<div class="veld"><label for="${naam}">${label}</label><input id="${naam}" name="${naam}" type="date" value="${a[naam]}" required>${uitleg && h`<small>${uitleg}</small>`}</div>`;
  zet(el, h`<section class="blad midden"><a class="terug" href="${id ? `#actie-${id}` : '#bedrijf'}">Terug</a><h1>${id ? 'Actie aanpassen' : 'Nieuwe actie'}</h1>${loopt && h`<p class="uitleg">De actie loopt. Budget, assortiment en bezorging staan vast. Datums, boodschap en uitstraling kun je nog wijzigen.</p>`}<form id="actieform">
    ${!loopt && deel('Budget', 'Geef iemand een ander bedrag? Dat stel je straks per persoon in.', h`<div class="veld"><label for="naam">Naam van de actie</label><input id="naam" name="naam" value="${a.naam}" maxlength="100" placeholder="Kerst 2027" required></div>
      <div class="veld"><label for="budget">Budget per persoon, in euro exclusief btw <output></output></label><input id="budget" name="budget" type="number" inputmode="numeric" min="5" max="1000" step="5" value="${a.budget}" data-uitleg="Kies een bedrag van 5 tot en met 1000, in stappen van 5." required><small>Je team ziet geen euro's maar vakjes. Eén vakje is € 5.</small></div>`)}
    ${deel('Planning', `Tussen sluiten en bezorgen hebben we minstens ${doorloop} dagen nodig om in te kopen en in te pakken.`, h`<div class="drie">${loopt ? '' : dag('start', 'Kiezen vanaf')}${dag('deadline', 'Kiezen tot en met')}${dag('bezorgd', 'Uiterlijk bezorgd')}</div><div id="lijn"></div>
      <div class="veld"><label for="herinner">Automatische herinnering</label><select id="herinner" name="herinner">${opt('herinner', [[0, 'Geen herinnering'], [1, '1 dag voor sluiting'], [3, '3 dagen voor sluiting'], [5, '5 dagen voor sluiting'], [7, '7 dagen voor sluiting']])}</select><small>Alleen voor wie nog niet klaar is en een e-mailadres heeft</small></div>`)}
    ${!loopt && deel('Bezorging', 'Heb je meer locaties? Dan kiest iedereen zelf waar het pakket heen gaat.', h`<fieldset><legend class="sr">Waar gaan de pakketten heen?</legend>${kies('levering', 'keuze', 'Iedereen kiest zelf', 'Naar het werk of naar huis. Je betaalt € 8,50 per pakket dat naar huis gaat.')}${kies('levering', 'bedrijf', 'Alles naar het werk', 'Je deelt de pakketten zelf uit.')}${kies('levering', 'thuis', 'Alles naar huis', '€ 8,50 per pakket.')}</fieldset>
      <div class="veld"><label for="adres">Adres van het werk, één per regel</label><textarea id="adres" name="adres" rows="2" maxlength="2000" required>${a.adres}</textarea></div>`)}
    ${!loopt && deel('Assortiment', 'Zet uit wat je niet wilt aanbieden.', h`<fieldset><legend class="sr">Soorten producten</legend><div class="vinken">${cats.map((c) => h`<label class="vink"><input type="checkbox" name="soorten" data-lijst value="${c}" ${mag.includes(c) ? h`checked` : ''}>${c}</label>`)}</div></fieldset><p class="rij"><button class="link" type="button" data-doe="alles">Alles aan</button><button class="link" type="button" data-doe="niets">Alles uit</button></p>`)}
    ${deel('Uitstraling', 'Je team ziet jouw logo, kleur en boodschap.', h`<div class="veld"><label for="boodschap">Boodschap aan je team (mag leeg)</label><textarea id="boodschap" name="boodschap" rows="3" maxlength="600">${a.boodschap}</textarea></div>
      <fieldset class="kleuren"><legend>Kleur</legend>${['groen', 'blauw', 'rood', 'grijs'].map((k) => h`<label data-kleur="${k}"><input type="radio" name="kleur" value="${k}" ${a.kleur === k ? h`checked` : ''}><i></i>${k[0].toUpperCase() + k.slice(1)}</label>`)}</fieldset>
      <div class="veld"><label for="logobestand">Logo (mag leeg)</label><input id="logobestand" type="file" accept="image/png,image/jpeg,image/webp"><small>PNG, JPG of WebP</small><div id="logobeeld"></div></div>`)}
    ${!loopt && deel('Als het anders loopt', 'Wat gebeurt er met een open keuze of een restbedrag?', h`<fieldset><legend>Iemand kiest niets</legend>${kies('geen_keuze', 'standaard', 'Wij kiezen een pakket', 'Met dingen die veel mensen lekker vinden, bezorgd op het werk.')}${kies('geen_keuze', 'niets', 'Er komt geen pakket', 'Je betaalt er dan ook niets voor.')}</fieldset>
      <label class="keus"><input type="checkbox" name="doneren" ${a.doneren ? h`checked` : ''}><span><b>Restbedrag mag naar de voedselbank</b>Je medewerker beslist. Jij betaalt het geschonken bedrag.</span></label>`)}
    <div class="deel onderaan"><div></div><div><button class="knop" type="submit">${id ? 'Wijzigingen bewaren' : 'Actie maken'}</button></div></div></form></section>`);
  const f = $('#actieform'), dd = () => ({ start: f.start?.value ?? a.start, deadline: f.deadline.value, bezorgd: f.bezorgd.value });
  const lijn = () => { const d = dd(); f.start?.setAttribute('min', nu); f.deadline.min = d.start > plus(nu, 1) ? d.start : plus(nu, 1); if (d.deadline) f.bezorgd.min = plus(d.deadline, doorloop); $('#lijn').innerHTML = tijdlijn(d); };
  const beeld = () => zet($('#logobeeld'), logo ? h`<div class="rij"><img src="${logo}" alt="Je logo"><button type="button" class="link" data-doe="logoweg">Verwijder logo</button></div>` : '');
  // Schuift de sluitdatum op, dan schuift de bezorgdatum mee als dat nodig is.
  f.addEventListener('change', async (e) => {
    if (e.target.id === 'deadline' && f.deadline.value && f.bezorgd.value < plus(f.deadline.value, doorloop)) { f.bezorgd.value = plus(f.deadline.value, doorloop); meld('We hebben de bezorgdatum mee opgeschoven.'); }
    if (e.target.id === 'logobestand' && e.target.files[0]) { try { logo = await verklein(e.target.files[0], 320, 160); beeld(); } catch { meld('Dit bestand kunnen we niet lezen. Kies een PNG, JPG of WebP.', 'mis'); } }
    lijn();
  });
  const vakken = () => { const n = Number(f.budget?.value); if (f.budget) $('output', f).textContent = n >= 5 && n % 5 === 0 ? vak(n) : ''; };
  f.addEventListener('input', vakken); vakken(); lijn(); beeld();
  for (const d of $$('input[type=date]', f)) d.dataset.uitleg = d.id === 'bezorgd' ? `Kies een datum minstens ${doorloop} dagen na de sluitdatum.` : d.id === 'deadline' ? 'Kies een datum na de eerste keuzedag.' : 'Kies vandaag of later.';
  formulier(f, async (v) => { v.logo = logo; const r = id ? await api('actie.wijzigen', { ...v, herinner: Number(v.herinner), id }) : await api('actie.maken', { ...v, herinner: Number(v.herinner) }); location.hash = `#actie-${r.id}`; });
  const zetAlle = (aan) => $$('[name=soorten]', f).forEach((c) => { c.checked = aan; });
  return { doe: { alles: () => zetAlle(true), niets: () => zetAlle(false), logoweg() { logo = ''; $('#logobestand').value = ''; beeld(); } } };
}
export async function toonActie(el, id) {
  let a = await api('actie', { id }), zoek = '', klant = a.offerte && a.status === 'ingediend' ? await api('gegevens') : null;
  const link = (m) => `${location.href.split('#')[0]}#c-${m.code}`;
  const bericht = (m) => `Hoi ${m.naam.split(' ')[0]}, je mag dit jaar zelf je pakket samenstellen. Je hebt een doos met ${vak(m.budget ?? a.budget)} en kunt kiezen tot en met ${datum(a.deadline)}: ${link(m)}`;
  const kan = () => ['concept', 'open'].includes(a.status) || (a.status === 'ingediend' && !a.offerte);
  const demohint = (tekst, rol, knop) => DEMO && h`<div class="tip"><div><b>In de demo speel je alle rollen</b><p>${tekst}</p></div><button class="knop tweede" data-doe="rol" data-id="${rol}">${knop}</button></div>`;
  const teken = () => {
    const k = a.kosten, wacht = k.aantal - k.klaar, links = a.status === 'open' && a.medewerkers.some((m) => m.code);
    const rij = (t, n) => n > 0 && h`<tr><td>${t}</td><td>${euro(n)}</td></tr>`;
    zet(el, h`<section class="blad"><a class="terug" href="#bedrijf">Alle acties</a><div class="kop"><div><h1>${a.naam} ${vlag(a.status)}</h1><p>${bedrag(a.budget)} per persoon, je team ziet ${vak(a.budget)}</p></div>
      <div class="rij">${['concept', 'open'].includes(a.status) && h`<a class="knop tweede" href="#wijzig-${a.id}">Aanpassen</a>`}${a.status === 'concept' && k.aantal >= a.minimum && h`<button class="knop" data-doe="indienen">Vraag de offerte aan</button>`}${a.status === 'ingediend' && h`<button class="link" data-doe="terughalen">Terug naar concept</button>`}
      ${a.magKiezen && wacht > 0 && h`<button class="knop" data-doe="herinner">Herinner ${meer(wacht, 'collega', "collega's")}</button>`}</div></div>${tijdlijn(a)}
      ${a.status === 'concept' && k.aantal < a.minimum && h`<div class="tip"><div><b>Voeg nog ${meer(a.minimum - k.aantal, 'medewerker', 'medewerkers')} toe</b><p>Een offerte aanvragen kan vanaf ${a.minimum} pakketten.</p></div>${DEMO && h`<button class="knop tweede" data-doe="vulnamen">Vul met voorbeeldnamen</button>`}</div>`}
      ${a.status === 'ingediend' && !a.offerte && h`<p class="uitleg">We kijken je actie na en sturen je de offerte. Je krijgt een mail zodra hij klaarstaat. Pas na jouw akkoord krijgt je team de uitnodiging.</p>${demohint('In het echt kijkt Vulmaar de actie na. Hier stuur je de offerte zelf, als magazijn.', 'beheer', 'Ga verder als magazijn')}`}
      ${klant && a.status === 'ingediend' && h`<section class="offerte"><h2>Je offerte</h2>${offertePapier(a.offerte)}<form id="akkoord"><h2>Akkoord geven</h2><p>Kloppen je gegevens? Na je akkoord ${a.start > vandaag() ? `krijgt je team op ${datum(a.start)} de uitnodiging` : 'krijgt je team meteen de uitnodiging'}.${a.offerte.voorschot > 0 && ` Je krijgt ook een voorschotnota van ${euro(a.offerte.voorschot)}.`}</p>${klantvelden(klant)}
        <div class="twee"><div class="veld"><label for="tekenaar">Naam van wie akkoord geeft</label><input id="tekenaar" name="tekenaar" value="${klant.contact}" required></div><div class="veld"><label for="inkoopnummer">Inkoopnummer op de factuur (mag leeg)</label><input id="inkoopnummer" name="inkoopnummer" maxlength="60"></div></div>
        <div class="veld"><label class="vink lang"><input type="checkbox" name="voorwaarden" required data-uitleg="Vink dit aan om akkoord te geven."><span>Ik mag namens ${klant.naam} bestellen en ga akkoord met de offerte en de <button type="button" class="link" data-doe="lees" data-id="voorwaarden">algemene voorwaarden</button>.</span></label></div>
        <div class="veld"><label class="vink lang"><input type="checkbox" name="verwerker" required data-uitleg="Vink dit aan om akkoord te geven."><span>Ik ga akkoord met de <button type="button" class="link" data-doe="lees" data-id="verwerkersovereenkomst">verwerkersovereenkomst</button> voor de gegevens van mijn team.</span></label></div>
        <div><button class="knop groot" type="submit">Geef akkoord op hoogstens ${euro(a.offerte.maximaal)}</button></div></form></section>`}
      ${a.akkoord && h`<p class="uitleg goed">Akkoord gegeven door ${a.akkoord.naam} op ${voluit(a.akkoord.op)}. <a href="#offerte-${a.id}">Bekijk de offerte</a></p>`}${a.facturen.filter((f) => f.voorschot && !f.betaald && !f.gecrediteerd).map((f) => h`<p class="uitleg">Betaal het voorschot van ${euro(f.incl)} uiterlijk ${voluit(f.vervalt)}. Zodra het binnen is, kunnen we na de sluitdatum inkopen. <a href="#factuur-${f.id}">Bekijk de voorschotnota</a></p>`)}
      ${a.status === 'open' && demohint('De uitnodigingen staan bij Mail, bovenaan. Open er een en kies een pakket als medewerker.', 'post', 'Bekijk de mail')}
      <div class="tweekolom"><div>
        <div class="kop"><h2>Je team</h2><p>${k.klaar} van ${k.aantal} klaar</p></div>${k.aantal > 0 && k.aantal <= 250 ? h`<div class="team"><div class="raampjes" role="img" aria-label="${k.klaar} van ${k.aantal} klaar. Elk verlicht raam is een collega die klaar is.">${Array.from({ length: k.aantal }, (_, i) => h`<i class="${i < k.klaar ? 'aan' : ''}"></i>`)}</div></div>` : voortgang(k.klaar, k.aantal)}
        ${kan() && h`<form id="voeg1" class="inlijn"><div class="veld"><label for="n1">Naam</label><input id="n1" name="naam" autocomplete="off" required></div><div class="veld"><label for="e1">E-mailadres (mag leeg)</label><input id="e1" name="email" type="email" autocomplete="off" data-uitleg="Vul een adres in zoals naam@bedrijf.nl."></div><div class="veld kort"><label for="b1">Budget</label><input id="b1" name="budget" type="number" min="5" max="1000" placeholder="${a.budget}" data-uitleg="5 tot 1000"></div><button class="knop" type="submit">Toevoegen</button></form>
        <details><summary>Of plak een hele lijst</summary><form id="voeg"><div class="veld"><label for="lijst">Eén persoon per regel: naam, e-mailadres, eigen budget</label><textarea id="lijst" name="lijst" rows="5" placeholder="Sanne Vos, sanne@bedrijf.nl, 75" required></textarea><small>Plakken uit Excel kan ook. E-mailadres en budget mag je weglaten. Een budget gaat in stappen van € 5.</small></div><button class="knop tweede" type="submit">Lijst toevoegen</button></form></details>`}
        ${k.aantal > 0 && h`<div class="zoekrij"><label class="zoek"><span class="sr">Zoek een medewerker</span><input id="zoekm" type="search" placeholder="Zoek op naam" value="${zoek}"></label>${links && h`<button class="link" data-doe="allelinks">Kopieer alle links</button>${!DEMO && h`<button class="link" data-doe="print">Print kaartjes</button>`}`}</div>
        <div class="tabel"><table class="mensen"><thead><tr><th>Naam</th><th>Budget</th><th>Status</th><th>Persoonlijke link</th><th><span class="sr">Verwijderen</span></th></tr></thead><tbody id="mensen">${mensen()}</tbody></table></div>`}
        <p class="klein">Je ziet wie klaar is, niet wat iemand kiest of waar iemand woont. Een persoonlijke link geeft toegang tot het pakket, dus stuur hem alleen naar die persoon. Zodra iemand begint, verdwijnt de link hier.</p></div>
      <aside><h2>${kan() ? 'Kosten tot nu toe' : 'Kosten'}</h2><table><tbody>${rij('Producten, 9% btw', k.laag)}${rij('Producten, 21% btw', k.hoog)}${rij('Cadeaukaarten, geen btw', k.kaarten)}${rij(`Inpakken, ${meer(k.dozen, 'pakket', 'pakketten')}`, k.inpak)}${rij(`Thuisbezorgen, ${k.thuis}×`, k.bezorg)}${rij('Gift aan de voedselbank', k.donatie)}
        <tr class="som"><td>Exclusief btw</td><td>${euro(k.ex)}</td></tr>${rij('Btw 9%', k.btw9)}${rij('Btw 21%', k.btw21)}<tr class="som"><td>Inclusief btw</td><td>${euro(k.incl)}</td></tr></tbody></table>
        <p class="klein">Het wordt nooit meer dan ${euro(k.maximaal)} exclusief btw. Budget dat overblijft, betaal je niet.</p>${a.status === 'open' && h`<p class="klein">Een extra medewerker kost hoogstens ${euro(a.perExtra)}.</p>`}${!kan() && k.incl > 0 && h`<p class="klein">Voor de werkkostenregeling reken je met ${euro(k.incl)}, inclusief btw.</p>`}${a.facturen.length > 0 && h`<h2>Facturen</h2><ul class="faclijst">${a.facturen.map((f) => h`<li><a href="#factuur-${f.id}">${f.voorschot === 1 ? 'Voorschot ' : ''}${f.nummer}</a><span class="vlag ${factuurstand(f)[0]}">${factuurstand(f)[1]}</span></li>`)}</ul>`}</aside></div>
      ${a.bedankjes.length > 0 && h`<div><h2>Bedankjes van je team</h2><ul class="bedankjes">${a.bedankjes.map((b) => h`<li><q>${b.tekst}</q><small>${b.naam}</small></li>`)}</ul></div>`}
      ${a.status === 'concept' && !a.facturen.length && h`<p><button class="link" data-doe="verwijder">Concept verwijderen</button></p>`}
      <div class="kaartjes" aria-hidden="true">${a.medewerkers.filter((m) => m.code && a.status === 'open').map((m) => h`<div><b>${m.naam}</b><p>Stel zelf je pakket samen. Kiezen kan tot en met ${datum(a.deadline)}.</p><p class="code">${m.code}</p><small>${location.host}/#code</small></div>`)}</div></section>`);
    if ($('#akkoord')) formulier($('#akkoord'), async (v) => { a = await api('offerte.akkoord', { ...v, id }); klant = null; teken(); scrollTo(0, 0); meld(vandaag() < a.start ? 'Akkoord ontvangen. De uitnodigingen gaan op de eerste keuzedag.' : 'Akkoord ontvangen. Je team krijgt nu de uitnodiging.'); });
    const na = (r) => { a = r.actie; teken(); meld(`${meer(r.toegevoegd, 'persoon', 'personen')} toegevoegd${r.overgeslagen ? `, ${r.overgeslagen} stond al in de lijst` : ''}.`); };
    if (kan()) {
      formulier($('#voeg'), async (v) => na(await api('medewerkers.toevoegen', { id, lijst: v.lijst })));
      formulier($('#voeg1'), async (v) => { na(await api('medewerkers.toevoegen', { id, lijst: [v.naam.replace(/[,;\t\n]/g, ' '), v.email, v.budget].join(',') })); $('#n1').focus(); });
    }
  };
  const mensen = () => a.medewerkers.filter((m) => m.naam.toLowerCase().includes(zoek.toLowerCase())).map((m) => {
    const budgetVrij = a.status === 'concept' || (a.status === 'open' && m.status === 'uitgenodigd'), b = bedrag(m.budget ?? a.budget);
    return h`<tr><td>${m.naam}<small>${m.email || 'geen e-mailadres'}</small></td><td>${budgetVrij ? h`<button class="link" data-doe="budget" data-id="${m.id}" aria-label="Budget van ${m.naam} wijzigen, nu ${b}">${b}</button>` : b}</td><td>${m.pak === 'verzonden' ? 'Verzonden' : m.automatisch ? 'Niets gekozen' : { uitgenodigd: 'Nog niet begonnen', bezig: 'Bezig', klaar: 'Klaar' }[m.status]}</td>
      <td>${a.status !== 'open' ? (kan() ? 'Na akkoord' : '') : m.code ? h`<span class="knopjes"><button class="mini" data-doe="link" data-id="${m.id}" aria-label="Kopieer de link van ${m.naam}">Link</button><button class="mini" data-doe="bericht" data-id="${m.id}" aria-label="Kopieer een bericht voor ${m.naam}">Bericht</button></span>` : 'In gebruik'}</td>
      <td>${kan() && h`<button class="link" data-doe="weg" data-id="${m.id}" data-naam="${m.naam}" aria-label="${m.naam} verwijderen">Verwijder</button>`}</td></tr>`; });
  el.oninput = (e) => { if (e.target.id === 'zoekm') { zoek = e.target.value; $('#mensen').innerHTML = h`${mensen()}`; } };
  const wie = (x) => a.medewerkers.find((m) => m.id === Number(x));
  teken();
  return { doe: {
    async indienen() { if (await vraag('Offerte aanvragen?', `Je krijgt een offerte van hoogstens ${euro(a.kosten.maximaal)} exclusief btw. Je betaalt pas na je akkoord en zit tot dan nergens aan vast.`, 'Vraag de offerte aan')) { a = await api('actie.indienen', { id }); teken(); } },
    async terughalen() { if (await vraag('Terug naar concept?', 'De offerte vervalt. Je kunt alles weer aanpassen en later opnieuw een offerte aanvragen.', 'Terug naar concept')) { a = await api('actie.terughalen', { id }); klant = null; teken(); } },
    async vulnamen() { const r = await api('medewerkers.toevoegen', { id, lijst: ['Anna Boer', 'Bas Koster', 'Carla Smits', 'Dilan Yilmaz', 'Erik Maas', 'Femke Brouwer', 'Gijs Peters', 'Hanna Vermeer', 'Imran Aziz', 'Julia de Haan'].map((n) => `${n}, ${n.toLowerCase().replaceAll(' ', '.')}@voorbeeld.nl`).join('\n') }); a = r.actie; teken(); },
    rol: (r) => r === 'post' ? $('.demobalk [data-r=post]').click() : DEMO.wissel(r),
    async herinner() { const r = await api('herinneren', { id }); meld(`${meer(r.aantal, 'herinnering staat', 'herinneringen staan')} klaar om te versturen.`); },
    link: (x) => kopieer(link(wie(x)), `Link van ${wie(x).naam} gekopieerd.`), bericht: (x) => kopieer(bericht(wie(x)), `Bericht voor ${wie(x).naam} gekopieerd.`),
    allelinks: () => kopieer(a.medewerkers.filter((m) => m.code).map((m) => `${m.naam}\t${link(m)}`).join('\n'), 'Alle links gekopieerd. Je kunt ze in Excel plakken.'),
    budget(x) { const m = wie(x);
      toonDialoog(h`<form id="budgetform"><h2 id="dialoogtitel">Budget van ${m.naam}</h2><div class="veld"><label for="pb">Budget in euro</label><input id="pb" name="budget" type="number" min="5" max="1000" step="5" value="${m.budget ?? ''}" placeholder="${a.budget}" data-uitleg="Kies een bedrag van 5 tot en met 1000, in stappen van 5."><small>Laat leeg voor het gewone budget van ${bedrag(a.budget)}</small></div><button class="knop" type="submit">Budget bewaren</button></form>`);
      formulier($('#budgetform'), async (v) => { a = await api('medewerker.budget', { id, medewerker: m.id, budget: v.budget }); sluitDialoog(); teken(); }); },
    async weg(x, k) { if (await vraag(`${k.dataset.naam} verwijderen?`, 'De link werkt dan niet meer en een gekozen pakket gaat verloren.', 'Verwijderen')) { a = await api('medewerker.verwijderen', { id, medewerker: Number(x) }); teken(); } },
    async verwijder() { if (await vraag('Concept verwijderen?', 'De actie en de lijst met medewerkers zijn dan weg.', 'Verwijderen')) { await api('actie.verwijderen', { id }); location.hash = '#bedrijf'; } },
    ...doePrint,
  } };
}
