import { h, $, api, zet, meld, euro, datum, meer, vak, VAKJE, kopieer, verklein, formulier, DEMO } from './hulp.js';
import { vlag, voortgang, bedrag } from './bedrijf.js';
import { foto, ETEN } from './winkel.js';
import { vraag, vraagTekst } from './dialoog.js';
import { maakZoeker, rangschik } from './zoek.js';
import { toonFacturen } from './papier.js';

const tabs = (nu) => h`<nav class="tabs scroll" aria-label="Magazijn">${[['magazijn', 'Acties'], ['inkoop', 'Inkopen'], ['facturen', 'Facturen'], ['producten', 'Producten'], ['aanvragen', 'Berichten'], ['mail', 'Mail'], ['instellingen', 'Instellingen']].map(([k, t]) => h`<a href="#${k}" ${k === nu ? h`aria-current="page"` : ''}>${t}</a>`)}</nav>`;
// Producten of gegevens gewijzigd: de winkel haalt ze opnieuw op zodra iemand hem opent.
const verouderd = () => dispatchEvent(new Event('assortiment'));

export async function toonMagazijn(el) {
  const { acties, mails, start } = await api('overzicht'), open = start.filter(([, klaar]) => !klaar), vind = (id) => acties.find((a) => a.id === Number(id));
  const nu = { ingediend: 'Offertes', open: 'Loopt', gesloten: 'Inkopen', ingekocht: 'Inpakken', afgerond: 'Klaar' };
  const voorschot = (a) => a.facturen.find((x) => x.voorschot && !x.betaald && !x.gecrediteerd), wachtgeld = (a) => { const f = voorschot(a); return f && h`<a href="#facturen">Voorschot van ${euro(f.incl)} staat open</a>`; };
  const factuur = (a) => { const f = a.facturen.findLast((x) => x.soort === 'factuur' && !x.voorschot && !x.gecrediteerd); return f ? h`<a href="#factuur-${f.id}">Factuur ${f.nummer}</a>` : a.kosten.ex > 0 && !voorschot(a) && h`<button class="link" data-doe="factuur" data-id="${a.id}">Factuur maken</button>`; };
  const knoppen = { ingediend: (a) => a.offerte ? h`<span class="vlag open">Wacht op akkoord tot ${datum(a.offerte.geldig, true)}</span><a href="#offerte-${a.id}">Offerte</a><button class="link" data-doe="terug" data-id="${a.id}">Terugsturen</button>` : h`<button class="knop" data-doe="offerte" data-id="${a.id}">Offerte sturen</button><button class="link" data-doe="terug" data-id="${a.id}">Terugsturen</button>`,
    open: (a) => h`${wachtgeld(a)}<button class="knop tweede" data-doe="sluit" data-id="${a.id}">Nu sluiten</button><button class="link" data-doe="annuleer" data-id="${a.id}">Annuleren</button>`,
    gesloten: (a) => h`${wachtgeld(a) || h`<a class="knop" href="#inkoop">Naar inkoop</a>`}${factuur(a)}`, ingekocht: (a) => h`<a class="knop" href="#pakken-${a.id}">Paklijst</a>${factuur(a)}`, afgerond: (a) => h`<a href="#pakken-${a.id}">Paklijst</a>${factuur(a)}` };
  zet(el, h`<section class="blad">${tabs('magazijn')}<h1>Acties</h1>
    ${open.length > 0 && h`<details class="paneel" ${open.length > 2 && !DEMO ? h`open` : ''}><summary>Nog ${meer(open.length, 'stap', 'stappen')} voordat je echt kunt verkopen</summary><ul class="checklijst">${start.map(([t, klaar, naar]) => h`<li class="${klaar ? 'klaar' : ''}">${klaar ? h`${t}<span class="sr">, klaar</span>` : h`<a href="#${naar}">${t}</a>`}</li>`)}</ul></details>`}
    ${mails.mislukt > 0 && h`<p class="uitleg">${meer(mails.mislukt, 'mail is', 'mails zijn')} niet aangekomen. <a href="#mail">Bekijk de mail</a></p>`}
    ${acties.length ? Object.keys(nu).filter((s) => acties.some((a) => a.status === s)).map((s) => h`<h2>${nu[s]}</h2><ul class="acties">${acties.filter((a) => a.status === s).map((a) => { const m = a.kosten.laag + a.kosten.hoog + a.kosten.kaarten - a.inkoop; return h`<li><div><span><b>${a.bedrijf}</b><small>${a.naam}, ${bedrag(a.budget)}, sluit ${datum(a.deadline, true)}, bezorgen ${datum(a.bezorgd, true)}</small><small>${a.contact}, KVK ${a.kvk}</small></span>
      <span class="mid">${s === 'ingekocht' ? h`${voortgang(a.ingepakt, a.kosten.aantal)}<small>${a.ingepakt} van ${a.kosten.aantal} ingepakt</small>` : s === 'ingediend' ? h`<small>${meer(a.kosten.aantal, 'medewerker', 'medewerkers')}</small>` : h`${voortgang(a.kosten.klaar, a.kosten.aantal)}<small>${a.kosten.klaar} van ${a.kosten.aantal} gekozen</small>`}</span>
      <span>${s === 'ingediend' ? h`<b>${euro(a.kosten.maximaal)}</b><small>hoogste bedrag</small>` : h`<b>${euro(a.kosten.ex)}</b><small>${euro(m)} marge op producten</small>`}</span>
      <span class="rij">${knoppen[s](a)}</span></div></li>`; })}</ul>`)
      : h`<div class="leeg"><h2>Nog geen acties</h2><p>Zodra een bedrijf een offerte aanvraagt, staat hij hier.</p></div>`}</section>`);
  const na = async (n, v, t) => { await api(n, v); meld(t); await toonMagazijn(el); };
  return { doe: {
    offerte: (id) => na('offerte.sturen', { id }, 'Offerte verstuurd. De werkgever kan nu akkoord geven.'),
    async terug(id) { const reden = await vraagTekst('Actie terugsturen?', `${vind(id).contact} krijgt je uitleg per mail en kan de actie aanpassen.`, 'Wat moet er anders?', 'Terugsturen'); if (reden) await na('actie.terugsturen', { id, reden }, 'Teruggestuurd met je uitleg.'); },
    async annuleer(id) { const a = vind(id), reden = await vraagTekst(`${a.naam} annuleren?`, `Alle keuzes gaan verloren. ${meer(a.kosten.aantal, 'medewerker krijgt', 'medewerkers krijgen')} bericht. De actie wordt weer een concept.`, 'Bericht aan de werkgever', 'Actie annuleren'); if (reden) await na('actie.annuleren', { id, reden }, 'Actie geannuleerd.'); },
    async sluit(id) { if (await vraag(`Actie van ${vind(id).bedrijf} sluiten?`, 'Niemand kan daarna nog kiezen. Dit kun je niet terugdraaien.', 'Sluiten')) await na('actie.sluiten', { id }, voorschot(vind(id)) ? 'Gesloten. Inkopen kan zodra het voorschot binnen is.' : 'Gesloten. De producten staan op de inkooplijst.'); },
    async factuur(id) { const a = vind(id); if (await vraag(`Factuur maken voor ${a.bedrijf}?`, `Het wordt ${euro(a.kosten.incl)} inclusief btw. Een betaald voorschot gaat daar vanzelf van af. De werkgever krijgt meteen bericht. Aanpassen kan daarna alleen met een creditnota.`, 'Factuur maken')) { const f = await api('factuur.maken', { id }); location.hash = `#factuur-${f.id}`; } },
  } };
}

export const toonBeheerFacturen = (el) => toonFacturen(el, 'beheer', tabs('facturen'), {
  async betaald(id) { await api('factuur.betaald', { id }); await toonBeheerFacturen(el); },
  async credit(id, k) { const reden = await vraagTekst(`Creditnota voor ${k.dataset.nummer}?`, 'Het hele bedrag vervalt. Een eindfactuur kun je daarna opnieuw maken, een voorschotnota niet.', 'Reden', 'Creditnota maken'); if (reden) { await api('factuur.crediteren', { id, reden }); meld('Creditnota gemaakt.'); await toonBeheerFacturen(el); } },
});

export async function toonMail(el) {
  const { aan, lijst } = await api('mails'), stand = (m) => m.verstuurd ? h`<span class="vlag afgerond">Verstuurd ${datum(m.verstuurd, true)}</span>` : m.pogingen >= 5 ? h`<span class="vlag laat">Mislukt</span><button class="mini" data-doe="opnieuwmail" data-id="${m.id}">Probeer opnieuw</button>` : h`<span class="vlag open">Wacht</span>`;
  zet(el, h`<section class="blad">${tabs('mail')}<h1>Mail</h1>${DEMO ? h`<p class="uitleg">De demo verstuurt niets. Klik bovenaan op Mail om elk bericht te lezen.</p>` : !aan && h`<p class="uitleg">Mail staat nog uit. Berichten blijven wachten tot RESEND_API_KEY en MAIL_VAN op de server zijn ingevuld.</p>`}
    ${lijst.length ? h`<div class="tabel"><table><thead><tr><th>Aan</th><th>Onderwerp</th><th>Gemaakt</th><th>Status</th></tr></thead><tbody>${lijst.map((m) => h`<tr><td>${m.aan}</td><td>${m.onderwerp}</td><td>${datum(m.aangemaakt, true)}</td><td><span class="knopjes">${stand(m)}</span></td></tr>`)}</tbody></table></div><p class="klein">De tekst staat hier niet, omdat er persoonlijke links in kunnen staan. Na 60 dagen verdwijnt een bericht uit deze lijst.</p>` : h`<div class="leeg"><h2>Nog geen mail</h2><p>Uitnodigingen, offertes en facturen verschijnen hier vanzelf.</p></div>`}</section>`);
  return { doe: { async opnieuwmail(id) { await api('mail.opnieuw', { id }); await toonMail(el); } } };
}

export async function toonInstellingen(el) {
  const g = await api('instellingen'), v = (n, t, x = {}) => h`<div class="veld"><label for="i-${n}">${t}</label><input id="i-${n}" name="${n}" value="${g[n]}" type="${x.type ?? 'text'}" ${x.type === 'number' ? h`min="${x.van ?? 7}" max="${x.tot ?? 60}" data-uitleg="Kies ${x.van ?? 7} tot en met ${x.tot ?? 60}."` : ''} ${x.leeg ? '' : h`required`}>${x.uitleg && h`<small>${x.uitleg}</small>`}</div>`;
  const vink = (n, t, u) => h`<label class="keus"><input type="checkbox" name="${n}" ${g[n] === '1' ? h`checked` : ''}><span><b>${t}</b>${u}</span></label>`, deel = (t, u, x) => h`<div class="deel"><div><h2>${t}</h2><p class="klein">${u}</p></div><div class="velden">${x}</div></div>`;
  zet(el, h`<section class="blad midden">${tabs('instellingen')}<h1>Instellingen</h1><form id="iform">
    ${deel('Je bedrijf', 'Dit staat in de voettekst, op Contact en op elke offerte en factuur. De wet vraagt deze gegevens op je site.', h`${v('naam', 'Bedrijfsnaam zoals bij de KVK')}${v('adres', 'Straat en huisnummer')}<div class="twee">${v('postcode', 'Postcode')}${v('plaats', 'Plaats')}</div><div class="twee">${v('kvk', 'KVK-nummer')}${v('btw_id', 'Btw-id', { uitleg: 'Bijvoorbeeld NL123456789B01' })}</div><div class="twee">${v('email', 'E-mailadres voor klanten', { type: 'email' })}${v('telefoon', 'Telefoonnummer', { type: 'tel' })}</div>`)}
    ${deel('Betalen', 'Het voorschot vraagt de site zelf na elk akkoord. Pas als het betaald is, komt de actie op de inkooplijst. Een nieuw percentage geldt voor nieuwe offertes.', h`<div class="twee">${v('termijn', 'Betaaltermijn in dagen', { type: 'number' })}${v('voorschot', 'Vooraf te betalen, in procent', { type: 'number', van: 0, tot: 100, uitleg: 'Van het hoogste bedrag. 0 is alles achteraf.' })}</div>${v('iban', 'Rekeningnummer (IBAN)')}`)}
    ${deel('Meldingen', 'Voor aanvragen, offertes die akkoord zijn en problemen met een pakket.', v('meldmail', 'Stuur meldingen naar (mag leeg)', { type: 'email', leeg: true }))}
    ${deel('Privacy', 'Deze bedrijven krijgen gegevens van medewerkers. Je moet ze noemen in de privacyverklaring.', h`${v('hosting', 'Hostingbedrijf en land (mag leeg)', { leeg: true })}${v('vervoerder', 'Vervoerder (mag leeg)', { leeg: true })}`)}
    ${deel('Veilig verkopen', 'Zet dit aan voordat de eerste echte klant bestelt.', h`${vink('gecontroleerd', 'Toon alleen gecontroleerde producten', 'De rest verdwijnt uit de winkel tot prijs en etiket kloppen.')}${vink('jurist', 'Een jurist heeft de juridische teksten nagekeken', 'Dan verdwijnt de melding dat het een concept is.')}`)}
    <div class="deel onderaan"><div></div><div><button class="knop" type="submit">Instellingen bewaren</button></div></div></form></section>`);
  formulier($('#iform'), async (x) => { await api('instellingen.bewaren', { ...x, termijn: Number(x.termijn) }); verouderd(); meld('Instellingen bewaard.'); });
}

const SOORT = { wens: 'Eigen wensen', kaart: 'Cadeaukaarten' };
// Een link in een wens komt van een medewerker: alleen webadressen worden klikbaar.
const metLink = (t) => t.split(/(https?:\/\/[^\s,]+)/).map((d) => /^https?:\/\//.test(d) ? h`<a href="${d}" target="_blank" rel="noopener noreferrer nofollow">${d.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48)}</a>` : d);
export async function toonInkoop(el) {
  const { regels, acties, wacht } = await api('inkoop'), per = new Map(); regels.forEach((r) => per.set(r.leverancier, [...(per.get(r.leverancier) ?? []), r]));
  const volg = (r) => r.antwoorden.map((x) => `\t${x.naam}: ${r.soort === 'kaart' ? `€ ${x.aantal * x.munten}` : `${x.opmerking}${x.aantal > 1 && r.soort !== 'wens' ? ` (${x.aantal}×)` : ''}`}`).join('\n');
  const lijst = [...per].map(([l, rs]) => `${l}\n${rs.filter((r) => r.bestel).map((r) => `${r.soort ? '' : `${r.bestel}\t`}${r.merk} ${r.naam}${r.bronnen.map((b) => `\n\t${b.aantal}× ${b.url}`).join('')}${r.antwoorden.length ? `\n${volg(r)}` : ''}`).join('\n')}`).join('\n\n');
  const bron = (r) => r.bronnen.map((b) => h`<small>${b.aantal > 1 && `${b.aantal}× `}<a href="${b.url}" target="_blank" rel="noopener noreferrer">${b.naam}</a>${b.prijs && `, ${euro(b.prijs)}`}</small>`);
  const eigen = (r) => h`<h2>${SOORT[r.soort]}</h2><ul class="acties wensen">${r.antwoorden.map((x) => h`<li><div><span><b>${x.naam}</b><small>${vak(x.aantal * x.munten)}, tot € ${x.aantal * x.munten}</small></span><span>${r.soort === 'kaart' ? `VVV Cadeaukaart van € ${x.aantal * x.munten}` : metLink(x.opmerking)}</span>${r.soort === 'wens' && h`<button class="knop tweede" data-doe="opkaart" data-id="${x.medewerker}" data-naam="${x.naam}">Maak er een cadeaukaart van</button>`}</div></li>`)}</ul>`;
  zet(el, h`<section class="blad">${tabs('inkoop')}<div class="kop"><div><h1>Inkopen</h1><p>${acties.length ? h`Alles wat nodig is voor ${acties.map((a) => a.bedrijf).join(', ')}, met de winkel en de prijs erbij. Kijk voor je bestelt of de prijs nog klopt.` : 'Hier komt de bestellijst zodra een actie gesloten is.'}</p></div>
    ${regels.length > 0 && h`<div class="rij"><button class="knop tweede" data-doe="kopie">Lijst kopiëren</button><button class="knop" data-doe="binnen">Alles is binnen</button></div>`}</div>${wacht.length > 0 && h`<p class="uitleg">Nog niet inkopen: het voorschot van ${wacht.map((a) => `${a.bedrijf} (${a.naam})`).join(', ')} is nog niet betaald. <a href="#facturen">Naar facturen</a></p>`}
    ${[...per].map(([l, rs]) => rs.every((r) => r.soort) ? rs.map(eigen) : h`<h2>${l}</h2><div class="tabel"><table class="cijfers"><thead><tr><th>Product</th><th>Nodig</th><th>Op de plank</th><th>Bestellen</th><th>Bedrag, ex btw</th></tr></thead><tbody>${rs.map((r) => h`<tr><td>${r.merk} ${r.naam}${bron(r)}${r.antwoorden.length > 0 && h`<small>${r.antwoorden.map((x) => `${x.naam}: ${x.opmerking}`).join(', ')}</small>`}</td><td>${r.nodig}</td><td>${r.plank}</td><td><b>${r.bestel}</b></td><td>${euro(r.bedrag)}</td></tr>`)}<tr class="som"><td colspan="4">Totaal ${l}</td><td>${euro(rs.reduce((n, r) => n + r.bedrag, 0))}</td></tr></tbody></table></div>`)}
    ${acties.length > 0 && !regels.length && h`<p>Niemand koos producten. <button class="link" data-doe="binnen">Rond de acties af</button></p>`}</section>`);
  return { doe: {
    kopie: () => kopieer(lijst, 'Lijst gekopieerd.'),
    async opkaart(id, k) { if (await vraag('Cadeaukaart in plaats van de wens?', `${k.dataset.naam} krijgt een cadeaukaart met dezelfde waarde, en bericht daarover als het e-mailadres bekend is.`, 'Maak er een cadeaukaart van')) { await api('wens.kaart', { medewerker: Number(id) }); await toonInkoop(el); meld('De wens is nu een cadeaukaart.'); } },
    async binnen() { if (await vraag('Is alles binnen?', 'De voorraad wordt bijgewerkt en de paklijsten komen vrij.', 'Ja, alles is binnen')) { await api('inkoop.ontvangen', { acties: acties.map((a) => a.id) }); location.hash = '#magazijn'; } },
  } };
}

export async function toonPakken(el, id) {
  let a = await api('paklijst', { id });
  const teken = () => zet(el, h`<section class="blad"><a class="terug" href="#magazijn">Alle acties</a><h1>Inpakken voor ${a.bedrijf}</h1><p>${a.dozen.filter((d) => d.pak !== 'wacht').length} van ${meer(a.dozen.length, 'pakket', 'pakketten')} ingepakt. Uiterlijk bezorgen op ${datum(a.bezorgd)}.</p><div class="rij">${a.dozen.some((d) => d.pak === 'ingepakt') && h`<button class="knop" data-doe="alles">Alle ingepakte pakketten verzonden</button>`}${a.dozen.some((d) => d.adres) && h`<button class="knop tweede" data-doe="adressen">Kopieer de thuisadressen</button>`}</div>
    <ul class="paklijst">${a.dozen.map((d) => h`<li class="${d.pak}"><div class="kop"><div><h2>${d.naam} <span class="vlag">Doos ${d.doos}</span></h2><p>${d.levering === 'thuis' && d.adres ? h`Naar huis: ${d.adres.straat}, ${d.adres.postcode} ${d.adres.plaats}` : `Naar het werk: ${d.vestiging || a.adres.split('\n')[0]}`}</p></div>${d.pak === 'wacht' ? h`<button class="knop" data-doe="pak" data-pak="ingepakt" data-id="${d.id}">Ingepakt</button>` : d.pak === 'ingepakt' ? h`<span class="rij"><button class="knop" data-doe="pak" data-pak="verzonden" data-id="${d.id}">Verzonden</button><button class="link" data-doe="pak" data-pak="wacht" data-id="${d.id}">Terug</button></span>` : h`<span class="vlag afgerond">Verzonden</span>`}</div>
      <ul class="dingen">${d.items.map((i) => h`<li>${foto(i)}<span>${i.id === 'kaart' ? h`<b>Cadeaukaart</b> van € ${i.aantal * VAKJE}` : i.id === 'wens' ? h`<b>Eigen wens</b>` : h`<b>${i.aantal}×</b> ${i.merk} ${i.naam}`}${i.opmerking && h`<small>${i.opmerking}</small>`}</span></li>`)}</ul></li>`)}</ul></section>`);
  teken();
  return { doe: { async pak(m, k) { a = await api('pak.zetten', { medewerker: Number(m), pak: k.dataset.pak }); teken(); },
    async alles() { const n = a.dozen.filter((d) => d.pak === 'ingepakt').length; if (await vraag(`${meer(n, 'pakket', 'pakketten')} verzonden?`, 'Iedereen met een e-mailadres krijgt bericht dat het pakket onderweg is.', 'Ja, verzonden')) { a = await api('pak.verzenden', { id }); teken(); } },
    adressen: () => kopieer(a.dozen.filter((d) => d.adres).map((d) => [d.naam, d.adres.straat, d.adres.postcode, d.adres.plaats, `Doos ${d.doos}`].join('\t')).join('\n'), 'Adressen gekopieerd. Je kunt ze in Excel of bij je vervoerder plakken.') } };
}

const stand = (p) => !p.actief ? 'Niet in de winkel' : p.gecontroleerd ? 'Gecontroleerd' : 'Nog controleren';
let laatste = { q: '', nog: false }; // de zoekopdracht blijft staan als je een product opent en teruggaat
export async function toonProducten(el) {
  const l = await api('producten'), zoeker = maakZoeker(l);
  zet(el, h`<section class="blad">${tabs('producten')}<div class="kop"><div><h1>Producten</h1><p>Elke prijs komt uit de winkel die erbij staat, op de dag die je bij het product ziet. Controleer ze opnieuw met <code>npm run prijzen</code>.</p></div><a class="knop" href="#product-nieuw">Nieuw product</a></div>
    <div class="zoekrij"><label class="zoek"><span class="sr">Zoek een product</span><input id="zoekp" type="search" placeholder="Zoek op product, merk of soort" value="${laatste.q}"></label><label class="vink"><input type="checkbox" id="alleennog" ${laatste.nog ? h`checked` : ''}>Nog controleren</label><p class="klein" id="ptel" role="status"></p></div><ul class="beheerlijst" id="plijst"></ul></section>`);
  const filter = () => {
    laatste = { q: $('#zoekp').value.trim(), nog: $('#alleennog').checked }; const r = (laatste.q ? rangschik(zoeker.zoek(laatste.q).score) : l).filter((p) => !laatste.nog || !p.gecontroleerd);
    $('#plijst').innerHTML = h`${r.map((p) => h`<li><a href="#product-${p.id}">${foto(p)}<span class="wie"><b>${p.merk} ${p.naam}</b><small>${p.leverancier}</small></span><span>${vak(p.munten)}</span><span>${euro(p.inkoop)} inkoop</span><span class="vlag ${p.actief && p.gecontroleerd ? 'afgerond' : ''}">${stand(p)}</span></a></li>`)}`; $('#ptel').textContent = meer(r.length, 'product', 'producten');
  };
  el.oninput = (e) => { if (['zoekp', 'alleennog'].includes(e.target.id)) filter(); };
  filter();
}

export async function toonProduct(el, id) {
  const l = await api('producten'), nieuw = id === 'nieuw', p = nieuw ? { merk: '', naam: '', categorie: l[0].categorie, groep: '', omschrijving: '', munten: '', inkoop: '', btw: 21, ruimte: 2, leverancier: '', eenheid: 1, plank: 0, maximaal: null, van: 18, tot: 99, zoek: '', vraag: '', opties: '', labels: '', inhoud: '', ingredienten: '', allergenen: '', voeding: '', bewaren: '', fabrikant: '', waarschuwing: '', bron: '', winkelprijs: 0, gecheckt: '', actief: 1, gecontroleerd: 0 } : l.find((x) => x.id === String(id));
  if (!p) throw new Error('Dit product bestaat niet.');
  const cats = [...new Set(l.map((x) => x.categorie))]; let beeld = '';
  const v = (n, t, { s, leeg, u, w = p[n] ?? '', lijst } = {}) => h`<div class="veld"><label for="p-${n}">${t}</label><input id="p-${n}" name="${n}" value="${w}" ${s ? h`type="number" min="0" step="${s}" data-uitleg="Vul een getal in vanaf 0."` : ''} ${lijst ? h`list="${lijst}"` : ''} ${leeg ? '' : h`required`}>${u && h`<small>${u}</small>`}</div>`;
  const lang = (n, t, rijen = 2, u = '') => h`<div class="veld"><label for="p-${n}">${t}</label><textarea id="p-${n}" name="${n}" rows="${rijen}">${p[n]}</textarea>${u && h`<small>${u}</small>`}</div>`, leeg = true;
  const deel = (t, u, x, k = '') => h`<div class="deel" id="${k}"><div><h2>${t}</h2><p class="klein">${u}</p></div><div class="velden">${x}</div></div>`;
  zet(el, h`<section class="blad midden"><a class="terug" href="#producten">Alle producten</a><h1>${nieuw ? 'Nieuw product' : `${p.merk} ${p.naam}`}</h1><form id="pform">
    ${deel('Product', 'Zo ziet je klant het.', h`<div class="fotorij"><div id="pbeeld">${nieuw ? h`<span class="foto"></span>` : foto(p)}</div><div class="veld"><label for="pfoto">${nieuw ? 'Foto' : 'Andere foto (mag leeg)'}</label><input id="pfoto" type="file" accept="image/png,image/jpeg,image/webp"><small>We snijden hem vierkant bij. Gebruik alleen foto's die je mag gebruiken.</small></div></div>
      <div class="twee">${v('merk', 'Merk (mag leeg)', { leeg })}${v('naam', 'Naam')}</div><div class="twee"><div class="veld"><label for="p-categorie">Soort</label><select id="p-categorie" name="categorie">${cats.map((c) => h`<option ${c === p.categorie ? h`selected` : ''}>${c}</option>`)}</select></div>${v('groep', 'Groep', { lijst: 'groepen' })}</div><datalist id="groepen"></datalist>${lang('omschrijving', 'Omschrijving')}`)}
    ${deel('Prijs en voorraad', 'Reken minstens 15% boven je inkoop, voor verzendkosten en breuk. Een nieuwe prijs geldt alleen voor pakketten die nog open zijn.', h`<div class="drie">${v('munten', 'Prijs in vakjes', { s: 1, w: p.munten === '' ? '' : p.munten / VAKJE, u: '1 vakje is € 5' })}${v('inkoop', 'Inkoop in euro, ex btw', { s: .01, w: p.inkoop === '' ? '' : (p.inkoop / 100).toFixed(2) })}<div class="veld"><label for="p-btw">Btw</label><select id="p-btw" name="btw">${[[21, '21%'], [9, '9%'], [0, 'Geen, cadeaukaart']].map(([w, t]) => h`<option value="${w}" ${p.btw === w ? h`selected` : ''}>${t}</option>`)}</select></div></div>
      <div class="drie">${v('plank', 'Op voorraad', { s: 1 })}${v('maximaal', 'Oplage (mag leeg)', { s: 1, leeg })}${v('ruimte', 'Ruimte in de doos', { s: 1, u: '1 is een reep, 6 een grote doos' })}</div><div class="twee">${v('leverancier', 'Leverancier')}${v('eenheid', 'Stuks per verpakking', { s: 1 })}</div>
      ${v('bron', 'Waar koop je het? (mag leeg)', { leeg, u: 'De link naar het product in de winkel. Meer links? Zet er een spatie tussen.' })}${p.bronnen?.length > 0 && h`<p class="klein">${p.bronnen.map((b, i) => h`${i ? ', ' : 'Nu: '}<a href="${b.url}" target="_blank" rel="noopener noreferrer">${b.naam}</a>`)}</p>`}
      <div class="twee">${v('winkelprijs', 'Winkelprijs in euro, met btw (mag leeg)', { s: .01, leeg, w: p.winkelprijs ? (p.winkelprijs / 100).toFixed(2) : '' })}<div class="veld"><label for="p-gecheckt">Prijs gecontroleerd op (mag leeg)</label><input id="p-gecheckt" name="gecheckt" type="date" value="${p.gecheckt ?? ''}"></div></div>`)}
    ${deel('Etiket: eten en drinken', 'Neem dit over van de verpakking. De wet vraagt dat je klant het ziet vóór het kiezen.', h`${v('inhoud', 'Inhoud', { leeg, u: 'Bijvoorbeeld 180 g' })}${lang('ingredienten', 'Ingrediënten', 3)}${v('allergenen', 'Allergenen', { leeg })}${lang('voeding', 'Voedingswaarde per 100 g of ml')}${v('bewaren', 'Bewaren', { leeg })}${v('labels', "Dieet, met komma's", { leeg, u: 'Bijvoorbeeld vegan, halal' })}`, 'etiket')}
    ${deel('Fabrikant en veiligheid', 'Verplicht voor elk product. Neem waarschuwingen letterlijk over en bedenk er zelf geen.', h`${lang('fabrikant', 'Fabrikant of importeur', 2, 'Naam, postadres en e-mailadres')}${lang('waarschuwing', 'Waarschuwing', 2, 'Staat er geen waarschuwing op? Schrijf dan: geen waarschuwing op de verpakking.')}`)}
    ${deel('Vinden en kiezen', 'Voor de zoekmachine en de keuzehulp.', h`<div class="twee">${v('van', 'Leeftijd vanaf', { s: 1 })}${v('tot', 'Leeftijd tot en met', { s: 1 })}</div>${v('zoek', 'Extra zoekwoorden', { leeg })}<div class="twee">${v('vraag', 'Vraag bij het kiezen', { leeg, u: 'Bijvoorbeeld: Welke maat?' })}${v('opties', "Keuzes, met komma's", { leeg, w: p.opties.split('|').join(', '), u: 'Bijvoorbeeld S, M, L' })}</div>`)}
    <div class="deel onderaan"><div></div><div><label class="vink"><input type="checkbox" name="actief" ${p.actief ? h`checked` : ''}>In de winkel</label><label class="vink"><input type="checkbox" name="gecontroleerd" ${p.gecontroleerd ? h`checked` : ''}>Prijs en etiket zijn nagekeken</label><button class="knop" type="submit">${nieuw ? 'Product toevoegen' : 'Product bewaren'}</button></div></div></form></section>`);
  const f = $('#pform'), soort = () => { $('#groepen').innerHTML = h`${[...new Set(l.filter((x) => x.categorie === f.categorie.value).map((x) => x.groep))].map((g) => h`<option value="${g}">`)}`; $('#etiket').hidden = !ETEN.includes(f.categorie.value); };
  soort();
  f.addEventListener('change', async (e) => {
    if (e.target.id === 'p-categorie') { soort(); if (nieuw) f.groep.value = ''; }
    if (e.target.id === 'pfoto' && e.target.files[0]) { try { beeld = await verklein(e.target.files[0], 480, 480, true); $('#pbeeld').innerHTML = h`<span class="foto"><img src="${beeld}" alt="Gekozen foto"></span>`; } catch { meld('Dit bestand kunnen we niet lezen. Kies een PNG, JPG of WebP.', 'mis'); } }
  });
  formulier(f, async (x) => {
    const g = ['munten', 'btw', 'plank', 'ruimte', 'eenheid', 'van', 'tot'].reduce((o, k) => ({ ...o, [k]: Number(x[k]) }), { ...x, inkoop: Math.round(Number(x.inkoop) * 100), foto: beeld }); g.munten *= VAKJE; g.winkelprijs = Math.round(Number(x.winkelprijs || 0) * 100);
    await api(nieuw ? 'product.maken' : 'product.wijzigen', nieuw ? g : { ...g, id: p.id }); verouderd(); meld(nieuw ? 'Product toegevoegd.' : 'Product bewaard.'); location.hash = '#producten';
  });
}

export async function toonAanvragen(el) {
  const { aanvragen: l, wensen, problemen } = await api('overzicht');
  zet(el, h`<section class="blad">${tabs('aanvragen')}<h1>Berichten</h1>${problemen.length > 0 && h`<h2>Problemen met een pakket</h2><ul class="acties">${problemen.map((a) => h`<li class="${a.afgehandeld ? 'weg' : ''}"><div><span><b>${a.naam}</b><small>${a.bedrijf}${a.email && `, ${a.email}`}</small></span><span>${a.tekst}</span><span><small>${datum(a.aangemaakt, true)}</small></span><button class="knop tweede" data-doe="los" data-id="${a.id}">${a.afgehandeld ? 'Heropenen' : 'Opgelost'}</button></div></li>`)}</ul>`}${wensen.length > 0 && h`<h2>Gemist in het assortiment</h2><p class="chips">${wensen.map((w) => h`<span class="vlag">${w.tekst} (${w.aantal}×)</span>`)}</p>`}<h2>Aanvragen</h2>${l.length ? h`<ul class="acties">${l.map((a) => h`<li class="${a.afgehandeld ? 'weg' : ''}"><div><span><b>${a.bedrijf}</b><small>${a.naam}, ${a.email}</small></span><span><b>${a.aantal} pakketten van € ${a.budget}</b><small>${a.bericht || 'Geen bericht'}</small></span><span><small>${datum(a.aangemaakt, true)}</small></span><button class="knop tweede" data-doe="af" data-id="${a.id}">${a.afgehandeld ? 'Heropenen' : 'Afgehandeld'}</button></div></li>`)}</ul>` : h`<div class="leeg"><h2>Nog geen aanvragen</h2><p>Bedrijven die het formulier op de homepage invullen, komen hier binnen.</p></div>`}</section>`);
  return { doe: { async los(id) { await api('probleem.afhandelen', { id }); await toonAanvragen(el); }, async af(id) { await api('aanvraag.afhandelen', { id }); await toonAanvragen(el); } } };
}
