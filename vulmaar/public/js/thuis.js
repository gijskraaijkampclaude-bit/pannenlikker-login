// De homepage voor werkgevers.
import { h, $, $$, zet, euro, meer } from './hulp.js';
import { toneelplaat, fotohuis, pand, nachtrij, sterrenhemel, voordeur, brievenbus } from './straat.js';
import { VRAGEN, aanvraagForm } from './paginas.js';

const rustig = matchMedia('(prefers-reduced-motion:reduce)');
const kerstjaar = () => { const n = new Date(); return n.getFullYear() + (n.getMonth() === 11 ? 1 : 0); };
const WINKELS = [['Eten en drinken', 'pand-eten', '50% 82%', 'Kaas, koffie en chocolade'], ['Koken en wonen', 'pand-koken', '62% 50%', 'Pannen, planken en lampen'], ['Geluid en spel', 'pand-spel', '62% 40%', 'Speakers, puzzels en spellen'], ['Buiten en klussen', 'pand-klussen', '58% 40%', 'Gereedschap en mutsen']];

export function bouwThuis() {
  $('#toneel').insertAdjacentHTML('afterbegin', h`${toneelplaat()}<canvas aria-hidden="true"></canvas>`);
  const stap = (huis, t, x) => h`<li>${huis}<div><h3>${t}</h3><p>${x}</p></div></li>`;
  $('#verder').innerHTML = h`
  <section id="zo" class="band"><div class="kopje"><h2>Jij bedankt je mensen, wij doen het werk</h2><p>Vulmaar regelt kerstpakketten voor bedrijven. Niet honderd keer dezelfde doos, maar voor iedereen een pakket dat past.</p></div>
    <ol class="trio">${stap(fotohuis('trap', '#4b6a80', 'huis-budget', '42% 50%'), 'Jij geeft een budget', 'Je plakt je namenlijst en kiest een bedrag per persoon en een datum.')}${stap(fotohuis('klok', '#c56a45', 'huis-kiezen', '66% 50%'), 'Je team kiest zelf', 'Iedereen krijgt een eigen link en vult het pakket op de telefoon. Een account is niet nodig.')}${stap(fotohuis('hals', '#5a4a7d', 'huis-bezorgen', '50% 31%'), 'Wij pakken in en bezorgen', 'Op het werk of bij iedereen thuis, met een naam op elke doos.')}</ol></section>
  <section class="helft petrol"><img src="foto/feest.webp" alt="Collega's geven elkaar een cadeau op het werk" loading="lazy" style="object-position:52% 40%"><div><h2>Drie dingen doe jij. De rest ligt bij ons.</h2>
    <div class="jijwij"><div><h3>Jij</h3><ul><li>Namenlijst invullen</li><li>Budget kiezen</li><li>Bezorgdatum prikken</li></ul></div><div><h3>Wij</h3><ul><li>Links en herinneringen sturen</li><li>Alles inkopen wat gekozen is</li><li>Elke doos apart inpakken</li><li>Bezorgen op het werk of thuis</li><li>Oplossen als er iets niet klopt</li></ul></div></div><p><a class="knop open" href="#werkwijze">Bekijk alle stappen</a></p></div></section>
  <section class="schemer"><i class="rand"></i><div class="binnen"><div class="kopje"><h2>Ook iets voor die ene collega die alles al heeft</h2><p>Je team kiest uit <span data-aantal>honderden</span> producten. Jij hoeft niets uit te zoeken en er blijft niets in de kantine staan.</p></div>
    <div class="panden vier-op-rij" tabindex="0" role="group" aria-label="Wat je team kan kiezen">${WINKELS.map(([n, f, pos, zin], i) => pand(i, h`<b>${n}</b>`, h`<img src="foto/${f}.webp" alt="" loading="lazy" style="object-position:${pos}">`, h`<span class="wat">${zin}</span>`))}</div></div><i class="grond"></i></section>
  <section id="overzicht" class="band"><div class="kopje"><h2>Jij ziet wie klaar is, niet wat iemand kiest</h2><p>Je team komt binnen via een eigen link. Probeer het: kies iets op de telefoon en druk op Klaar.</p></div>
    <div class="duo"><div><p class="wie">Dit zie jij</p><div class="scherm"><div class="schermkop"><b>Kerst ${kerstjaar()}</b><span>Kiezen kan tot en met 4 november</span></div><div class="schermvak"><p class="tel" aria-live="polite"></p><div class="raampjes" role="img"></div>
      <dl><div><dt>Budget per persoon</dt><dd>€ 50</dd></div><div><dt>Bezorgen</dt><dd>17 december, op het werk</dd></div><div><dt>Nog niet klaar</dt><dd data-open></dd></div></dl><button class="knop" type="button" data-her></button></div></div></div>
      <div><p class="wie">Dit ziet je medewerker</p><div class="telefoon"><div class="telkop"><b>Jouw kerstpakket</b><p aria-live="polite"></p><div class="meter"><i></i></div></div><div class="vierk"></div><button class="knop breed" type="button" data-klaar></button></div></div></div></section>
  <section id="prijs" class="nacht"><i class="rand"></i>${sterrenhemel}<div class="binnen"><div class="prijsrij"><form id="prijsform"><div><h2>Elk verlicht raam is een collega</h2><p>Schuif naar jouw aantal en zie wat het hoogstens kost.</p></div>
      <div class="veld"><label for="t-n">Medewerkers <output></output></label><input id="t-n" name="n" type="range" min="10" max="250" value="40"></div>
      <fieldset class="pil"><legend>Budget per persoon</legend>${[25, 50, 75, 100].map((b) => h`<label><input type="radio" name="b" value="${b}" ${b === 50 ? h`checked` : ''}><span>€ ${b}</span></label>`)}</fieldset>
      <fieldset class="pil"><legend>Bezorgen</legend><label><input type="radio" name="waar" value="werk" checked><span>Op het werk</span></label><label><input type="radio" name="waar" value="thuis"><span>Bij iedereen thuis</span></label></fieldset></form>
      <div class="maan" aria-live="polite"><p>Hoogstens</p><b></b><p>exclusief btw</p></div></div><p class="uitlegprijs"></p></div><div class="nachtrij" role="img" aria-label="Een straat waarin elk verlicht raam een collega is"></div><i class="grond"></i></section>
  <section id="vragen" class="band"><div class="vraagrij"><div class="vragen een"><h2>Goed om te weten</h2>${VRAGEN.slice(0, 6).map(([v, a], i) => h`<details ${i ? '' : h`open`}><summary>${v}</summary><p>${a}</p></details>`)}<p><a href="#prijzen">Meer over prijzen en de werkkostenregeling</a></p></div>${brievenbus}</div></section>
  <section id="einde" class="deurscherm ochtend"><i class="rand"></i>${voordeur({ doos: true, klik: 'klop' })}<div class="deurtekst"><h2>Hoeveel mensen wil jij bedanken?</h2><p>Je krijgt binnen twee werkdagen een voorstel met een prijs en een planning. Liever meteen beginnen? <a href="#registreren">Maak een bedrijfsaccount</a>.</p><div id="aanvraagform"></div></div></section>`;
  toneel(); aanvraagForm($('#aanvraagform'));
}

/** Zodra het assortiment er is: aantallen, echte prijzen en de voorbeeldtelefoon. */
export function vulThuis(tarief, producten) {
  $$('[data-aantal]').forEach((e) => { e.textContent = producten.length; });
  $('#vanaf').textContent = euro(2500 + tarief.inpak);
  telefoon(new Map(producten.map((p) => [p.id, p])));
  const f = $('#prijsform'), rij = $('#prijs .nachtrij'); rij.innerHTML = nachtrij(40); const ramen = $$('[data-nr]', rij);
  const reken = (e) => {
    const n = Number(f.n.value), b = Number(f.b.value), thuis = f.waar.value === 'thuis', per = tarief.inpak + (thuis ? tarief.thuis : 0);
    $('output', f).textContent = n; $('.maan b').textContent = euro(n * (b * 100 + per), 0).replace(/\s/g, ' ');
    $('.uitlegprijs').textContent = `${n} keer € ${b} aan producten en ${euro(per)} voor inpakken${thuis ? ' en thuisbezorgen' : ' en bezorgen op één adres'}. Je betaalt alleen wat er gekozen is.`;
    ramen.forEach((r) => r.classList.toggle('aan', r.dataset.nr < n));
    if (e && $('#a-aantal')) { $('#a-aantal').value = n; $('#a-budget').value = b; }
  };
  f.oninput = reken; f.onsubmit = (e) => e.preventDefault(); reken();
}
const orde = Array.from({ length: 40 }, (_, i) => (i * 17 + 5) % 40);
function telefoon(map) {
  const l = [['illy', 'Illy koffie'], ['meetlint', 'Stanley rolmaat'], ['bodum', 'Bodum cafetière'], ['edammer', 'Edammer']].filter(([id]) => map.has(id)).map(([id, naam]) => ({ id, naam, p: map.get(id).munten }));
  const v = $('.vierk'), mee = new Set(['illy']); let klaar = false, her = false, vol = '';
  const teken = () => {
    const som = l.reduce((n, x) => n + (mee.has(x.id) ? x.p : 0), 0), nk = klaar ? 32 : 31, open = meer(40 - nk, 'collega', 'collega’s');
    zet(v, h`${l.map((x) => h`<button type="button" data-id="${x.id}" data-f="t-${x.id}" aria-pressed="${mee.has(x.id)}"><img src="foto/uit-${x.id}.webp" alt=""><b>${x.naam}</b><span>${x.p} punten</span></button>`)}`);
    $('.telkop p').textContent = vol || (klaar ? 'Gelukt. Je pakket komt op 17 december.' : `Nog ${50 - som} van je 50 punten`); $('.telkop .meter i').style.width = `${som * 2}%`; $('[data-klaar]').textContent = klaar ? 'Toch iets veranderen' : 'Klaar';
    $('.schermvak .tel').textContent = `${nk} van de 40 klaar`; const r = $('.raampjes'); r.ariaLabel = `${nk} van de 40 klaar`; r.innerHTML = orde.map((o) => `<i${o < nk ? ' class="aan"' : ''}></i>`).join('');
    $('[data-open]').textContent = open; $('[data-her]').textContent = her ? `Herinnering verstuurd aan ${open}` : `Herinner ${open}`; $('[data-her]').classList.toggle('gedaan', her);
  };
  v.onclick = (e) => { const x = l.find((y) => y.id === e.target.closest('button')?.dataset.id); if (!x) return; vol = ''; const som = l.reduce((n, y) => n + (mee.has(y.id) ? y.p : 0), 0);
    if (mee.delete(x.id)) klaar = false; else if (som + x.p > 50) vol = `${x.naam} past niet meer. Haal eerst iets weg.`; else { mee.add(x.id); klaar = false; } teken(); };
  $('[data-klaar]').onclick = () => { if (mee.size) { klaar = !klaar; vol = ''; } else vol = 'Kies eerst iets.'; teken(); };
  $('[data-her]').onclick = () => { her = true; teken(); }; teken();
}

// De straat loopt van 1 oktober (0) tot kerst. Op dag 77, 17 december, staat alles voor de deur.
function toneel() {
  const el = $('#toneel'), c = $('canvas', el), g = c.getContext('2d'), schuif = $('#tijd'), knop = $('#speel'), q = (s) => $$(`svg [data-${s}]`, el);
  const d = Object.fromEntries(['ster', 'maan', 'raam', 'gloed', 'kap', 'weg', 'kruin', 'pak', 'bus', 'wiek'].map((s) => [s, q(s)]));
  let dag = 77, speelt = false, zichtbaar = false, vorig = 0, raf = 0;
  const vlok = Array.from({ length: 200 }, () => ({ x: Math.random(), y: Math.random(), v: .4 + Math.random(), r: 1.2 + Math.random() * 3.4, f: Math.random() * 6.3 }));
  const LUCHT = [[0, '#6c3566', '#c8536a', '#ffb070'], [.45, '#41326f', '#8a4f86', '#f08b7d'], [.8, '#1b1940', '#453a80', '#a86fa5'], [1, '#12122f', '#2c2766', '#6a58a5']];
  const meng = (a, b, k) => `rgb(${[1, 3, 5].map((i) => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * k); }).join()})`;
  const toon = () => {
    const t = dag / 84, op = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), n = Math.round(dag); let i = 0; while (i < 2 && t > LUCHT[i + 1][0]) i++;
    const A = LUCHT[i], B = LUCHT[i + 1], k = Math.min(1, (t - A[0]) / (B[0] - A[0])); el.style.background = `linear-gradient(${meng(A[1], B[1], k)},${meng(A[2], B[2], k)} 48%,${meng(A[3], B[3], k)} 82%)`;
    const doorzicht = (l, w) => l.forEach((e) => e.setAttribute('opacity', w)), zak = (l, w) => l.forEach((e) => e.setAttribute('transform', w));
    doorzicht(d.ster, op(.4, .85)); doorzicht(d.gloed, .26 * op(.3, .5)); doorzicht(d.kap, op(.52, .8)); doorzicht(d.weg, op(.5, .82)); d.raam.forEach((e) => e.setAttribute('opacity', op(e.dataset.raam - .06, +e.dataset.raam + .02)));
    zak(d.maan, `translate(0 ${230 - 230 * op(.3, .85)})`); zak(d.bus, `translate(${-620 + 1260 * op(.72, .915)} 704)`); zak(d.wiek, `rotate(${t * 900} 0 14)`);
    d.kruin.forEach((e, j) => { e.style.transform = `scale(${1 - op(.12 + j * .05, .5 + j * .05)})`; }); d.pak.forEach((e) => { e.style.transform = `scale(${t > e.dataset.pak ? 1 : 0})`; });
    const datum = new Date(kerstjaar(), 9, 1 + n).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' }); schuif.value = n; schuif.setAttribute('aria-valuetext', datum); $('#dag').textContent = datum;
    $('#dagtekst').textContent = n < 10 ? 'Je plakt je namenlijst en kiest een budget.' : n < 35 ? 'Je team kiest. Elk raam dat aangaat is iemand die klaar is.' : n < 49 ? 'De keuze is gesloten. Wij kopen precies dat in.' : n < 70 ? 'Wij pakken in, met op elke doos een naam.' : n < 77 ? 'De bus rijdt.' : 'Alles staat voor de deur.';
    knop.textContent = speelt ? 'Pauze' : 'Speel af';
  };
  const weer = (dt, nu) => {
    const w = c.clientWidth, z = c.clientHeight, t = dag / 84; if (c.width !== w || c.height !== z) { c.width = w; c.height = z; } g.clearRect(0, 0, w, z);
    const sn = Math.max(0, Math.min(1, (t - .48) / .2)), bl = Math.max(0, Math.min(1, (.5 - t) / .15));
    vlok.forEach((p, i) => { p.y += dt * p.v * .1; p.x += dt * (Math.sin(nu * .7 + p.f) * .012 + .008); if (p.y > 1.02) { p.y = -.03; p.x = Math.random(); } if (p.x > 1.02) p.x = -.02;
      if (sn && i < 110) { g.globalAlpha = sn * .9; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x * w, p.y * z, p.r, 0, 7); g.fill(); }
      if (bl && i % 4 === 0) { g.globalAlpha = bl; g.fillStyle = ['#ef8a35', '#d9572f', '#f3a545'][i % 3]; g.save(); g.translate(p.x * w, p.y * z); g.rotate(nu * p.v + p.f); g.scale(1, Math.cos(nu * 2 * p.v + p.f)); g.beginPath(); g.ellipse(0, 0, 9, 4.5, 0, 0, 7); g.fill(); g.restore(); } });
  };
  const lus = (nu) => { raf = 0; if (!zichtbaar || rustig.matches) return; const dt = Math.min(50, nu - (vorig || nu)) / 1000; vorig = nu; if (speelt) { dag = Math.min(77, dag + dt * 9.5); if (dag >= 77) speelt = false; toon(); } weer(dt, nu / 1000); raf = requestAnimationFrame(lus); };
  const start = () => { vorig = 0; if (!raf) raf = requestAnimationFrame(lus); };
  toon();
  let wacht = rustig.matches ? 0 : setTimeout(() => { if (zichtbaar) { dag = 0; speelt = true; } }, 900);
  schuif.oninput = () => { clearTimeout(wacht); speelt = false; dag = Number(schuif.value); toon(); };
  knop.onclick = () => { clearTimeout(wacht); if (rustig.matches) dag = 77; else { speelt = !speelt; if (speelt && dag >= 77) dag = 0; } toon(); start(); };
  // Buiten beeld of op een andere pagina staat alles stil.
  new IntersectionObserver(([e]) => { zichtbaar = e.isIntersecting; if (zichtbaar) start(); }).observe(el);
}
