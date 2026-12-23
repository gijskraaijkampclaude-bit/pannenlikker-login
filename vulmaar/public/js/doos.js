import { h, $, $$, api, zet, meld, datum, meer, formulier } from './hulp.js';
import { doosBeeld, kaartje, stapper, productInfo, munten, muntrij, LABEL } from './winkel.js';
import { toonDialoog, sluitDialoog } from './dialoog.js';

/** Rekent mee in de browser; de server controleert alles nog een keer. */
export function maakMand(producten, budget, ruimte, items = []) {
  const map = new Map(producten.map((p) => [p.id, p])), in_ = new Map(items.map((i) => [i.id, i.aantal]));
  const som = (k) => [...in_].reduce((n, [id, a]) => n + a * (map.get(id)?.[k] ?? 0), 0);
  const m = {
    map, budget, aantal: (id) => in_.get(id) ?? 0, items: () => [...in_].map(([id, aantal]) => ({ id, aantal })),
    get uit() { return som('munten'); }, get plek() { return som('ruimte'); },
    waarom(p) {
      if (p.over !== null && m.aantal(p.id) >= p.over) return `Van ${p.naam} zijn er niet meer.`;
      if (p.munten > budget - m.uit) return `Hiervoor heb je ${meer(p.munten - (budget - m.uit), 'munt', 'munten')} te weinig.`;
      if (p.ruimte > ruimte - m.plek) return 'De doos is vol. Haal er iets uit om plaats te maken.';
      return '';
    },
    plus(id) { const p = map.get(id), w = m.waarom(p); if (w) return w; in_.set(id, m.aantal(id) + 1); return ''; },
    min(id) { const n = m.aantal(id) - 1; n > 0 ? in_.set(id, n) : in_.delete(id); },
  };
  return m;
}

export async function toonDoos(el) {
  const d = await api('doos');
  if (d.status === 'klaar' || !d.open) return toonDicht(el, d);
  // Een product dat intussen uit het assortiment is, valt uit de doos.
  const bekend = new Set(d.producten.map((p) => p.id));
  const weg = d.items.filter((i) => !bekend.has(i.id)).length;
  const mand = maakMand(d.producten, d.budget, d.ruimte, d.items.filter((i) => bekend.has(i.id)));
  const voornaam = d.naam.split(' ')[0], f = { cat: '', zoek: '', labels: new Set(), past: false };
  if (weg) meld('Een product uit je doos is niet meer leverbaar. Kies iets anders.');

  zet(el, h`<section class="vuller">
    <div class="doospaneel"><div class="plakt">
      <p class="groet">Dag ${voornaam}, ${d.bedrijf} geeft je <b>${d.budget} munten</b>.</p>${d.boodschap && h`<blockquote>${d.boodschap}</blockquote>`}
      <div id="beeld"></div><div id="stand"></div>
      <button class="knop groot" data-doe="dicht">Doos dichtdoen</button><p class="klein"><span id="bewaard">Je keuze wordt vanzelf bewaard.</span> Kiezen kan tot en met ${datum(d.deadline)}.</p><div id="inhoudlijst"></div></div></div>
    <div class="winkel"><h1>Vul je doos</h1>
      <div class="filters"><label class="zoek"><span class="sr">Zoek een product</span><input id="zoek" type="search" placeholder="Zoek op naam, bijvoorbeeld thee" autocomplete="off"></label>
        <div class="rij scroll" role="group" aria-label="Soort">${['', ...new Set(d.producten.map((p) => p.categorie))].map((c) => h`<button class="filter" data-doe="cat" data-cat="${c}" aria-pressed="${!c}">${c || 'Alles'}</button>`)}</div>
        <div class="rij" role="group" aria-label="Dieet en budget">${Object.entries(LABEL).map(([k, v]) => h`<label class="vink"><input type="checkbox" data-label="${k}">${v}</label>`)}<label class="vink"><input type="checkbox" id="past">Past nog in mijn doos</label></div></div>
      <ul class="schap" id="schap"></ul><p id="niets" hidden>Niets gevonden. <button class="link" data-doe="wis">Wis de filters</button></p></div>
    <div class="balk"><div id="balkstand"></div><button class="knop" data-doe="dicht">Doos dichtdoen</button></div></section>`);

  let nieuw = '', wacht, bezig = Promise.resolve(), vuil = false;
  const knop = (p) => stapper(p, mand.aantal(p.id), !mand.waarom(p));
  const bij = () => {
    const over = mand.budget - mand.uit, vakjes = d.ruimte - mand.plek;
    $('#beeld').innerHTML = doosBeeld(mand.items(), mand.map, { naam: voornaam, nieuw });
    zet($('#stand'), h`${muntrij(mand.uit, mand.budget)}<p class="stand" aria-live="polite">Nog ${munten(over)} en ${meer(vakjes, 'vakje', 'vakjes')} vrij</p>`);
    zet($('#inhoudlijst'), h`<ul class="lijst">${mand.items().map((i) => { const p = mand.map.get(i.id); return h`<li><span>${i.aantal > 1 && h`${i.aantal}× `}${p.naam}</span><button class="link" data-doe="min" data-id="${p.id}" data-f="l-${p.id}" aria-label="${p.naam} uit de doos">Eruit</button></li>`; })}</ul>`);
    $('#balkstand').innerHTML = h`${munten(over)}<small>over, ${meer(mand.items().reduce((n, i) => n + i.aantal, 0), 'ding', 'dingen')} in je doos</small>`;
    $$('#schap .product').forEach((li) => { const p = mand.map.get(li.dataset.id); li.classList.toggle('kanniet', !!mand.waarom(p) && !mand.aantal(p.id)); zet($('.actie', li), knop(p)); });
    nieuw = '';
  };
  const schap = () => {
    const z = f.zoek.toLowerCase(), l = d.producten.filter((p) => (!f.cat || p.categorie === f.cat) && (!z || `${p.naam} ${p.categorie} ${p.omschrijving}`.toLowerCase().includes(z))
      && [...f.labels].every((x) => p.labels.split(',').includes(x)) && (!f.past || mand.aantal(p.id) || !mand.waarom(p)));
    $('#schap').innerHTML = l.map((p) => kaartje(p, knop(p))).join(''); $('#niets').hidden = l.length > 0; bij();
  };
  const bewaar = () => {
    clearTimeout(wacht);
    bezig = bezig.then(async () => {
      if (!vuil) return; vuil = false;
      try { await api('doos.bewaren', { items: mand.items() }); if ($('#bewaard')) $('#bewaard').textContent = 'Bewaard.'; }
      catch (e) { vuil = true; if ($('#bewaard')) $('#bewaard').textContent = 'Nog niet bewaard.'; meld(e.message, 'mis'); }
    });
    return bezig;
  };
  const wijzig = () => { vuil = true; $('#bewaard').textContent = 'Bewaren…'; clearTimeout(wacht); wacht = setTimeout(bewaar, 500); bij(); };
  const doe = {
    plus(id) { const w = mand.plus(id); if (w) return meld(w); nieuw = id; wijzig(); },
    min(id) { mand.min(id); wijzig(); },
    bekijk(id) { const p = mand.map.get(id); toonDialoog(productInfo(p, mand.waarom(p) ? h`<p class="klein">${mand.waarom(p)}</p>` : h`<button class="knop" data-doe="plus" data-id="${id}" data-sluit>In de doos</button>`)); },
    cat(_, k) { f.cat = k.dataset.cat; $$('.filter', el).forEach((b) => b.setAttribute('aria-pressed', b === k)); schap(); },
    wis() { f.cat = f.zoek = ''; f.labels.clear(); f.past = false; $('#zoek').value = ''; $$('.filters input[type=checkbox]').forEach((c) => { c.checked = false; }); $$('.filter', el).forEach((b) => b.setAttribute('aria-pressed', !b.dataset.cat)); schap(); },
    dicht: () => sluiten(el, d, mand, bewaar),
  };
  el.oninput = (e) => {
    if (e.target.id === 'zoek') f.zoek = e.target.value.trim();
    else if (e.target.id === 'past') f.past = e.target.checked;
    else if (e.target.dataset.label) f.labels[e.target.checked ? 'add' : 'delete'](e.target.dataset.label);
    else return;
    schap();
  };
  schap();
  return { doe, weg: () => { if (vuil) bewaar(); } };
}

function sluiten(el, d, mand, bewaar) {
  const over = mand.budget - mand.uit, leeg = !mand.items().length;
  if (leeg && !d.magDoneren) return meld('Je doos is nog leeg. Kies eerst iets uit.');
  const thuis = d.levering !== 'bedrijf';
  toonDialoog(h`<form id="sluitform"><h2 id="dialoogtitel">${leeg ? 'Alles weggeven?' : 'Doos dichtdoen'}</h2>
    ${!leeg && d.levering === 'keuze' && h`<fieldset><legend>Waar mag je doos heen?</legend><label class="keus"><input type="radio" name="levering" value="bedrijf" checked><span><b>Naar het werk</b>${d.bedrijfsadres}</span></label><label class="keus"><input type="radio" name="levering" value="thuis"><span><b>Naar huis</b>Je werkgever ziet je adres niet.</span></label></fieldset>`}
    ${!leeg && thuis && h`<div id="adres" ${d.levering === 'keuze' ? h`hidden` : ''}><div class="veld"><label for="straat">Straat en huisnummer</label><input id="straat" name="straat" autocomplete="street-address" required></div>
      <div class="twee"><div class="veld"><label for="postcode">Postcode</label><input id="postcode" name="postcode" autocomplete="postal-code" pattern="\\s*[1-9][0-9]{3}\\s?[A-Za-z]{2}\\s*" data-uitleg="Vul een postcode in, zoals 1234 AB." required></div><div class="veld"><label for="plaats">Plaats</label><input id="plaats" name="plaats" autocomplete="address-level2" required></div></div></div>`}
    ${over > 0 && d.magDoneren && h`<label class="keus"><input type="checkbox" name="doneer" ${leeg ? h`checked` : ''}><span><b>Geef mijn laatste ${meer(over, 'munt', 'munten')} weg</b>Je werkgever schenkt dit bedrag aan de voedselbank.</span></label>`}
    <p class="klein">Je kunt je doos nog openen en wijzigen tot en met ${datum(d.deadline)}.</p><button class="knop groot" type="submit">${leeg ? 'Munten weggeven' : 'Strik erom'}</button></form>`);
  const form = $('#sluitform'), adres = $('#adres');
  const wissel = () => { if (!adres) return; const aan = d.levering === 'thuis' || form.levering?.value === 'thuis'; adres.hidden = !aan; $$('input', adres).forEach((i) => { i.disabled = !aan; }); };
  form.addEventListener('change', wissel); wissel();
  formulier(form, async (v) => {
    await bewaar();
    const n = await api('doos.sluiten', { items: mand.items(), levering: v.levering ?? 'bedrijf', doneer: v.doneer, adres: { straat: v.straat, postcode: v.postcode, plaats: v.plaats } });
    sluitDialoog(); toonDicht(el, n, true); scrollTo(0, 0);
  });
}

function toonDicht(el, d, net) {
  const map = new Map(d.producten.map((p) => [p.id, p])), leeg = !d.items.length;
  const kop = !d.open && d.status !== 'klaar' ? 'De keuzetijd is voorbij' : leeg ? 'Dank je wel, namens de voedselbank' : d.automatisch ? 'We hebben een doos voor je gevuld' : d.pak === 'verzonden' ? 'Je doos is onderweg' : 'Je doos is dicht';
  const waar = d.gekozenLevering === 'thuis' ? `je huisadres in ${d.plaats}` : d.bedrijfsadres;
  zet(el, h`<section class="dicht ${net ? 'net' : ''}"><div>${doosBeeld(d.items, map, { naam: d.naam.split(' ')[0], dicht: true })}</div><div><h1>${kop}</h1>
    <p>${d.status !== 'klaar' ? 'Je hebt geen keuze doorgegeven. Vraag je werkgever wat er nu gebeurt.' : leeg ? 'Al je munten gaan naar het goede doel.' : h`Hij gaat naar ${waar}. ${d.open && `Tot en met ${datum(d.deadline)} kun je nog wijzigen.`}`}</p>
    <ul class="lijst">${d.items.map((i) => h`<li><span>${i.aantal > 1 && h`${i.aantal}× `}${map.get(i.id)?.naam ?? i.id}</span>${munten(i.aantal * i.munten)}</li>`)}</ul>
    ${d.doneer && h`<p>Je hebt ook ${meer(d.budget - d.items.reduce((n, i) => n + i.aantal * i.munten, 0), 'munt', 'munten')} weggegeven.</p>`}
    ${d.open && h`<button class="knop tweede" data-doe="heropen">Doos weer openen</button>`}</div></section>`);
  const doe = { async heropen() { await api('doos.openen'); dispatchEvent(new HashChangeEvent('hashchange')); } };
  if (net) dispatchEvent(new CustomEvent('zicht', { detail: { doe } }));
  return { doe };
}
