import { h, $, $$, api as roep, zet, meld, datum, formulier, vak, VAKJE, tijdlijn, meer } from './hulp.js';
import { foto, stapper, productInfo, schapkast, vindIdeeen, toonIdee, toonKeuzehulp } from './winkel.js';
import { toonDialoog, sluitDialoog } from './dialoog.js';
import { straatje } from './winkel.js';
import { deurscherm, vakkendoos } from './straat.js';
import { vlieg } from './sneeuw.js';

/** Rekent mee in de browser; de server controleert alles nog een keer. */
function maakMand(producten, budget, items) {
  const map = new Map(producten.map((p) => [p.id, p])), in_ = new Map(items.map((i) => [i.id, i.aantal])), notitie = new Map(items.map((i) => [i.id, i.opmerking]));
  const m = {
    map, budget, notitie, aantal: (id) => in_.get(id) ?? 0, items: () => [...in_].map(([id, aantal]) => ({ id, aantal, opmerking: notitie.get(id) ?? '' })),
    get uit() { return [...in_].reduce((n, [id, a]) => n + a * (map.get(id)?.munten ?? 0), 0); },
    waarom(p) {
      if (p.over !== null && m.aantal(p.id) >= p.over) return `${p.merk} ${p.naam} is uitverkocht.`;
      const hoogst = p.soort === 'kaart' ? 30 : 20; if (m.aantal(p.id) >= hoogst) return `Je kunt er hoogstens ${hoogst} kiezen.`;
      const nodig = p.munten * (p.soort === 'wens' && !m.aantal(p.id) ? 3 : 1); if (nodig > budget - m.uit) return `Hiervoor kom je ${vak(nodig - (budget - m.uit))} tekort. Haal iets anders uit je pakket.`;
      return '';
    },
    plus(id) { const w = m.waarom(map.get(id)); if (!w) in_.set(id, m.aantal(id) + 1); return w; },
    zet(id, n, tekst) { in_.delete(id); if (n) { in_.set(id, n); notitie.set(id, tekst); } },
    min(id) { const n = m.aantal(id) - 1; n > 0 ? in_.set(id, n) : in_.delete(id); },
  };
  return m;
}
const afzender = (d) => h`<div class="afzender">${d.logo ? h`<img src="${d.logo}" alt="${d.bedrijf}">` : h`<b>${d.bedrijf}</b>`}</div>`;
const isWens = (p) => p.soort === 'wens' || p.id === 'wens';
const regel = (p, n, knop, tekst) => h`<li>${foto(p)}<span>${isWens(p) ? h`<small>Eigen wens</small>${tekst || 'Nog invullen'}` : p.id === 'kaart' ? h`<small>${p.merk}</small>Cadeaukaart van € ${n * VAKJE}` : h`<small>${p.merk}</small>${n > 1 && h`${n}× `}${p.naam}`}</span><span class="rechts">${knop}</span></li>`;

// Wie via de link komt en nog niets koos, staat eerst voor de deur. Daarna onthoudt dit tabblad dat je binnen bent.
const drempel = (d) => `vulmaar-binnen-${d.bedrijf}-${d.naam}-${d.start}`;
const alBinnen = (d) => { try { return !!sessionStorage.getItem(drempel(d)); } catch { return false; } };
function toonDeur(el, d, verder) {
  zet(el, deurscherm(h`${afzender(d)}<h1>${d.naam.split(' ')[0]}, er staat iets voor je klaar</h1><p>Je krijgt een lege doos met <b>${vak(d.budget)}</b>. Vul hem met wat je echt wilt hebben, dan pakken wij het in.</p>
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

/** De doos met vakjes uit een lijst keuzes. */
const doosVan = (items, map, budget, stand) => vakkendoos(items.flatMap(({ id, aantal, munten }) => { const p = map.get(id) ?? { id, naam: '' }, v = (munten ?? p.munten) / VAKJE, heel = id === 'wens' || id === 'kaart';
  return Array.from({ length: heel ? 1 : aantal }, () => ({ id, naam: id === 'wens' ? 'Eigen wens' : id === 'kaart' ? `€ ${aantal * VAKJE}` : p.naam, beeld: foto(p), vak: heel ? aantal * v : v })); }), budget / VAKJE, stand);

function toonKiezen(el, d, api) {
  const bekend = new Set(d.producten.map((p) => p.id)), blijft = d.items.filter((i) => bekend.has(i.id));
  if (blijft.length < d.items.length) meld('Een product uit je pakket is niet meer leverbaar. Kies iets anders.');
  const mand = maakMand(d.producten, d.budget, blijft), voornaam = d.naam.split(' ')[0], ideeen = vindIdeeen(d.themas, d.producten).filter((t) => t.som <= d.budget), magWens = mand.map.has('wens');

  zet(el, h`${straatje(d.producten, h`<div>${afzender(d)}<h1>${voornaam}, vul je doos</h1><p>Je hebt <b>${vak(d.budget)}</b>. Kies uit de winkels${magWens ? ', vraag iets van een andere winkel' : ''}${mand.map.has('kaart') ? ' of zet een deel op een cadeaukaart' : ''}.</p></div>${tijdlijn(d)}`)}<section class="samenstellen">
    <div class="snel scroll">${magWens && h`<button class="knop" data-doe="eigenwens">Vul een eigen wens in</button>`}<button class="knop tweede" data-doe="hulp">Help me kiezen</button>${ideeen.map((t) => h`<button class="snelkeus" data-doe="idee" data-id="${t.id}">${foto(t.l[0])}<span><b>${t.naam}</b><small>${vak(t.som)}</small></span></button>`)}</div>
    <div class="kiesvlak"><div id="kast"></div><aside class="pakket" id="pakket" aria-label="Je pakket"></aside></div>
    <div class="balk"><div id="balkstand"></div><button class="knop tweede" data-doe="toonpakket">Bekijk</button><button class="knop" data-doe="dicht">Doorgeven</button></div></section>`);

  let wacht, bezig = Promise.resolve(), vuil = false, bewaard = 'Je keuze wordt vanzelf bewaard.', nieuw = '';
  const knop = (p) => isWens(p) ? h`<button class="kies" data-doe="eigenwens" data-f="p-wens" aria-disabled="${!!mand.waarom(p) && !mand.aantal('wens')}">${mand.aantal('wens') ? 'Wijzig' : 'Vul in'}</button>` : stapper(p, mand.aantal(p.id), !mand.waarom(p));
  const merk = () => $$('#schap .product').forEach((li) => li.classList.toggle('gekozen', mand.aantal(li.dataset.id) > 0));
  const kast = schapkast($('#kast'), d.producten, { knop, na: merk, url: straatje.stand, eigen: magWens, past: (p) => mand.aantal(p.id) > 0 || !mand.waarom(p) });
  const inhoud = () => { const over = mand.budget - mand.uit; return h`<h2>Je pakket</h2>${doosVan(mand.items(), mand.map, mand.budget, { nieuw })}<p class="stand" aria-live="polite"><span>${vak(mand.uit)} gevuld</span><b>${over ? `${vak(over)} over` : 'Je doos is vol'}</b></p>
    ${mand.items().length ? h`<ul class="regels">${mand.items().map((i) => regel(mand.map.get(i.id), i.aantal, h`${vak(i.aantal * mand.map.get(i.id).munten)}<button class="link" data-doe="${i.id === 'wens' ? 'wensweg' : 'min'}" data-id="${i.id}" data-f="l-${i.id}" aria-label="Haal ${mand.map.get(i.id).naam} weg">Haal weg</button>`, i.opmerking))}</ul>` : h`<p class="leegte">Nog niets gekozen. Je eerste keuze valt zo in de doos.</p>`}
    <button class="knop groot breed" data-doe="dicht" data-sluit data-f="dicht">Keuze doorgeven</button>${over > 4 && h`<button class="link" data-doe="hulp" data-f="hulp">Stel iets voor van ${vak(over)}</button>`}<p class="klein bewaard">${bewaard}</p>`; };
  const bij = () => {
    zet($('#pakket'), inhoud()); if ($('#dialoog').open && $('#inpakket')) zet($('#inpakket'), inhoud());
    const n = mand.items().reduce((x, i) => x + (i.id === 'wens' || i.id === 'kaart' ? 1 : i.aantal), 0);
    $('#balkstand').innerHTML = h`<b>${mand.budget - mand.uit ? `${vak(mand.budget - mand.uit)} over` : 'Je doos is vol'}</b><small>${meer(n, 'product', 'producten')}</small>`;
    $$('#schap .product').forEach((li) => { const p = mand.map.get(li.dataset.id); zet($('.actie', li), knop(p)); }); merk(); nieuw = '';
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
  const neem = (l) => { const niet = l.filter((p) => mand.plus(p.id)); if (niet.length < l.length) wijzig(); meld(!niet.length ? `${meer(l.length, 'product', 'producten')} in je pakket gezet.` : niet.length === l.length ? 'Dit past niet meer in je doos. Haal eerst iets anders uit je pakket.' : `Niet alles paste nog in je doos. ${niet.map((p) => p.naam).join(', ')} zit er niet bij.`); };
  bij();
  return { weg: () => { if (vuil) bewaar(); }, kast, doe: {
    plus(id, k) {
      if (id === 'wens') return this.eigenwens();
      const w = mand.plus(id); if (w) return meld(w); nieuw = id;
      const li = k?.closest('.product'), doos = $('#pakket .vakdoos'); if (li) vlieg($('.foto', li), doos?.offsetParent ? doos : $('#balkstand')); wijzig();
    },
    min(id) { mand.min(id); wijzig(); },
    wensweg() { mand.zet('wens', 0); wijzig(); },
    eigenwens(q) { if (!mand.aantal('wens') && mand.waarom(mand.map.get('wens'))) return meld('Voor een eigen wens heb je minstens 3 lege vakjes nodig. Haal eerst iets uit je pakket.'); vraagWens(mand, q, () => { nieuw = 'wens'; wijzig(); meld('Je wens zit in je pakket.'); }); },
    bekijk(id) { const p = mand.map.get(id), w = mand.waarom(p); toonDialoog(productInfo(p, isWens(p) ? h`<button class="knop" data-doe="eigenwens" data-sluit>${mand.aantal(id) ? 'Wijzig je wens' : 'Vul je wens in'}</button>` : w ? h`<p class="klein">${w}</p>` : h`<button class="knop" data-doe="plus" data-id="${id}" data-sluit>Kies dit product</button>`, d.producten)); },
    toonpakket: () => toonDialoog(h`<div id="inpakket" class="pakket los">${inhoud()}</div>`),
    idee: (id) => toonIdee(ideeen.find((t) => t.id === id), neem),
    hulp: () => { const over = mand.budget - mand.uit; if (!over) return meld('Je doos is vol. Haal eerst iets uit je pakket.'); toonKeuzehulp(d.producten.filter((p) => !mand.aantal(p.id)), { budget: over, neem, filter: kast.zet }); },
    dicht: () => doorgeven(el, d, mand, bewaar, api),
  } };
}

/** Iets wat niet in de winkel staat: een link of omschrijving en de prijs, omgerekend naar hele vakjes. */
function vraagWens(mand, q, klaar) {
  const oud = mand.notitie.get('wens') && mand.aantal('wens') ? /^(.*?)(?:, € ([\d.,]+))?$/s.exec(mand.notitie.get('wens')) : null, vrij = (mand.budget - mand.uit) / VAKJE + mand.aantal('wens');
  toonDialoog(h`<form id="wensform"><h2 id="dialoogtitel">Je eigen wens</h2><p>Staat het niet in de winkels? Zeg wat het is, dan kopen wij het voor je.</p>
    <div class="veld"><label for="w-wat">Wat wil je hebben?</label><textarea id="w-wat" name="wat" rows="3" maxlength="360" required>${oud?.[1] ?? q ?? ''}</textarea><small>Een link is het handigst. Zet de maat en de kleur erbij.</small></div>
    <div class="veld"><label for="w-prijs">Wat kost het, met verzendkosten? <output></output></label><input id="w-prijs" name="prijs" inputmode="decimal" pattern="\\s*€?\\s*[0-9]{1,3}([.,][0-9]{1,2})?\\s*" data-uitleg="Vul een bedrag in, zoals 23,95." value="${oud?.[2] ?? ''}" placeholder="23,95" required><small>Eén vakje is € 5. We ronden naar boven af, met minstens 3 vakjes. Je hebt er ${vrij} vrij.</small></div>
    <p class="klein">Geen alcohol, tabak, wapens of levende dieren. Is het uitverkocht of duurder geworden? Dan krijg je een cadeaukaart voor hetzelfde aantal vakjes.</p><button class="knop breed" type="submit">Zet in mijn pakket</button></form>`);
  const f = $('#wensform'), bedrag = () => Number(f.prijs.value.replace(/[€\s]/g, '').replace(',', '.')), nodig = () => Math.max(3, Math.ceil(bedrag() / VAKJE));
  const toon = () => { $('output', f).textContent = bedrag() > 0 ? meer(nodig(), 'vakje', 'vakjes') : ''; }; f.addEventListener('input', toon); toon();
  formulier(f, async (v) => {
    const n = nodig(); if (n > 20) throw new Error('Een eigen wens mag hoogstens € 100 kosten.'); if (n > vrij) throw new Error(`Dit kost ${meer(n, 'vakje', 'vakjes')} en je hebt er ${vrij} vrij. Haal eerst iets anders uit je pakket.`);
    mand.zet('wens', n, `${v.wat.trim()}, € ${bedrag().toFixed(2).replace('.', ',')}`); sluitDialoog(); klaar();
  });
}

function doorgeven(el, d, mand, bewaar, api) {
  const over = mand.budget - mand.uit, leeg = !mand.items().length, kaart = mand.map.get('kaart'), opKaart = over / VAKJE, kanKaart = over > 0 && kaart && opKaart + mand.aantal('kaart') <= 30;
  if (leeg && !d.magDoneren && !kanKaart) return meld('Je pakket is nog leeg. Kies eerst iets uit.');
  const vragen = mand.items().map((i) => mand.map.get(i.id)).filter((p) => p.vraag && !(isWens(p) && mand.notitie.get(p.id)));
  const werk = d.adressen.length > 1 ? h`<div class="veld" id="vestiging"><label for="vest">Welke locatie?</label><select id="vest" name="vestiging">${d.adressen.map((a) => h`<option ${a === d.vestiging ? h`selected` : ''}>${a}</option>`)}</select></div>` : '';
  const rest = (w, t, u, aan) => h`<label class="keus"><input type="radio" name="rest" value="${w}" ${aan ? h`checked` : ''}><span><b>${t}</b>${u}</span></label>`;
  toonDialoog(h`<form id="sluitform"><h2 id="dialoogtitel">${leeg ? 'Je doos is nog leeg' : 'Keuze doorgeven'}</h2>
    ${vragen.map((p) => h`<div class="veld"><label for="o-${p.id}">${p.naam}: ${p.vraag}</label>${p.opties ? h`<select id="o-${p.id}" name="o-${p.id}" required><option value="">Kies</option>${p.opties.split('|').map((o) => h`<option ${mand.notitie.get(p.id) === o ? h`selected` : ''}>${o}</option>`)}</select>` : h`<input id="o-${p.id}" name="o-${p.id}" maxlength="120" value="${mand.notitie.get(p.id) ?? ''}" required>`}</div>`)}
    ${over > 0 && (kanKaart || d.magDoneren) && h`<fieldset><legend>Je hebt nog ${vak(over)} over</legend>${kanKaart && rest('kaart', `Zet de rest op een cadeaukaart van € ${over}`, 'De VVV Cadeaukaart komt in je doos.', true)}${d.magDoneren && rest('weg', 'Geef de rest weg', 'Je werkgever schenkt het bedrag aan de voedselbank.', leeg && !kanKaart)}${!leeg && rest('leeg', 'Laat de rest leeg', 'Je werkgever betaalt er dan niets voor.', !kanKaart)}</fieldset>`}
    <div id="waarheen">${d.levering === 'keuze' && h`<fieldset><legend>Waar mag je pakket heen?</legend><label class="keus"><input type="radio" name="levering" value="bedrijf" checked><span><b>Naar het werk</b>${d.adressen.length > 1 ? 'Kies hieronder de locatie.' : d.adressen[0]}</span></label><label class="keus"><input type="radio" name="levering" value="thuis"><span><b>Naar huis</b>Je werkgever ziet je adres niet.</span></label></fieldset>`}
    ${d.levering !== 'thuis' && werk}
    ${d.levering !== 'bedrijf' && h`<div id="adres"><div class="veld"><label for="straat">Straat en huisnummer</label><input id="straat" name="straat" autocomplete="street-address" required></div>
      <div class="twee"><div class="veld"><label for="postcode">Postcode</label><input id="postcode" name="postcode" autocomplete="postal-code" pattern="\\s*[1-9][0-9]{3}\\s?[A-Za-z]{2}\\s*" data-uitleg="Vul een postcode in, zoals 1234 AB." required></div><div class="veld"><label for="plaats">Plaats</label><input id="plaats" name="plaats" autocomplete="address-level2" required></div></div></div>`}</div>
    <p class="klein">Wijzigen kan tot en met ${datum(d.deadline)}.</p><button class="knop groot breed" type="submit">Keuze doorgeven</button></form>`);
  const form = $('#sluitform'), adres = $('#adres'), geenDoos = () => leeg && form.rest?.value !== 'kaart';
  const wissel = () => { const niets = geenDoos(), thuis = d.levering === 'thuis' || form.levering?.value === 'thuis'; $('#waarheen').hidden = niets; if (adres) { adres.hidden = !thuis; $$('input', adres).forEach((i) => { i.disabled = !thuis || niets; }); } if ($('#vestiging')) $('#vestiging').hidden = thuis; };
  form.addEventListener('change', wissel); wissel();
  formulier(form, async (v) => {
    for (const p of vragen) mand.notitie.set(p.id, v[`o-${p.id}`]);
    await bewaar();
    // De rest gaat pas op de kaart als het doorgeven lukt. Mislukt het, dan is de doos nog zoals hij was.
    const items = mand.items(), k = items.find((i) => i.id === 'kaart'); if (v.rest === 'kaart') k ? k.aantal += opKaart : items.push({ id: 'kaart', aantal: opKaart, opmerking: '' });
    const n = await api('doos.sluiten', { items, levering: v.levering ?? (d.levering === 'thuis' ? 'thuis' : 'bedrijf'), vestiging: v.vestiging, doneer: v.rest === 'weg', adres: { straat: v.straat, postcode: v.postcode, plaats: v.plaats } });
    sluitDialoog(); dispatchEvent(new CustomEvent('zicht', { detail: toonKlaar(el, n, api) })); scrollTo(0, 0);
  });
}

function toonKlaar(el, d, api) {
  const map = new Map(d.producten.map((p) => [p.id, p])), leeg = !d.items.length, klaar = d.status === 'klaar';
  const kop = d.wacht ? 'Je kunt bijna kiezen' : !klaar ? 'De keuzetijd is voorbij' : leeg ? 'Bedankt voor je gift' : d.automatisch ? 'We hebben een pakket voor je gekozen' : d.pak === 'verzonden' ? 'Je pakket is onderweg' : 'Je keuze is doorgegeven';
  const uitleg = d.wacht ? `Vanaf ${datum(d.start)} kun je hier ${vak(d.budget)} vullen.` : !klaar ? 'Je hebt geen keuze doorgegeven. Vraag je werkgever wat er nu gebeurt.' : leeg ? 'Al je vakjes gaan naar de voedselbank.'
    : `We bezorgen uiterlijk ${datum(d.bezorgd)} ${d.gekozenLevering === 'thuis' ? `bij je thuis in ${d.plaats}` : `op ${d.vestiging}`}.`;
  const over = d.budget - d.items.reduce((n, i) => n + i.aantal * i.munten, 0);
  zet(el, h`${deurscherm(h`${afzender(d)}<h1>${kop}</h1><p>${uitleg}</p>${tijdlijn(d)}`, { nacht: !klaar, doos: klaar && !leeg, klik: klaar ? 'klop' : '', kort: true })}<section class="blad smal">${!leeg && h`<h2>In je pakket</h2>${doosVan(d.items, map, d.budget)}`}
    ${!leeg && h`<ul class="regels groot">${d.items.map((i) => regel(map.get(i.id) ?? { id: i.id, merk: '', naam: 'Product niet meer in het assortiment' }, i.aantal, h`${vak(i.aantal * i.munten)}${i.opmerking && i.id !== 'wens' && h`<small>${i.opmerking}</small>`}`, i.opmerking))}</ul>`}
    ${klaar && d.doneer && !leeg && h`<p>Je gaf ook ${vak(over)} aan de voedselbank.</p>`}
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
  zet(el, h`<section class="blad smal"><h1>Dag ${ik.naam.split(' ')[0]}</h1>${l.length ? h`<ul class="acties">${l.map((p) => h`<li><a href="#pakket-${p.id}"><span><b>${p.bedrijf}</b><small>${p.actie}</small></span><span><b>${vak(p.budget)}</b><small>Kiezen tot en met ${datum(p.deadline, true)}</small></span><span class="vlag ${p.status === 'klaar' ? 'afgerond' : 'open'}">${p.pak === 'verzonden' ? 'Verzonden' : p.status === 'klaar' ? 'Doorgegeven' : 'Nog kiezen'}</span></a></li>`)}</ul>` : h`<p>Je hebt nog geen pakket. Voeg er een toe met de code van je werkgever.</p>`}
    <form id="erbij" class="inlijn"><div class="veld"><label for="code">Pakket toevoegen</label><input id="code" name="code" placeholder="Code van acht tekens" autocomplete="off" maxlength="12" required></div><button class="knop" type="submit">Toevoegen</button></form>
    <p><button class="link" data-doe="wegaccount">Account verwijderen</button></p></section>`);
  formulier($('#erbij'), async (v) => { const r = await roep('code', { code: v.code }); location.hash = `#pakket-${r.pakket}`; });
}
