import { h, $, api, zet, meld, euro, datum, meer, formulier, DEMO } from './hulp.js';
import { vraag } from './dialoog.js';

export const STATUS = { concept: 'Concept', ingediend: 'Wacht op akkoord', open: 'Open', gesloten: 'Gesloten', ingekocht: 'Wordt ingepakt', afgerond: 'Verzonden' };
export const vlag = (s) => h`<span class="vlag ${s}">${STATUS[s]}</span>`;
export const voortgang = (n, van) => h`<div class="muntbalk" role="img" aria-label="${n} van ${van} klaar"><i style="width:${van ? 100 * n / van : 0}%"></i></div>`;

export async function toonBedrijf(el, ik) {
  const l = await api('acties');
  zet(el, h`<section class="blad"><div class="kop"><div><h1>${ik.naam}</h1><p>Elke actie is één moment waarop je team een doos krijgt.</p></div><a class="knop" href="#nieuw">Nieuwe actie</a></div>
    ${l.length ? h`<ul class="acties">${l.map((a) => h`<li><a href="#actie-${a.id}"><span><b>${a.naam}</b><small>${a.budget} munten per persoon, kiezen tot en met ${datum(a.deadline, true)}</small></span><span class="mid">${voortgang(a.kosten.klaar, a.kosten.aantal)}<small>${a.kosten.klaar} van ${a.kosten.aantal} klaar</small></span>${vlag(a.status)}</a></li>`)}</ul>`
      : h`<div class="leeg"><h2>Begin met je eerste actie</h2><p>Kies een budget en een datum. Daarna voeg je je team toe. Je zit pas ergens aan vast als je de actie indient en wij hem goedkeuren.</p><a class="knop" href="#nieuw">Nieuwe actie</a></div>`}</section>`);
}

const lokaal = (dagen) => { const d = new Date(Date.now() + dagen * 864e5); return new Intl.DateTimeFormat('sv-SE').format(d); };
export async function toonActieForm(el, id) {
  const a = id ? await api('actie', { id }) : { naam: '', budget: 50, deadline: lokaal(21), levering: 'keuze', adres: '', boodschap: '', doneren: 1, geen_keuze: 'standaard' };
  const kies = (naam, w, t, u) => h`<label class="keus"><input type="radio" name="${naam}" value="${w}" ${a[naam] === w ? h`checked` : ''}><span><b>${t}</b>${u}</span></label>`;
  zet(el, h`<section class="blad smal"><a class="terug" href="${id ? `#actie-${id}` : '#bedrijf'}">Terug</a><h1>${id ? 'Actie wijzigen' : 'Nieuwe actie'}</h1><form id="actieform">
    <div class="veld"><label for="naam">Naam van de actie</label><input id="naam" name="naam" value="${a.naam}" maxlength="100" placeholder="Kerst 2027" required></div>
    <div class="twee"><div class="veld"><label for="budget">Munten per persoon</label><input id="budget" name="budget" type="number" inputmode="numeric" min="10" max="500" value="${a.budget}" required><small>1 munt is € 1, exclusief btw</small></div>
      <div class="veld"><label for="deadline">Kiezen tot en met</label><input id="deadline" name="deadline" type="date" min="${lokaal(1)}" value="${a.deadline}" required><small>Daarna duurt inkopen en inpakken ongeveer twee weken</small></div></div>
    <fieldset><legend>Waar gaan de dozen heen?</legend>${kies('levering', 'bedrijf', 'Alles naar het bedrijf', 'Je deelt ze zelf uit.')}${kies('levering', 'thuis', 'Alles naar huis', 'Iedereen vult zelf een adres in. € 8,50 per doos.')}${kies('levering', 'keuze', 'Iedereen kiest zelf', 'Je betaalt alleen bezorging voor wie thuis kiest.')}</fieldset>
    <div class="veld"><label for="adres">Bezorgadres van het bedrijf</label><input id="adres" name="adres" value="${a.adres}" maxlength="300" autocomplete="street-address" required></div>
    <div class="veld"><label for="boodschap">Boodschap aan je team (mag leeg)</label><textarea id="boodschap" name="boodschap" rows="3" maxlength="600">${a.boodschap}</textarea></div>
    <fieldset><legend>Wat als iemand niets kiest?</legend>${kies('geen_keuze', 'standaard', 'Dan vullen wij de doos', 'Met geliefde producten, naar het bedrijf.')}${kies('geen_keuze', 'niets', 'Dan komt er geen doos', 'Je betaalt er dan ook niets voor.')}</fieldset>
    <label class="keus"><input type="checkbox" name="doneren" ${a.doneren ? h`checked` : ''}><span><b>Overgebleven munten mogen naar de voedselbank</b>Je team kiest dit zelf. Jij betaalt het geschonken bedrag.</span></label>
    <button class="knop groot" type="submit">${id ? 'Wijzigingen bewaren' : 'Actie maken'}</button></form></section>`);
  formulier($('#actieform'), async (v) => { const r = id ? await api('actie.wijzigen', { ...v, id }) : await api('actie.maken', v); location.hash = `#actie-${r.id}`; });
}

export async function toonActie(el, id) {
  let a = await api('actie', { id }), zoek = '';
  const teken = () => {
    const k = a.kosten, kan = ['concept', 'ingediend', 'open'].includes(a.status), wacht = k.aantal - k.klaar;
    const rij = (t, n) => n > 0 && h`<tr><td>${t}</td><td>${euro(n)}</td></tr>`;
    zet(el, h`<section class="blad"><a class="terug" href="#bedrijf">Alle acties</a><div class="kop"><div><h1>${a.naam}</h1><p>${vlag(a.status)} ${a.budget} munten per persoon. Kiezen kan tot en met ${datum(a.deadline)}.</p></div>
      <div class="rij">${a.status === 'concept' && h`<a class="knop tweede" href="#wijzig-${a.id}">Wijzigen</a><button class="knop" data-doe="indienen">Actie indienen</button>`}
      ${a.magKiezen && wacht > 0 && h`<button class="knop" data-doe="herinner">Herinner ${meer(wacht, 'collega', "collega's")}</button>`}</div></div>
      ${a.status === 'ingediend' && h`<p class="uitleg">We kijken je actie na en sturen je de offerte. Na akkoord krijgt je team vanzelf de uitnodiging.</p>`}
      <div class="tweekolom"><div>
        <h2>${k.klaar} van ${k.aantal} klaar</h2>${voortgang(k.klaar, k.aantal)}<p class="klein">Je ziet wie klaar is. Wat iemand koos en waar iemand woont, laten we niet zien.</p>
        ${kan && h`<details ${k.aantal ? '' : h`open`}><summary>Medewerkers toevoegen</summary><form id="voeg"><div class="veld"><label for="lijst">Eén persoon per regel: naam, e-mailadres</label><textarea id="lijst" name="lijst" rows="5" placeholder="Sanne Vos, sanne@bedrijf.nl" required></textarea><small>Plakken uit Excel kan ook. Laat het e-mailadres weg voor wie geen mail heeft. Je krijgt dan een code om zelf uit te delen.</small></div><button class="knop" type="submit">Toevoegen</button></form></details>`}
        ${k.aantal > 0 && h`<label class="zoek"><span class="sr">Zoek een medewerker</span><input id="zoekm" type="search" placeholder="Zoek op naam" value="${zoek}"></label><div class="tabel"><table class="mensen"><thead><tr><th>Naam</th><th>Code</th><th>Status</th><th><span class="sr">Actie</span></th></tr></thead><tbody id="mensen">${mensen(kan)}</tbody></table></div>
        ${!DEMO && a.medewerkers.some((m) => m.code) && h`<button class="knop tweede" data-doe="print">Kaartjes met codes printen</button>`}`}</div>
      <aside class="bon"><h2>${['concept', 'ingediend', 'open'].includes(a.status) ? 'Kosten tot nu toe' : 'Kosten'}</h2><table><tbody>${rij('Producten met 9% btw', k.laag)}${rij('Producten met 21% btw', k.hoog)}${rij(`Inpakken, ${meer(k.dozen, 'doos', 'dozen')}`, k.inpak)}${rij(`Thuisbezorgen, ${k.thuis}×`, k.bezorg)}${rij('Schenking voedselbank', k.donatie)}
        <tr class="som"><td>Exclusief btw</td><td>${euro(k.ex)}</td></tr>${rij('Btw 9%', k.btw9)}${rij('Btw 21%', k.btw21)}<tr class="som"><td>Inclusief btw</td><td>${euro(k.incl)}</td></tr></tbody></table>
        <p class="klein">Meer dan ${euro(k.maximaal)} exclusief btw wordt het niet, ook niet als iedereen alles opmaakt. Munten die overblijven, betaal je niet.</p></aside></div>
      ${a.status === 'concept' && h`<p><button class="link" data-doe="verwijder">Concept verwijderen</button></p>`}
      <div class="kaartjes" aria-hidden="true">${a.medewerkers.filter((m) => m.code).map((m) => h`<div><b>${m.naam}</b><p>Hier is een doos. Vul maar.</p><p class="code">${m.code}</p><small>${location.host}/#code</small></div>`)}</div></section>`);
    const f = $('#voeg'); if (f) formulier(f, async (v) => { const r = await api('medewerkers.toevoegen', { id, lijst: v.lijst }); a = r.actie; teken(); meld(`${meer(r.toegevoegd, 'medewerker', 'medewerkers')} toegevoegd${r.overgeslagen ? `, ${r.overgeslagen} stond al in de lijst` : ''}.`); });
  };
  const mensen = (kan) => a.medewerkers.filter((m) => m.naam.toLowerCase().includes(zoek.toLowerCase())).map((m) => h`<tr><td>${m.naam}<small>${m.email || 'geen e-mailadres'}</small></td><td>${m.code ? h`<code>${m.code}</code>` : 'Per mail'}</td><td>${m.pak === 'verzonden' ? 'Verzonden' : m.automatisch ? 'Niets gekozen' : { uitgenodigd: 'Nog niet begonnen', bezig: 'Bezig', klaar: 'Klaar' }[m.status]}</td><td>${kan && h`<button class="link" data-doe="weg" data-id="${m.id}" data-naam="${m.naam}" aria-label="${m.naam} verwijderen">Verwijder</button>`}</td></tr>`);
  el.oninput = (e) => { if (e.target.id === 'zoekm') { zoek = e.target.value; $('#mensen').innerHTML = h`${mensen(['concept', 'ingediend', 'open'].includes(a.status))}`; } };
  teken();
  return { doe: {
    async indienen() { if (await vraag('Actie indienen?', `Wij kijken hem na en sturen een offerte van hoogstens ${euro(a.kosten.maximaal)} exclusief btw. Daarna kun je het budget en de datum niet meer zelf wijzigen.`, 'Indienen')) { a = await api('actie.indienen', { id }); teken(); } },
    async herinner() { const r = await api('herinneren', { id }); meld(`${meer(r.aantal, 'herinnering staat', 'herinneringen staan')} klaar om te versturen.`); },
    async weg(_, k) { if (await vraag(`${k.dataset.naam} verwijderen?`, 'De code werkt dan niet meer en een gevulde doos gaat verloren.', 'Verwijderen')) { a = await api('medewerker.verwijderen', { id, medewerker: Number(k.dataset.id) }); teken(); } },
    async verwijder() { if (await vraag('Concept verwijderen?', 'De actie en de lijst met medewerkers zijn dan weg.', 'Verwijderen')) { await api('actie.verwijderen', { id }); location.hash = '#bedrijf'; } },
    print: () => print(),
  } };
}
