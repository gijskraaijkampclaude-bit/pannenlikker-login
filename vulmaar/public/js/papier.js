// Offerte en factuur zien er voor de werkgever en het magazijn hetzelfde uit.
import { h, $, api, zet, euro, meer, voluit, datum, DEMO } from './hulp.js';

const iban = (s) => String(s ?? '').replace(/\s/g, '').replace(/(.{4})(?=.)/g, '$1 ');
const partij = (p) => h`${p.naam}<br>${p.adres && h`${p.adres}<br>${p.postcode} ${p.plaats}<br>`}${p.kvk && h`KVK ${p.kvk}<br>`}${p.btw_id && h`Btw-id ${p.btw_id}`}`;
const kopstuk = (soort, nummer, v, k, feiten) => h`<header class="papierkop"><div><b class="logo">Vulmaar</b><p>${partij(v)}</p><p>${v.email}<br>${v.telefoon}</p></div><div><h1>${soort} ${nummer}</h1><dl class="gegevens">${feiten.filter(([, w]) => w).map(([t, w]) => h`<dt>${t}</dt><dd>${w}</dd>`)}</dl></div></header>
  <p class="aan"><small>${soort === 'Offerte' ? 'Voor' : 'Gericht aan'}</small>${partij(k)}</p>`;
const rij = (t, w, klas = '') => h`<tr class="${klas}"><td colspan="3">${t}</td><td>${w}</td></tr>`;

export const offertePapier = (o) => h`<article class="papier">${kopstuk('Offerte', o.nummer, o.verkoper, o.koper, [['Datum', voluit(o.datum)], ['Geldig tot en met', voluit(o.geldig)], ['Voor', o.naam]])}
  <div class="tabel"><table class="cijfers"><thead><tr><th>Omschrijving</th><th>Aantal</th><th>Per stuk</th><th>Hoogstens</th></tr></thead><tbody>
    <tr><td>Budget aan producten, zelf gekozen door medewerkers</td><td>${o.aantal}</td><td>${o.budgetten === o.aantal * o.budget * 100 ? euro(o.budget * 100) : 'per persoon'}</td><td>${euro(o.budgetten)}</td></tr>
    <tr><td>Inpakken, met bezorging op het werk</td><td>${o.aantal}</td><td>${euro(o.inpak)}</td><td>${euro(o.aantal * o.inpak)}</td></tr>
    ${o.levering !== 'bedrijf' && h`<tr><td>Thuisbezorgen${o.levering === 'keuze' && ', alleen voor wie dat kiest'}</td><td>${o.levering === 'keuze' && 'tot '}${o.aantal}</td><td>${euro(o.thuis)}</td><td>${euro(o.aantal * o.thuis)}</td></tr>`}
    ${rij('Hoogste bedrag, exclusief btw', euro(o.maximaal), 'som')}${o.voorschot > 0 && rij(`Vooraf te betalen, ${o.voorschotdeel}%`, euro(o.voorschot))}</tbody></table></div>
  <p>${o.voorschot > 0 && 'Het voorschot gaat van de eindfactuur af. '}Je betaalt alleen wat er gekozen is. Daar komt 9% btw bij voor eten, boeken en planten, en 21% voor andere producten, inpakken en bezorgen. Voeg je na het akkoord mensen toe, dan gelden dezelfde bedragen per persoon.</p>
  <dl class="gegevens"><dt>Kiezen</dt><dd>${voluit(o.start)} tot en met ${voluit(o.deadline)}</dd><dt>Uiterlijk bezorgd</dt><dd>${voluit(o.bezorgd)}</dd><dt>Betalen</dt><dd>${o.voorschot > 0 && 'Het voorschot na je akkoord, de rest na de sluitdatum. Steeds binnen '}${!(o.voorschot > 0) && 'Binnen '}${o.verkoper.termijn} dagen</dd></dl></article>`;

const factuurPapier = (f) => { const d = f.inhoud, credit = f.soort === 'credit', rest = f.incl - f.aftrek;
  return h`<article class="papier">${kopstuk(credit ? 'Creditnota' : d.voorschot ? 'Voorschotnota' : 'Factuur', f.nummer, d.verkoper, d.koper, [['Datum', voluit(f.datum)], [credit ? 'Hoort bij' : 'Betalen voor', credit ? d.bij : voluit(f.vervalt)], ['Actie', d.actie], ['Bezorgd uiterlijk', voluit(d.bezorgd)], ['Offerte', d.offerte], ['Jouw inkoopnummer', d.inkoopnummer]])}
  ${d.reden && h`<p>Reden: ${d.reden}</p>`}<div class="tabel"><table class="cijfers"><thead><tr><th>Omschrijving</th><th>Aantal</th><th>Btw</th><th>Bedrag</th></tr></thead><tbody>${d.regels.map((r) => h`<tr><td>${r.wat}</td><td>${r.aantal}</td><td>${d.voorschot ? 'Op de eindfactuur' : `${r.btw}%`}</td><td>${euro(r.ex)}</td></tr>`)}
    ${!d.voorschot && rij('Totaal exclusief btw', euro(f.ex), 'som')}${d.btw9 !== 0 && rij(`Btw 9% over ${euro(d.regels.filter((r) => r.btw === 9).reduce((n, r) => n + r.ex, 0))}`, euro(d.btw9))}${d.btw21 !== 0 && rij(`Btw 21% over ${euro(d.regels.filter((r) => r.btw === 21).reduce((n, r) => n + r.ex, 0))}`, euro(d.btw21))}${rij(d.voorschot ? 'Totaal' : 'Totaal inclusief btw', euro(f.incl), 'som')}${f.aftrek !== 0 && h`${rij(`Voorschot ${d.voorschotnummer}, al betaald`, euro(-f.aftrek))}${rij(rest < 0 && !credit ? 'Je krijgt terug' : credit ? 'Blijft over' : 'Nog te betalen', euro(credit ? rest : Math.abs(rest)), 'som')}`}</tbody></table></div>
  <p>${d.voorschot && !credit && 'Dit is een voorschot. Wat je team kiest, staat nog niet vast. De btw en het precieze bedrag staan daarom op de eindfactuur, en dit voorschot gaat daar van af. '}${credit ? 'Dit bedrag trekken we af van de factuur. Had je al betaald, dan maken we het over.' : rest <= 0 ? (rest < 0 ? `We maken ${euro(-rest)} naar je over.` : 'Je hoeft niets meer te betalen.') : h`Maak ${euro(rest)} over op <b>${iban(d.verkoper.iban)}</b> op naam van ${d.verkoper.naam}. Vermeld ${f.nummer}.`}</p></article>`; };

const printknop = () => !DEMO && h`<button class="knop tweede" data-doe="print">Print of bewaar als pdf</button>`;
const scherm = (terug, tekst, papier) => h`<section class="blad midden"><div class="kop"><a class="terug" href="${terug}">${tekst}</a>${printknop()}</div>${DEMO && h`<p class="uitleg">Voorbeeld met verzonnen gegevens. In de echte webshop kun je dit printen of als pdf bewaren.</p>`}${papier}</section>`;
export const doePrint = { print: () => print() };

export async function toonFactuur(el, id) { zet(el, scherm('#facturen', 'Alle facturen', factuurPapier(await api('factuur', { id })))); return { doe: doePrint }; }
export async function toonOfferte(el, id, rol) {
  const o = rol === 'beheer' ? (await api('overzicht')).acties.find((a) => a.id === id) : await api('actie', { id });
  if (!o?.offerte) throw new Error('Bij deze actie hoort nog geen offerte.');
  zet(el, scherm(rol === 'beheer' ? '#magazijn' : `#actie-${id}`, 'Terug naar de actie', h`${offertePapier(o.offerte)}${o.akkoord && h`<p class="uitleg goed">Akkoord gegeven door ${o.akkoord.naam} op ${voluit(o.akkoord.op)}, met de voorwaarden van ${o.akkoord.versie}.</p>`}`));
  return { doe: doePrint };
}

const vandaag = () => new Intl.DateTimeFormat('sv-SE').format(new Date());
export const tebetalen = (f) => f.incl - f.aftrek;
export const factuurstand = (f) => f.soort === 'credit' ? ['', 'Creditnota'] : f.gecrediteerd ? ['', 'Vervallen'] : tebetalen(f) === 0 ? ['afgerond', 'Voldaan'] : tebetalen(f) < 0 && !f.betaald ? ['open', 'Terug te betalen'] : f.betaald ? ['afgerond', `Betaald op ${datum(f.betaald, true)}`] : f.vervalt < vandaag() ? ['laat', 'Te laat'] : ['open', `Open tot ${datum(f.vervalt, true)}`];
export async function toonFacturen(el, rol, tabs, doe = {}) {
  const l = await api('facturen'), beheer = rol === 'beheer', open = l.filter((f) => f.soort === 'factuur' && !f.betaald && !f.gecrediteerd && tebetalen(f) > 0);
  zet(el, h`<section class="blad">${tabs}<h1>Facturen</h1>${l.length ? h`<p>${open.length ? `${meer(open.length, 'factuur staat', 'facturen staan')} nog open, samen ${euro(open.reduce((n, f) => n + tebetalen(f), 0))}.` : 'Alles is betaald.'}</p>
    <div class="tabel"><table class="facturen"><thead><tr><th>Nummer</th><th>${beheer ? 'Bedrijf' : 'Actie'}</th><th>Datum</th><th>Bedrag</th><th>Nog te betalen</th><th>Status</th>${beheer && h`<th><span class="sr">Acties</span></th>`}</tr></thead><tbody>${l.map((f) => { const [k, t] = factuurstand(f); return h`<tr><td><a href="#factuur-${f.id}">${f.nummer}</a>${f.voorschot === 1 && h`<small>Voorschot</small>`}</td><td>${beheer && h`${f.bedrijf}<small>`}${f.actie}${beheer && h`</small>`}</td><td>${datum(f.datum, true)}</td><td>${euro(f.incl)}</td><td>${euro(open.includes(f) ? tebetalen(f) : 0)}</td><td><span class="vlag ${k}">${t}</span></td>
      ${beheer && h`<td>${f.soort === 'factuur' && !f.gecrediteerd && h`<span class="knopjes"><button class="mini" data-doe="betaald" data-id="${f.id}" aria-label="Factuur ${f.nummer}: ${f.betaald ? 'toch niet betaald' : 'betaald'}">${f.betaald ? 'Toch niet betaald' : 'Betaald'}</button><button class="mini" data-doe="credit" data-id="${f.id}" data-nummer="${f.nummer}" aria-label="Creditnota maken voor ${f.nummer}">Crediteren</button></span>`}</td>`}</tr>`; })}</tbody></table></div>`
    : h`<div class="leeg"><h2>Nog geen facturen</h2><p>${beheer ? 'De voorschotnota komt vanzelf na een akkoord. Na de sluitdatum maak je bij Acties de eindfactuur.' : 'Na je akkoord op een offerte staat de voorschotnota hier.'}</p></div>`}</section>`);
  return { doe };
}
