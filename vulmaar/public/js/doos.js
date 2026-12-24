import { h, $, $$, api as roep, zet, meld, datum, formulier, prijs, tijdlijn, meer } from './hulp.js';
import { foto, stapper, productInfo, schapkast, vindIdeeen, toonIdee, toonKeuzehulp } from './winkel.js';
import { toonDialoog, sluitDialoog } from './dialoog.js';
import { straatje } from './winkel.js';
import { deurscherm, doosbeeld } from './straat.js';

/** Rekent mee in de browser; de server controleert alles nog een keer. */
function maakMand(producten, budget, eenheid, items) {
  const map = new Map(producten.map((p) => [p.id, p])), in_ = new Map(items.map((i) => [i.id, i.aantal])), notitie = new Map(items.map((i) => [i.id, i.opmerking]));
  const m = {
    map, budget, notitie, aantal: (id) => in_.get(id) ?? 0, items: () => [...in_].map(([id, aantal]) => ({ id, aantal, opmerking: notitie.get(id) ?? '' })),
    get uit() { return [...in_].reduce((n, [id, a]) => n + a * (map.get(id)?.munten ?? 0), 0); },
    waarom(p) {
      if (p.over !== null && m.aantal(p.id) >= p.over) return `${p.merk} ${p.naam} is uitverkocht.`;
      if (m.aantal(p.id) >= 20) return 'Je kunt er hoogstens 20 kiezen.';
      if (p.munten > budget - m.uit) return `Hiervoor kom je ${prijs(p.munten - (budget - m.uit), eenheid)} tekort. Haal iets anders uit je pakket.`;
      return '';
    },
    plus(id) { const w = m.waarom(map.get(id)); if (!w) in_.set(id, m.aantal(id) + 1); return w; },
    min(id) { const n = m.aantal(id) - 1; n > 0 ? in_.set(id, n) : in_.delete(id); },
  };
  return m;
}
const afzender = (d) => h`<div class="afzender">${d.logo ? h`<img src="${d.logo}" alt="${d.bedrijf}">` : h`<b>${d.bedrijf}</b>`}</div>`;
const regel = (p, n, d, knop) => h`<li>${foto(p)}<span><small>${p.merk}</small>${n > 1 && h`${n}× `}${p.naam}</span><span class="rechts"><b>${prijs(n * p.munten, d.eenheid)}</b>${knop}</span></li>`;

// Wie via de link komt en nog niets koos, staat eerst voor de deur. Daarna onthoudt dit tabblad dat je binnen bent.
const drempel = (d) => `vulmaar-binnen-${d.bedrijf}-${d.naam}-${d.start}`;
const alBinnen = (d) => { try { return !!sessionStorage.getItem(drempel(d)); } catch { return false; } };
function toonDeur(el, d, verder) {
  zet(el, deurscherm(h`${afzender(d)}<h1>${d.naam.split(' ')[0]}, er staat iets voor je klaar</h1><p>Je krijgt <b>${prijs(d.budget, d.eenheid)}</b> om zelf een pakket mee te vullen. Kies wat je echt wilt hebben, dan pakken wij het in.</p>
    ${d.boodschap && h`<div class="briefje"><q>${d.boodschap}</q><small>${d.bedrijf}</small></div>`}<button class="knop groot" data-doe="binnen">Kom binnen</button>${tijdlijn(d)}`, { nacht: true, klik: 'binnen' }));
  return { doe: { async binnen() {
    $('.deurtje', el).classList.add('open'); try { sessionStorage.setItem(drempel(d), '1'); } catch { /* dan zie je de deur nog een keer */ }
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) await new Promise((k) => setTimeout(k, 750));
    if (!$('.deurtje', el)) return; // intussen naar een andere pagina gegaan
    dispatchEvent(new CustomEvent('zicht', { detail: verder() })); scrollTo(0, 0); el.focus({ preventScroll: true });
  } } };
}

/** pakket: het nummer bij een persoonlijk account; via een link weet de server het al. */
export async function toonDoos(el, pakket) {
  const api = (n, i) => roep(n, { ...i, pakket });
  const d = await api('doos'); document.body.dataset.kleur = d.kleur;
  if (d.status === 'klaar' || !d.open) return toonKlaar(el, d, api);
  if (!d.items.length && !alBinnen(d)) return toonDeur(el, d, () => toonKiezen(el, d, api));
  return toonKiezen(el, d, api);
}

function toonKiezen(el, d, api) {
  const bekend = new Set(d.producten.map((p) => p.id)), blijft = d.items.filter((i) => bekend.has(i.id));
  if (blijft.length < d.items.length) meld('Een product uit je pakket is niet meer leverbaar. Kies iets anders.');
  const mand = maakMand(d.producten, d.budget, d.eenheid, blijft), voornaam = d.naam.split(' ')[0], ideeen = vindIdeeen(d.themas, d.producten).filter((t) => t.som <= d.budget);

  zet(el, h`${straatje(d.producten, h`<div>${afzender(d)}<h1>${voornaam}, vul je pakket</h1><p>Je hebt <b>${prijs(d.budget, d.eenheid)}</b> om te besteden. Loop de straat door en stap een winkel binnen.</p></div>${tijdlijn(d)}`)}<section class="samenstellen">
    <div class="snel scroll"><button class="knop tweede" data-doe="hulp">Help me kiezen</button>${ideeen.map((t) => h`<button class="snelkeus" data-doe="idee" data-id="${t.id}">${foto(t.l[0])}<span><b>${t.naam}</b><small>${prijs(t.som, d.eenheid)}</small></span></button>`)}</div>
    <div class="kiesvlak"><div id="kast"></div><aside class="pakket" id="pakket" aria-label="Je pakket"></aside></div>
    <div class="balk"><div id="balkstand"></div><button class="knop tweede" data-doe="toonpakket">Bekijk</button><button class="knop" data-doe="dicht">Doorgeven</button></div></section>`);

  let wacht, bezig = Promise.resolve(), vuil = false, bewaard = 'Je keuze wordt vanzelf bewaard.';
  const knop = (p) => stapper(p, mand.aantal(p.id), !mand.waarom(p));
  const merk = () => $$('#schap .product').forEach((li) => li.classList.toggle('gekozen', mand.aantal(li.dataset.id) > 0));
  const kast = schapkast($('#kast'), d.producten, { eenheid: d.eenheid, knop, na: merk, url: straatje.stand, past: (p) => mand.aantal(p.id) > 0 || !mand.waarom(p) });
  const inhoud = () => { const over = mand.budget - mand.uit; return h`<h2>Je pakket</h2>${doosbeeld(mand.items().map((i) => foto(mand.map.get(i.id))))}<div class="meter" aria-hidden="true"><i style="width:${100 * mand.uit / mand.budget}%"></i></div><p class="stand" aria-live="polite"><span>${prijs(mand.uit, d.eenheid)} gekozen</span><b>${prijs(over, d.eenheid)} over</b></p>
    ${mand.items().length ? h`<ul class="regels">${mand.items().map((i) => regel(mand.map.get(i.id), i.aantal, d, h`<button class="link" data-doe="min" data-id="${i.id}" data-f="l-${i.id}" aria-label="Verwijder ${mand.map.get(i.id).naam}">Verwijder</button>`))}</ul>` : h`<p class="leegte">Nog niets gekozen. Je eerste keuze komt in de doos.</p>`}
    <button class="knop breed" data-doe="dicht" data-sluit data-f="dicht">Keuze doorgeven</button>${over > 4 && h`<button class="link" data-doe="hulp" data-f="hulp">Stel iets voor van ${prijs(over, d.eenheid)}</button>`}<p class="klein bewaard">${bewaard}</p>`; };
  const bij = () => {
    zet($('#pakket'), inhoud()); if ($('#dialoog').open && $('#inpakket')) zet($('#inpakket'), inhoud());
    const n = mand.items().reduce((x, i) => x + i.aantal, 0);
    $('#balkstand').innerHTML = h`<b>${prijs(mand.budget - mand.uit, d.eenheid)} over</b><small>${n} ${n === 1 ? 'product' : 'producten'}</small>`;
    $$('#schap .product').forEach((li) => { const p = mand.map.get(li.dataset.id); zet($('.actie', li), knop(p)); }); merk();
  };
  const zeg = (t) => { bewaard = t; $$('.bewaard').forEach((b) => { b.textContent = t; }); };
  const bewaar = () => {
    clearTimeout(wacht);
    return bezig = bezig.then(async () => {
      if (!vuil) return; vuil = false;
      try { await api('doos.bewaren', { items: mand.items() }); zeg('Bewaard.'); } catch (e) { vuil = true; zeg('Nog niet bewaard.'); meld(e.message, 'mis'); }
    });
  };
  const wijzig = () => { vuil = true; bewaard = 'Bewaren…'; clearTimeout(wacht); wacht = setTimeout(bewaar, 500); bij(); };
  // Een voorstel gaat er in zolang het past; wat niet meer past, melden we.
  const neem = (l) => { const niet = l.filter((p) => mand.plus(p.id)); if (niet.length < l.length) wijzig(); meld(!niet.length ? `${meer(l.length, 'product', 'producten')} in je pakket gezet.` : niet.length === l.length ? 'Dit past niet meer in je budget. Haal eerst iets anders uit je pakket.' : `Niet alles paste nog in je budget. ${niet.map((p) => p.naam).join(', ')} zit er niet bij.`); };
  bij();
  return { weg: () => { if (vuil) bewaar(); }, kast, doe: {
    plus(id) { const w = mand.plus(id); if (w) return meld(w); wijzig(); },
    min(id) { mand.min(id); wijzig(); },
    bekijk(id) { const p = mand.map.get(id), w = mand.waarom(p); toonDialoog(productInfo(p, d.eenheid, w ? h`<p class="klein">${w}</p>` : h`<button class="knop" data-doe="plus" data-id="${id}" data-sluit>Kies dit product</button>`, d.producten)); },
    toonpakket: () => toonDialoog(h`<div id="inpakket" class="pakket los">${inhoud()}</div>`),
    idee: (id) => toonIdee(ideeen.find((t) => t.id === id), d.eenheid, neem),
    hulp: () => { const over = mand.budget - mand.uit; if (over < 3) return meld('Je budget is bijna op. Haal eerst iets uit je pakket.'); toonKeuzehulp(d.producten.filter((p) => !mand.aantal(p.id)), { eenheid: d.eenheid, budget: over, neem, filter: kast.zet }); },
    dicht: () => doorgeven(el, d, mand, bewaar, api),
  } };
}

function doorgeven(el, d, mand, bewaar, api) {
  const over = mand.budget - mand.uit, leeg = !mand.items().length;
  if (leeg && !d.magDoneren) return meld('Je pakket is nog leeg. Kies eerst iets uit.');
  const vragen = mand.items().map((i) => mand.map.get(i.id)).filter((p) => p.vraag);
  const werk = d.adressen.length > 1 ? h`<div class="veld" id="vestiging"><label for="vest">Welke locatie?</label><select id="vest" name="vestiging">${d.adressen.map((a) => h`<option ${a === d.vestiging ? h`selected` : ''}>${a}</option>`)}</select></div>` : '';
  toonDialoog(h`<form id="sluitform"><h2 id="dialoogtitel">${leeg ? 'Alles weggeven?' : 'Keuze doorgeven'}</h2>
    ${vragen.map((p) => h`<div class="veld"><label for="o-${p.id}">${p.naam}: ${p.vraag}</label>${p.opties ? h`<select id="o-${p.id}" name="o-${p.id}" required><option value="">Kies</option>${p.opties.split('|').map((o) => h`<option ${mand.notitie.get(p.id) === o ? h`selected` : ''}>${o}</option>`)}</select>` : h`<input id="o-${p.id}" name="o-${p.id}" maxlength="120" value="${mand.notitie.get(p.id) ?? ''}" required>`}</div>`)}
    ${!leeg && d.levering === 'keuze' && h`<fieldset><legend>Waar mag je pakket heen?</legend><label class="keus"><input type="radio" name="levering" value="bedrijf" checked><span><b>Naar het werk</b>${d.adressen.length > 1 ? 'Kies hieronder de locatie.' : d.adressen[0]}</span></label><label class="keus"><input type="radio" name="levering" value="thuis"><span><b>Naar huis</b>Je werkgever ziet je adres niet.</span></label></fieldset>`}
    ${!leeg && d.levering !== 'thuis' && werk}
    ${!leeg && d.levering !== 'bedrijf' && h`<div id="adres"><div class="veld"><label for="straat">Straat en huisnummer</label><input id="straat" name="straat" autocomplete="street-address" required></div>
      <div class="twee"><div class="veld"><label for="postcode">Postcode</label><input id="postcode" name="postcode" autocomplete="postal-code" pattern="\\s*[1-9][0-9]{3}\\s?[A-Za-z]{2}\\s*" data-uitleg="Vul een postcode in, zoals 1234 AB." required></div><div class="veld"><label for="plaats">Plaats</label><input id="plaats" name="plaats" autocomplete="address-level2" required></div></div></div>`}
    ${over > 0 && d.magDoneren && h`<label class="keus"><input type="checkbox" name="doneer" ${leeg ? h`checked` : ''}><span><b>Geef de laatste ${prijs(over, d.eenheid)} weg</b>Je werkgever schenkt dit bedrag aan de voedselbank.</span></label>`}
    <p class="klein">Wijzigen kan tot en met ${datum(d.deadline)}.</p><button class="knop breed" type="submit">${leeg ? 'Budget weggeven' : 'Keuze doorgeven'}</button></form>`);
  const form = $('#sluitform'), adres = $('#adres');
  const wissel = () => { const thuis = d.levering === 'thuis' || form.levering?.value === 'thuis'; if (adres) { adres.hidden = !thuis; $$('input', adres).forEach((i) => { i.disabled = !thuis; }); } if ($('#vestiging')) $('#vestiging').hidden = thuis; };
  form.addEventListener('change', wissel); wissel();
  formulier(form, async (v) => {
    for (const p of vragen) mand.notitie.set(p.id, v[`o-${p.id}`]);
    await bewaar();
    const n = await api('doos.sluiten', { items: mand.items(), levering: v.levering ?? 'bedrijf', vestiging: v.vestiging, doneer: v.doneer, adres: { straat: v.straat, postcode: v.postcode, plaats: v.plaats } });
    sluitDialoog(); dispatchEvent(new CustomEvent('zicht', { detail: toonKlaar(el, n, api) })); scrollTo(0, 0);
  });
}

function toonKlaar(el, d, api) {
  const map = new Map(d.producten.map((p) => [p.id, p])), leeg = !d.items.length, klaar = d.status === 'klaar';
  const kop = d.wacht ? 'Je kunt bijna kiezen' : !klaar ? 'De keuzetijd is voorbij' : leeg ? 'Bedankt voor je gift' : d.automatisch ? 'We hebben een pakket voor je gekozen' : d.pak === 'verzonden' ? 'Je pakket is onderweg' : 'Je keuze is doorgegeven';
  const uitleg = d.wacht ? `Vanaf ${datum(d.start)} kun je hier ${prijs(d.budget, d.eenheid)} besteden.` : !klaar ? 'Je hebt geen keuze doorgegeven. Vraag je werkgever wat er nu gebeurt.' : leeg ? 'Je hele budget gaat naar de voedselbank.'
    : `We bezorgen uiterlijk ${datum(d.bezorgd)} ${d.gekozenLevering === 'thuis' ? `bij je thuis in ${d.plaats}` : `op ${d.vestiging}`}.`;
  const over = d.budget - d.items.reduce((n, i) => n + i.aantal * i.munten, 0);
  zet(el, h`${deurscherm(h`${afzender(d)}<h1>${kop}</h1><p>${uitleg}</p>${tijdlijn(d)}`, { nacht: !klaar, doos: klaar && !leeg, klik: klaar ? 'klop' : '', kort: true })}<section class="blad smal">${!leeg && h`<h2>In je pakket</h2>`}
    ${!leeg && h`<ul class="regels groot">${d.items.map((i) => regel({ ...(map.get(i.id) ?? { id: i.id, merk: '', naam: 'Product niet meer in het assortiment' }), munten: i.munten }, i.aantal, d, i.opmerking ? h`<small>${i.opmerking}</small>` : ''))}</ul>`}
    ${klaar && d.doneer && !leeg && h`<p>Je gaf ook ${prijs(over, d.eenheid)} aan de voedselbank.</p>`}
    ${d.open && klaar && h`<div class="rij"><button class="knop tweede" data-doe="heropen">Keuze wijzigen</button><span class="klein">Kan tot en met ${datum(d.deadline)}.</span></div>`}
    ${d.magMelden && !leeg && (d.gemeld ? h`<p class="uitleg">We hebben je melding en nemen contact met je op.</p>` : h`<details class="paneel"><summary>Er klopt iets niet met mijn pakket</summary><form id="mis"><div class="veld"><label for="mt">Wat is er aan de hand?</label><textarea id="mt" name="tekst" rows="3" maxlength="1000" placeholder="Welk product, en wat is er mis?" required></textarea></div><button class="knop" type="submit">Meld het probleem</button></form></details>`)}
    ${klaar && !d.automatisch && (d.bedankje ? h`<p class="klein">Je bedankje aan ${d.bedrijf}: “${d.bedankje}”</p>` : h`<details class="paneel"><summary>Bedank ${d.bedrijf}</summary><form id="dank"><div class="veld"><label for="dt">Je bericht</label><textarea id="dt" name="tekst" rows="2" maxlength="400" required></textarea><small>Je werkgever ziet je naam en dit bericht, niet wat je koos.</small></div><button class="knop" type="submit">Verstuur bedankje</button></form></details>`)}
    ${!d.account && h`<div class="tip"><div><b>Bewaar je pakket in een persoonlijk account</b><p>Dan kan alleen jij erbij, ook als iemand anders je link heeft.</p></div><a class="knop tweede" href="#persoonlijk">Account maken</a></div>`}</section>`);
  const stuur = (f, naam, t) => $(f) && formulier($(f), async (v) => { const n = await api(naam, v); toonKlaar(el, n, api); meld(t); });
  stuur('#dank', 'bedank', 'Je bedankje is verstuurd.'); stuur('#mis', 'probleem', 'Je melding is binnen.');
  return { doe: { async heropen() { await api('doos.openen'); dispatchEvent(new HashChangeEvent('hashchange')); } } };
}

export async function toonPakketten(el, ik) {
  const l = await roep('pakketten');
  zet(el, h`<section class="blad smal"><h1>Dag ${ik.naam.split(' ')[0]}</h1>${l.length ? h`<ul class="acties">${l.map((p) => h`<li><a href="#pakket-${p.id}"><span><b>${p.bedrijf}</b><small>${p.actie}</small></span><span><b>${prijs(p.budget, p.eenheid)}</b><small>Kiezen tot en met ${datum(p.deadline, true)}</small></span><span class="vlag ${p.status === 'klaar' ? 'afgerond' : 'open'}">${p.pak === 'verzonden' ? 'Verzonden' : p.status === 'klaar' ? 'Doorgegeven' : 'Nog kiezen'}</span></a></li>`)}</ul>` : h`<p>Je hebt nog geen pakket. Voeg er een toe met de code van je werkgever.</p>`}
    <form id="erbij" class="inlijn"><div class="veld"><label for="code">Pakket toevoegen</label><input id="code" name="code" placeholder="Code van acht tekens" autocomplete="off" maxlength="12" required></div><button class="knop" type="submit">Toevoegen</button></form>
    <p><button class="link" data-doe="wegaccount">Account verwijderen</button></p></section>`);
  formulier($('#erbij'), async (v) => { const r = await roep('code', { code: v.code }); location.hash = `#pakket-${r.pakket}`; });
}
