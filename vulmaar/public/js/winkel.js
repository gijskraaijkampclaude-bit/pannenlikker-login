import { h, $, $$, prijs } from './hulp.js';

export const foto = (p, groot) => h`<span class="foto"><img src="foto/${p.id}.webp" alt="" width="480" height="480" ${groot ? '' : h`loading="lazy"`} decoding="async"></span>`;
const LABEL = { vegan: 'Vegan', vegetarisch: 'Vegetarisch', glutenvrij: 'Glutenvrij', 'zonder noten': 'Zonder noten', halal: 'Halal' };
const labels = (p) => p.labels ? p.labels.split(',') : [];

export const kaartje = (p, eenheid, knop) => h`<li class="product" data-id="${p.id}"><button class="bekijk" data-doe="bekijk" data-id="${p.id}" data-f="b-${p.id}">${foto(p)}<span class="merk">${p.merk === 'Ongemerkt' ? 'Zonder merk' : p.merk}</span><span class="naam">${p.naam}</span></button>
  <div class="onder"><b>${prijs(p.munten, eenheid)}</b><span class="actie">${knop}</span></div></li>`;
export const stapper = (p, n, kan) => p.over === 0 && !n ? h`<span class="op">Uitverkocht</span>` : n
  ? h`<span class="stapper"><button data-doe="min" data-id="${p.id}" data-f="m-${p.id}" aria-label="Eén minder: ${p.merk} ${p.naam}">−</button><b aria-live="polite">${n}</b><button data-doe="plus" data-id="${p.id}" data-f="p-${p.id}" aria-disabled="${!kan}" aria-label="Nog een: ${p.merk} ${p.naam}">+</button></span>`
  : h`<button class="kies" data-doe="plus" data-id="${p.id}" data-f="p-${p.id}" aria-disabled="${!kan}" aria-label="Kies ${p.merk} ${p.naam}">Kies</button>`;

const ETEN = ['Chocolade en zoet', 'Borrel en hartig', 'Koffie en thee', 'Drinken zonder alcohol', 'Koken'];
export const productInfo = (p, eenheid, knop = '') => h`<div class="info">${foto(p, true)}<div><p class="merk">${p.merk === 'Ongemerkt' ? 'Zonder merk' : p.merk}</p><h2 id="dialoogtitel">${p.naam}</h2><p>${p.omschrijving}</p><p class="prijs">${prijs(p.munten, eenheid)}</p>${knop}
  <dl>${ETEN.includes(p.categorie) && h`<dt>Allergenen</dt><dd>${p.allergenen || 'Nog niet bevestigd. Heb je een allergie? Kijk altijd op de verpakking.'}</dd>`}${p.labels && h`<dt>Geschikt voor</dt><dd>${labels(p).map((l) => LABEL[l] ?? l).join(', ')}</dd>`}${p.over !== null && h`<dt>Nog beschikbaar</dt><dd>${p.over}</dd>`}</dl>
  <p class="klein">De foto laat het soort product zien. Merk, kleur en verpakking kunnen anders zijn.</p></div></div>`;

const PRIJZEN = [['', 'Alle prijzen'], ['1-10', 'Tot en met 10'], ['11-20', '11 tot en met 20'], ['21-35', '21 tot en met 35'], ['36-9999', 'Vanaf 36']];
/** Productoverzicht met filters. knop(p) tekent de knop per product, past(p) hoort bij "past in mijn budget". */
export function schapkast(el, producten, { eenheid, knop = () => '', past, cat = '' } = {}) {
  const f = { cat, zoek: '', prijs: '', sort: '', past: false, dieet: new Set() };
  const cats = [...new Set(producten.map((p) => p.categorie))], dieet = [...new Set(producten.flatMap(labels))].filter((l) => LABEL[l]);
  el.innerHTML = h`<div class="kast"><details class="filters" ${matchMedia('(min-width:900px)').matches ? h`open` : ''}><summary>Filters</summary><div>
      <fieldset class="catlijst"><legend>Soort</legend>${['', ...cats].map((c) => h`<label><input type="radio" name="kcat" value="${c}" ${c === cat ? h`checked` : ''}><span>${c || 'Alles'}</span><small>${producten.filter((p) => !c || p.categorie === c).length}</small></label>`)}</fieldset>
      <fieldset class="catlijst"><legend>${eenheid === 'euro' ? 'Bedrag' : 'Prijs in ' + (eenheid ?? 'punten')}</legend>${PRIJZEN.map(([w, t]) => h`<label><input type="radio" name="kprijs" value="${w}" ${w ? '' : h`checked`}><span>${t}</span></label>`)}</fieldset>
      ${dieet.length > 0 && h`<fieldset class="catlijst"><legend>Dieet</legend>${dieet.map((l) => h`<label><input type="checkbox" data-dieet="${l}"><span>${LABEL[l]}</span></label>`)}</fieldset>`}</div></details>
    <div class="vak"><div class="zoekrij"><label class="zoek"><span class="sr">Zoek op product of merk</span><input id="kzoek" type="search" placeholder="Zoek op product of merk" autocomplete="off"></label>
      ${past && h`<label class="vink"><input type="checkbox" id="kpast">Past in mijn budget</label>`}
      <label class="sorteer"><span class="sr">Sorteer</span><select id="ksort"><option value="">Aanbevolen</option><option value="op">Prijs, laag naar hoog</option><option value="af">Prijs, hoog naar laag</option><option value="az">Naam, A tot Z</option></select></label></div>
      <p class="klein" id="kaantal" role="status"></p><ul class="schap" id="schap"></ul><p id="kniets" hidden>Geen producten met deze filters. <button class="link" id="kwis" type="button">Wis de filters</button></p></div></div>`;
  const teken = () => {
    const z = f.zoek.toLowerCase(), [van, tot] = f.prijs ? f.prijs.split('-').map(Number) : [0, 1e9];
    const l = producten.filter((p) => (!f.cat || p.categorie === f.cat) && p.munten >= van && p.munten <= tot && (!z || `${p.merk} ${p.naam} ${p.categorie} ${p.omschrijving}`.replaceAll("\u00a0"," ").toLowerCase().includes(z))
      && [...f.dieet].every((x) => labels(p).includes(x)) && (!f.past || past(p)));
    const s = { op: (a, b) => a.munten - b.munten, af: (a, b) => b.munten - a.munten, az: (a, b) => a.naam.localeCompare(b.naam, 'nl') }[f.sort]; if (s) l.sort(s);
    $('#schap', el).innerHTML = l.map((p) => kaartje(p, eenheid, knop(p))).join('');
    $('#kniets', el).hidden = l.length > 0; $('#kaantal', el).textContent = `${l.length} ${l.length === 1 ? 'product' : 'producten'}`;
  };
  el.oninput = (e) => {
    const t = e.target;
    if (t.id === 'kzoek') f.zoek = t.value.trim(); else if (t.name === 'kcat') f.cat = t.value; else if (t.name === 'kprijs') f.prijs = t.value;
    else if (t.id === 'ksort') f.sort = t.value; else if (t.id === 'kpast') f.past = t.checked; else if (t.dataset.dieet) f.dieet[t.checked ? 'add' : 'delete'](t.dataset.dieet); else return;
    teken();
  };
  $('#kwis', el).onclick = () => { f.cat = f.zoek = f.prijs = ''; f.past = false; f.dieet.clear(); $('#kzoek', el).value = ''; $$('input[type=checkbox]', el).forEach((c) => { c.checked = false; }); $$('input[type=radio]', el).forEach((c) => { c.checked = !c.value; }); teken(); };
  teken();
  return { teken };
}
