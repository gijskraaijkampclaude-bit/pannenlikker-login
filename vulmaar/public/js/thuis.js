// De homepage voor werkgevers.
import { h, $, $$, zet, euro, meer, vak, VAKJE } from './hulp.js';
import { toneelplaat, pand, nachtrij, sterrenhemel, voordeur, brievenbus, vakkendoos, vlokken } from './straat.js';
import { VRAGEN, aanvraagForm } from './paginas.js';
import { foto } from './winkel.js';
import { laatSneeuwen, rustig, vlieg } from './sneeuw.js';

const kerstjaar = () => { const n = new Date(); return n.getFullYear() + (n.getMonth() === 11 ? 1 : 0); };
const WINKELS = [['Eten en drinken', 'pand-eten', '50% 82%', 'Kaas, koffie, chocola'], ['Koken en wonen', 'fondue', '50% 50%', 'Pannen, plaids, kaarsen'], ['Muziek en spel', 'instax', '50% 50%', 'Speakers, spellen, camera’s'], ['Buiten en klussen', 'wandelthermos', '40% 50%', 'Thermos, sokken, gereedschap']];
// Eén keer iets doen zodra een stuk in beeld komt.
const inBeeld = (el, doe) => new IntersectionObserver((l, o) => { if (l.some((e) => e.isIntersecting)) { o.disconnect(); doe(); } }, { threshold: .45 }).observe(el);

export function bouwThuis() {
  $('#toneel').insertAdjacentHTML('afterbegin', h`${toneelplaat()}${vlokken(1.2)}`);
  $('#verder').innerHTML = h`
  <section id="zo" class="band"><div class="proef"><div><h2>Een lege doos die je team zelf vult</h2>
      <ol class="stapjes"><li><b>Jij kiest een bedrag</b>Elke € 5 is een vakje in de doos.</li><li><b>Je team vult de vakjes</b>Iedereen krijgt een eigen link en kiest op de telefoon of computer.</li><li><b>Wij doen de rest</b>We kopen in, pakken in en bezorgen, op het werk of thuis. Voor Sinterklaas of voor kerst.</li></ol></div>
    <div class="proefdoos"><div id="proefdoos"></div><p class="proefstand" aria-live="polite"></p><div class="proefkeus" role="group" aria-label="Vul de voorbeelddoos"></div><button class="knop groot" type="button" id="proefknop"></button></div></div></section>
  <section class="schemer"><i class="rand"></i>${vlokken(.6)}<div class="binnen"><div class="kopje"><h2>Ook iets voor die collega die alles al heeft</h2><p>Je team kiest uit <span data-aantal>meer dan honderd</span> cadeaus. Zit het er niet bij, dan vraagt iemand iets van een andere winkel of zet de rest op een cadeaukaart.</p></div>
    <div class="panden vijf-op-rij" tabindex="0" role="group" aria-label="Wat je team kan kiezen">${WINKELS.map(([n, f, pos, zin], i) => pand(i, h`<b>${n}</b>`, h`<img src="foto/${f}.webp" alt="" loading="lazy" style="object-position:${pos}">`, h`<span class="wat">${zin}</span>`))}${pand(4, h`<b>Eigen wens</b>`, foto({ id: 'wens' }), h`<span class="wat">Alles wat hier niet staat</span>`)}</div></div><i class="grond"></i></section>
  <section id="overzicht" class="band"><div class="duo"><div><h2>Drie dingen doe jij. De rest ligt bij ons.</h2><ul class="jij"><li>Je plakt je namenlijst</li><li>Je kiest een bedrag per persoon</li><li>Je prikt een dag voor de bezorging</li></ul>
      <p>Daarna volg je op één scherm wie klaar is. Wat iemand kiest, blijft privé.</p><p><a class="knop open" href="#werkwijze">Bekijk alle stappen</a></p></div>
    <div class="scherm"><div class="schermkop"><b>Kerst ${kerstjaar()}</b><span>Voorbeeld van jouw overzicht</span></div><div class="schermvak"><p class="tel"></p><div class="raampjes" role="img" aria-label="31 van de 40 klaar">${orde.map((o) => h`<i style="--d:${(o * .045).toFixed(2)}s" class="${o < 31 ? 'aan' : ''}"></i>`)}</div>
      <dl><div><dt>Budget per persoon</dt><dd>€ 50</dd></div><div><dt>Kiezen tot en met</dt><dd>19 november</dd></div><div><dt>Bezorgen</dt><dd>17 december</dd></div></dl><button class="knop" type="button" data-her>Herinner 9 collega’s</button></div></div></div></section>
  <section id="prijs" class="nacht"><i class="rand"></i>${sterrenhemel}${vlokken(.8)}<div class="binnen"><div class="prijsrij"><form id="prijsform"><div><h2>Elk verlicht raam is een collega</h2><p>Kies hoeveel mensen je bedankt en zie wat het hoogstens kost.</p></div>
      <div class="veld"><label for="t-n">Medewerkers <output></output></label><input id="t-n" name="n" type="range" min="10" max="250" value="40"></div>
      <fieldset class="pil"><legend>Budget per persoon</legend>${[25, 50, 75, 100].map((b) => h`<label><input type="radio" name="b" value="${b}" ${b === 50 ? h`checked` : ''}><span>€ ${b}</span></label>`)}</fieldset>
      <fieldset class="pil"><legend>Bezorgen</legend><label><input type="radio" name="waar" value="werk" checked><span>Op het werk</span></label><label><input type="radio" name="waar" value="thuis"><span>Bij iedereen thuis</span></label></fieldset></form>
      <div class="maan" aria-live="polite"><p>Hoogstens</p><b></b><p>exclusief btw</p></div></div><p class="uitlegprijs"></p></div><div class="nachtrij" role="img" aria-label="Een straat waarin elk verlicht raam een collega is"></div><i class="grond"></i></section>
  <section id="vragen" class="band"><div class="vraagrij"><div class="vragen een"><h2>Goed om te weten</h2>${VRAGEN.slice(0, 4).map(([v, a]) => h`<details><summary>${v}</summary><p>${a}</p></details>`)}<p><a href="#werkwijze">Alle vragen en antwoorden</a></p></div>${brievenbus}</div></section>
  <section id="einde" class="deurscherm ochtend"><i class="rand"></i>${voordeur({ doos: true, klik: 'klop' })}${vlokken()}<div class="deurtekst"><h2>Hoeveel mensen wil jij bedanken?</h2><p>Je krijgt binnen twee werkdagen een voorstel met een prijs en een planning. Liever meteen beginnen? <a href="#registreren">Maak een bedrijfsaccount</a>.</p><div id="aanvraagform"></div></div></section>`;
  // Bij je aanvraag gaat de voordeur open.
  aanvraagForm($('#aanvraagform'), 'a', () => $('#einde .deurtje').classList.add('open'));
  const r = $('.raampjes'), tel = $('.schermvak .tel'), naar = (n) => { tel.textContent = `${n} van de 40 klaar`; }; naar(31);
  if (!rustig.matches) { r.classList.add('wacht'); naar(0); inBeeld(r, () => { r.classList.remove('wacht'); let n = 0; const k = setInterval(() => { naar(++n); if (n >= 31) clearInterval(k); }, 45); }); }
  $('[data-her]').onclick = (e) => { e.target.textContent = 'Herinnering verstuurd'; e.target.classList.add('gedaan'); };
  laatSneeuwen();
}
const orde = Array.from({ length: 40 }, (_, i) => (i * 17 + 5) % 40);

/** Zodra het assortiment er is: aantallen, echte prijzen en de voorbeelddoos. */
export function vulThuis(tarief, producten) {
  $$('[data-aantal]').forEach((e) => { e.textContent = producten.length; });
  $('#vanaf').textContent = euro(2500 + tarief.inpak, tarief.inpak % 100 ? 2 : 0);
  proef(new Map(producten.map((p) => [p.id, p])));
  const f = $('#prijsform'), rij = $('#prijs .nachtrij'); rij.innerHTML = nachtrij(40); const ramen = $$('[data-nr]', rij);
  const reken = (e) => {
    const n = Number(f.n.value), b = Number(f.b.value), thuis = f.waar.value === 'thuis', per = tarief.inpak + (thuis ? tarief.thuis : 0);
    $('output', f).textContent = n; $('.maan b').textContent = euro(n * (b * 100 + per), 0).replace(/\s/g, ' ');
    $('.uitlegprijs').textContent = `${n} keer € ${b} aan cadeaus en ${euro(per)} voor inpakken${thuis ? ' en thuisbezorgen' : ' en bezorgen op één adres'}. Vakjes die leeg blijven, betaal je niet.`;
    ramen.forEach((r) => r.classList.toggle('aan', r.dataset.nr < n));
    if (e && $('#a-aantal')) { $('#a-aantal').value = n; $('#a-budget').value = b; }
  };
  f.oninput = reken; f.onsubmit = (e) => e.preventDefault(); reken();
}

// De voorbeelddoos van tien vakjes. Als hij in beeld komt, vallen de eerste twee cadeaus er vanzelf in.
let gestart = false;
function proef(map) {
  const tot = 10, l = [['de-bonen', 'Koffiebonen'], ['wijnglazen', 'Wijnglazen'], ['plaid', 'Plaid'], ['stroopwafels', 'Stroopwafels'], ['puzzel', 'Puzzel'], ['merci', 'Chocolade'], ['wens', 'Eigen wens', 4], ['kaart', 'Cadeaukaart', 0]]
    .filter(([id]) => map.has(id)).map(([id, naam, n]) => ({ id, naam, beeld: foto(map.get(id)), vak: n ?? map.get(id).munten / VAKJE, rest: n === 0 }));
  const keus = $('.proefkeus'), knop = $('#proefknop'), stand = $('.proefstand'); let mee = [], dicht = false, zeg = '';
  const som = () => mee.reduce((n, x) => n + x.vak, 0);
  const teken = (nieuw) => {
    zet($('#proefdoos'), vakkendoos(mee.map((x) => ({ ...x, naam: x.id === 'kaart' ? `€ ${x.vak * VAKJE}` : x.naam })), tot, { nieuw, dicht, naam: 'Voor jou' }));
    zet(keus, h`${l.map((x) => { const aan = mee.some((y) => y.id === x.id); return h`<button type="button" data-id="${x.id}" data-f="v-${x.id}" aria-pressed="${aan}">${x.beeld}<span>${x.naam}<small>${x.rest ? 'Met alles wat over is' : vak(x.vak * VAKJE)}</small></span></button>`; })}`);
    const over = tot - som(); stand.textContent = zeg || (dicht ? 'Klaar. Wij kopen dit in en pakken het in.' : over ? `Nog ${meer(over, 'vakje', 'vakjes')} vrij. Probeer het zelf.` : 'Vol. Doe de doos maar dicht.');
    knop.textContent = dicht ? 'Maak de doos weer open' : 'Doe de doos dicht';
  };
  const wissel = (id, van) => {
    const x = l.find((y) => y.id === id); if (!x) return; zeg = ''; dicht = false; const over = tot - som();
    if (mee.some((y) => y.id === id)) { mee = mee.filter((y) => y.id !== id); return teken(); }
    const n = x.rest ? over : x.vak; if (!n || n > over) { zeg = over ? `Daarvoor zijn ${meer(n, 'vakje', 'vakjes')} nodig en er zijn er ${over} vrij.` : 'De doos is vol. Haal eerst iets weg.'; return teken(); }
    vlieg(van && $('.foto', van), $('#proefdoos')); mee = [...mee, { ...x, vak: n }]; teken(id);
  };
  keus.onclick = (e) => { const b = e.target.closest('button'); if (b) wissel(b.dataset.id, b); };
  knop.onclick = () => { if (!mee.length) { zeg = 'Kies eerst iets.'; return teken(); } dicht = !dicht; zeg = ''; const d = $('#proefdoos .vakdoos'); d.classList.toggle('dicht', dicht); stand.textContent = dicht ? 'Klaar. Wij kopen dit in en pakken het in.' : 'Verander gerust nog iets.'; knop.textContent = dicht ? 'Maak de doos weer open' : 'Doe de doos dicht'; };
  if (gestart || rustig.matches) { mee = l.slice(0, 2); teken(); }
  else { teken(); gestart = true; inBeeld($('#proefdoos'), () => l.slice(0, 2).forEach((x, i) => setTimeout(() => { if (!dicht && !mee.some((y) => y.id === x.id) && mee.length === i) wissel(x.id); }, 500 + i * 650))); }
}
