import { h, api, zet, meld, euro, datum, meer, velden, prijs, kopieer } from './hulp.js';
import { vlag, voortgang } from './bedrijf.js';
import { foto } from './winkel.js';
import { vraag } from './dialoog.js';
import { maakZoeker, rangschik } from './zoek.js';

const tabs = (nu) => h`<nav class="tabs scroll" aria-label="Magazijn">${[['magazijn', 'Acties'], ['inkoop', 'Inkopen'], ['producten', 'Producten'], ['aanvragen', 'Berichten']].map(([k, t]) => h`<a href="#${k}" ${k === nu ? h`aria-current="page"` : ''}>${t}</a>`)}</nav>`;

export async function toonMagazijn(el) {
  const { acties, mails, ongecontroleerd } = await api('overzicht');
  const nu = { ingediend: 'Nakijken', open: 'Loopt', gesloten: 'Inkopen', ingekocht: 'Inpakken', afgerond: 'Klaar' };
  zet(el, h`<section class="blad">${tabs('magazijn')}<h1>Acties</h1>${mails.wacht > 0 && h`<p class="uitleg">${meer(mails.wacht, 'bericht wacht', 'berichten wachten')} op verzending.</p>`}${ongecontroleerd > 0 && h`<p class="uitleg">Van ${meer(ongecontroleerd, 'product zijn', 'producten zijn')} prijs en etiket nog niet gecontroleerd. <a href="#producten">Naar producten</a></p>`}
    ${acties.length ? Object.keys(nu).filter((s) => acties.some((a) => a.status === s)).map((s) => h`<h2>${nu[s]}</h2><ul class="acties">${acties.filter((a) => a.status === s).map((a) => { const m = a.kosten.laag + a.kosten.hoog + a.kosten.kaarten - a.inkoop; return h`<li><div><span><b>${a.bedrijf}</b><small>${a.naam}, ${prijs(a.budget, a.eenheid)}, sluit ${datum(a.deadline, true)}, bezorgen ${datum(a.bezorgd, true)}</small><small>${a.contact}, KVK ${a.kvk}</small></span>
      <span class="mid">${s === 'ingekocht' ? h`${voortgang(a.ingepakt, a.kosten.aantal)}<small>${a.ingepakt} van ${a.kosten.aantal} ingepakt</small>` : h`${voortgang(a.kosten.klaar, a.kosten.aantal)}<small>${a.kosten.klaar} van ${a.kosten.aantal} gekozen</small>`}</span>
      <span><b>${euro(a.kosten.ex)}</b><small>${euro(m)} marge op producten</small></span>
      <span class="rij">${s === 'ingediend' ? h`<button class="knop" data-doe="goed" data-id="${a.id}">Goedkeuren</button><button class="link" data-doe="terug" data-id="${a.id}">Terugsturen</button>` : s === 'open' ? h`<button class="knop tweede" data-doe="sluit" data-id="${a.id}" data-naam="${a.bedrijf}">Nu sluiten</button>` : s === 'gesloten' ? h`<a class="knop" href="#inkoop">Naar inkoop</a>` : h`<a class="knop ${s === 'afgerond' ? 'tweede' : ''}" href="#pakken-${a.id}">Paklijst</a>`}</span></div></li>`; })}</ul>`)
      : h`<div class="leeg"><h2>Nog geen acties</h2><p>Zodra een bedrijf een actie indient, staat hij hier.</p></div>`}</section>`);
  const na = async (n, id, t) => { await api(n, { id }); meld(t); await toonMagazijn(el); };
  return { doe: {
    goed: (id) => na('actie.goedkeuren', id, 'Goedgekeurd. De uitnodigingen staan klaar.'), terug: (id) => na('actie.terugsturen', id, 'Teruggezet naar concept.'),
    async sluit(id, k) { if (await vraag(`Actie van ${k.dataset.naam} sluiten?`, 'Niemand kan daarna nog kiezen. Dit kun je niet terugdraaien.', 'Sluiten')) await na('actie.sluiten', id, 'Gesloten. De producten staan op de inkooplijst.'); },
  } };
}

export async function toonInkoop(el) {
  const { regels, acties } = await api('inkoop'), per = Map.groupBy?.(regels, (r) => r.leverancier) ?? regels.reduce((m, r) => m.set(r.leverancier, [...(m.get(r.leverancier) ?? []), r]), new Map());
  const lijst = [...per].map(([l, rs]) => `${l}\n${rs.filter((r) => r.bestel).map((r) => `${r.bestel}\t${r.merk} ${r.naam}${r.opmerkingen ? ` (${r.opmerkingen})` : ''}`).join('\n')}`).join('\n\n');
  zet(el, h`<section class="blad">${tabs('inkoop')}<div class="kop"><div><h1>Inkopen</h1><p>${acties.length ? h`Alles wat nodig is voor ${acties.map((a) => a.bedrijf).join(', ')}, afgerond op hele verpakkingen.` : 'Hier komt de bestellijst zodra een actie gesloten is.'}</p></div>
    ${regels.length > 0 && h`<div class="rij"><button class="knop tweede" data-doe="kopie">Lijst kopiëren</button><button class="knop" data-doe="binnen">Alles is binnen</button></div>`}</div>
    ${[...per].map(([l, rs]) => h`<h2>${l}</h2><div class="tabel"><table class="cijfers"><thead><tr><th>Product</th><th>Nodig</th><th>Op de plank</th><th>Bestellen</th><th>Bedrag</th></tr></thead><tbody>${rs.map((r) => h`<tr><td>${r.merk} ${r.naam}${r.opmerkingen && h`<small>${r.opmerkingen}</small>`}</td><td>${r.nodig}</td><td>${r.plank}</td><td><b>${r.bestel}</b></td><td>${euro(r.bedrag)}</td></tr>`)}<tr class="som"><td colspan="4">Totaal ${l}</td><td>${euro(rs.reduce((n, r) => n + r.bedrag, 0))}</td></tr></tbody></table></div>`)}
    ${acties.length > 0 && !regels.length && h`<p>Niemand koos producten. <button class="link" data-doe="binnen">Rond de acties af</button></p>`}</section>`);
  return { doe: {
    kopie: () => kopieer(lijst, 'Lijst gekopieerd.'),
    async binnen() { if (await vraag('Is alles binnen?', 'De voorraad wordt bijgewerkt en de paklijsten komen vrij.', 'Ja, alles is binnen')) { await api('inkoop.ontvangen', { acties: acties.map((a) => a.id) }); location.hash = '#magazijn'; } },
  } };
}

export async function toonPakken(el, id) {
  let a = await api('paklijst', { id });
  const teken = () => zet(el, h`<section class="blad"><a class="terug" href="#magazijn">Alle acties</a><h1>Inpakken voor ${a.bedrijf}</h1><p>${a.dozen.filter((d) => d.pak !== 'wacht').length} van ${meer(a.dozen.length, 'pakket', 'pakketten')} ingepakt. Uiterlijk bezorgen op ${datum(a.bezorgd)}.</p>
    <ul class="paklijst">${a.dozen.map((d) => h`<li class="${d.pak}"><div class="kop"><div><h2>${d.naam} <span class="vlag">Doos ${d.doos}</span></h2><p>${d.levering === 'thuis' && d.adres ? h`Naar huis: ${d.adres.straat}, ${d.adres.postcode} ${d.adres.plaats}` : `Naar het werk: ${d.vestiging || a.adres.split('\n')[0]}`}</p></div>${d.pak === 'wacht' ? h`<button class="knop" data-doe="pak" data-pak="ingepakt" data-id="${d.id}">Ingepakt</button>` : d.pak === 'ingepakt' ? h`<span class="rij"><button class="knop" data-doe="pak" data-pak="verzonden" data-id="${d.id}">Verzonden</button><button class="link" data-doe="pak" data-pak="wacht" data-id="${d.id}">Terug</button></span>` : h`<span class="vlag afgerond">Verzonden</span>`}</div>
      <ul class="dingen">${d.items.map((i) => h`<li>${foto(i)}<span><b>${i.aantal}×</b> ${i.merk} ${i.naam}${i.opmerking && h`<small>${i.opmerking}</small>`}</span></li>`)}</ul></li>`)}</ul></section>`);
  teken();
  return { doe: { async pak(m, k) { a = await api('pak.zetten', { medewerker: Number(m), pak: k.dataset.pak }); teken(); } } };
}

export async function toonProducten(el) {
  const l = await api('producten');
  const veld = (p, n, t, w, s) => h`<div class="veld"><label for="${n}-${p.id}">${t}</label><input id="${n}-${p.id}" name="${n}" value="${w}" ${s ? h`type="number" min="0" step="${s}"` : ''}></div>`;
  zet(el, h`<section class="blad">${tabs('producten')}<h1>Producten</h1><p>De prijzen zijn ramingen tot je ze bij de leverancier hebt opgevraagd. Een nieuwe prijs geldt alleen voor pakketten die nog open zijn.</p>
    <div class="zoekrij"><label class="zoek"><span class="sr">Zoek een product</span><input id="zoekp" type="search" placeholder="Zoek op product, merk of soort"></label><label class="vink"><input type="checkbox" id="alleennog">Nog controleren</label><p class="klein" id="ptel" role="status"></p></div>
    <ul class="beheerlijst">${l.map((p) => h`<li data-id="${p.id}"><details><summary>${foto(p)}<span class="wie"><b>${p.merk} ${p.naam}</b><small>${p.leverancier}</small></span><span>${p.munten} punten</span><span>${euro(p.inkoop)} inkoop</span><span class="vlag ${p.gecontroleerd ? 'afgerond' : ''}">${!p.actief ? 'Niet in de winkel' : p.gecontroleerd ? 'Gecontroleerd' : 'Nog controleren'}</span></summary>
      <form data-id="${p.id}"><div class="vier">${veld(p, 'munten', 'Punten', p.munten, 1)}${veld(p, 'inkoop', 'Inkoop in euro', (p.inkoop / 100).toFixed(2), .01)}${veld(p, 'plank', 'Op voorraad', p.plank, 1)}${veld(p, 'maximaal', 'Oplage (mag leeg)', p.maximaal ?? '', 1)}</div>
      <div class="twee">${veld(p, 'leverancier', 'Leverancier', p.leverancier)}${veld(p, 'labels', 'Dieet, met komma\'s', p.labels)}</div><div class="vier">${veld(p, 'van', 'Leeftijd vanaf', p.van, 1)}${veld(p, 'tot', 'Leeftijd tot', p.tot, 1)}</div>${veld(p, 'zoek', 'Extra zoekwoorden', p.zoek)}${veld(p, 'allergenen', 'Allergenen volgens het etiket', p.allergenen)}
      <div class="rij"><label class="vink"><input type="checkbox" name="actief" ${p.actief ? h`checked` : ''}>In de winkel</label><label class="vink"><input type="checkbox" name="gecontroleerd" ${p.gecontroleerd ? h`checked` : ''}>Prijs en etiket gecontroleerd</label><button class="knop" type="submit">Product bewaren</button></div></form></details></li>`)}</ul></section>`);
  const zoeker = maakZoeker(l), map = new Map([...document.querySelectorAll('.beheerlijst>li')].map((li) => [li.dataset.id, li])), lijst = document.querySelector('.beheerlijst');
  const filter = () => {
    const q = document.querySelector('#zoekp').value.trim(), nog = document.querySelector('#alleennog').checked, r = (q ? rangschik(zoeker.zoek(q).score) : l).filter((p) => !nog || !p.gecontroleerd);
    lijst.replaceChildren(...r.map((p) => map.get(p.id))); document.querySelector('#ptel').textContent = meer(r.length, 'product', 'producten');
  };
  el.oninput = (e) => { if (['zoekp', 'alleennog'].includes(e.target.id)) filter(); };
  filter();
  el.onsubmit = async (e) => {
    e.preventDefault(); const v = velden(e.target);
    try { await api('product.wijzigen', { ...v, inkoop: Math.round(Number(v.inkoop) * 100), id: e.target.dataset.id }); const f = e.target.closest('li').querySelector('.vlag'); f.textContent = !v.actief ? 'Niet in de winkel' : v.gecontroleerd ? 'Gecontroleerd' : 'Nog controleren'; f.classList.toggle('afgerond', v.actief && v.gecontroleerd); l.find((p) => p.id === e.target.dataset.id).gecontroleerd = v.gecontroleerd; meld('Product bewaard.'); } catch (x) { meld(x.message, 'mis'); }
  };
}

export async function toonAanvragen(el) {
  const { aanvragen: l, wensen, problemen } = await api('overzicht');
  zet(el, h`<section class="blad">${tabs('aanvragen')}<h1>Berichten</h1>${problemen.length > 0 && h`<h2>Problemen met een pakket</h2><ul class="acties">${problemen.map((a) => h`<li class="${a.afgehandeld ? 'weg' : ''}"><div><span><b>${a.naam}</b><small>${a.bedrijf}${a.email && `, ${a.email}`}</small></span><span>${a.tekst}</span><span><small>${datum(a.aangemaakt, true)}</small></span><button class="knop tweede" data-doe="los" data-id="${a.id}">${a.afgehandeld ? 'Heropenen' : 'Opgelost'}</button></div></li>`)}</ul>`}${wensen.length > 0 && h`<h2>Gemist in het assortiment</h2><p class="chips">${wensen.map((w) => h`<span class="vlag">${w.tekst} (${w.aantal}×)</span>`)}</p>`}<h2>Aanvragen</h2>${l.length ? h`<ul class="acties">${l.map((a) => h`<li class="${a.afgehandeld ? 'weg' : ''}"><div><span><b>${a.bedrijf}</b><small>${a.naam}, ${a.email}</small></span><span><b>${a.aantal} pakketten van € ${a.budget}</b><small>${a.bericht || 'Geen bericht'}</small></span><span><small>${datum(a.aangemaakt, true)}</small></span><button class="knop tweede" data-doe="af" data-id="${a.id}">${a.afgehandeld ? 'Heropenen' : 'Afgehandeld'}</button></div></li>`)}</ul>` : h`<div class="leeg"><h2>Nog geen aanvragen</h2><p>Bedrijven die het formulier op de homepage invullen, komen hier binnen.</p></div>`}</section>`);
  return { doe: { async los(id) { await api('probleem.afhandelen', { id }); await toonAanvragen(el); }, async af(id) { await api('aanvraag.afhandelen', { id }); await toonAanvragen(el); } } };
}
