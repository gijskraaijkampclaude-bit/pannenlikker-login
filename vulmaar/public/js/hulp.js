class Veilig { constructor(s) { this.s = s; } toString() { return this.s; } }
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const maak = (v) => v instanceof Veilig ? v.s : Array.isArray(v) ? v.map(maak).join('') : v === null || v === undefined || v === false ? '' : String(v).replace(/[&<>"']/g, (c) => ESC[c]);
// Alles wat in een h`...` wordt ingevuld, wordt als tekst behandeld tenzij het zelf uit h of rauw komt.
// Een true of false als attribuutwaarde (aria-pressed) blijft staan; los in de tekst valt false weg.
export const h = (s, ...w) => new Veilig(s.reduce((a, d, i) => a + maak(typeof w[i - 1] === 'boolean' && s[i - 1].endsWith('="') ? String(w[i - 1]) : w[i - 1]) + d));
export const rauw = (s) => new Veilig(s);

export const $ = (q, el = document) => el.querySelector(q);
export const $$ = (q, el = document) => [...el.querySelectorAll(q)];
export const DEMO = globalThis.VULMAAR_DEMO;

export async function api(naam, invoer) {
  if (DEMO) return DEMO.roep(naam, invoer);
  let r;
  try { r = await fetch('/api/' + naam, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(invoer ?? {}) }); }
  catch { throw new Error('Geen verbinding. Controleer je internet en probeer het opnieuw.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.fout ?? 'Er ging bij ons iets mis. Probeer het zo nog eens.'), { status: r.status });
  return d;
}

// Vervangt de inhoud en houdt de toetsenbordfocus op dezelfde knop.
export function zet(el, html) {
  const a = document.activeElement, f = el.contains(a) && (a.id ? '#' + CSS.escape(a.id) : a.dataset.f && `[data-f="${CSS.escape(a.dataset.f)}"]`);
  el.innerHTML = html;
  if (f) $(f, el)?.focus({ preventScroll: true });
}
let klok;
export function meld(t, soort = '') {
  const m = $('#melding'); m.textContent = t; m.className = 'toon ' + soort;
  clearTimeout(klok); klok = setTimeout(() => { m.className = ''; }, 5000);
}
export const euro = (ct, cijfers = 2) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', minimumFractionDigits: cijfers, maximumFractionDigits: cijfers }).format(ct / 100);
export const datum = (d, kort) => new Intl.DateTimeFormat('nl-NL', kort ? { day: 'numeric', month: 'short', timeZone: 'UTC' } : { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(d.slice(0, 10) + 'T12:00:00Z'));
export const voluit = (d) => new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d.slice(0, 10) + 'T12:00:00Z'));
export const meer = (n, een, veel) => `${n} ${n === 1 ? een : veel}`;
export const velden = (f) => { const d = Object.fromEntries(new FormData(f)); $$('input[type=checkbox]', f).forEach((c) => { if ('lijst' in c.dataset) { d[c.name] = $$(`[name="${c.name}"]:checked`, f).map((x) => x.value); } else d[c.name] = c.checked; }); return d; };

// Eén plek voor alle formulieren: laat fouten bij het formulier zien en voorkomt dubbel versturen.
export function formulier(f, doe) {
  f.noValidate = true;
  const toon = (v) => { const p = v.closest('.veld'); if (!p) return; $('.fout', p)?.remove(); v.removeAttribute('aria-invalid');
    if (!v.validity.valid) { v.setAttribute('aria-invalid', 'true'); p.insertAdjacentHTML('beforeend', h`<small class="fout">${v.validity.valueMissing && v.type !== 'checkbox' ? 'Dit veld is nog leeg.' : v.dataset.uitleg ?? v.validationMessage}</small>`); } };
  const alle = () => $$('input,select,textarea', f).filter((v) => v.willValidate);
  f.addEventListener('focusout', (e) => { if (e.target.willValidate && e.target.value) toon(e.target); });
  f.addEventListener('input', (e) => { const p = e.target.closest('.veld'); $('.fout', p ?? f)?.remove(); e.target.removeAttribute('aria-invalid'); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); alle().forEach(toon);
    const mis = alle().find((v) => !v.validity.valid); if (mis) return mis.focus();
    const k = $('[type=submit]', f); if (k.ariaBusy === 'true') return;
    k.ariaBusy = 'true'; $('.formfout', f)?.remove();
    try { await doe(velden(f)); } catch (x) { k.insertAdjacentHTML('beforebegin', h`<p class="formfout" role="alert">${x.message}</p>`); }
    k.ariaBusy = 'false';
  });
}

// Budget in de eenheid die de werkgever koos.
const EEN = { punten: 'punt', munten: 'munt', credits: 'credit' };
export const prijs = (n, eenheid = 'punten') => eenheid === 'euro' ? `€ ${n}` : `${n} ${n === 1 ? EEN[eenheid] : eenheid}`;
// De vier momenten van een actie op één lijn.
export const tijdlijn = (d, klas = '') => { const nu = new Intl.DateTimeFormat('sv-SE').format(new Date());
  return h`<ol class="tijdlijn ${klas}">${[['Kiezen vanaf', d.start], ['Kiezen tot en met', d.deadline], ['Uiterlijk bezorgd', d.bezorgd]].map(([t, x]) => h`<li class="${x && x <= nu ? 'geweest' : ''}"><span>${t}</span><b>${x ? datum(x, true) : 'Kies een datum'}</b></li>`)}</ol>`; };
// Mag de pagina niet bij het klembord, dan staat de tekst klaar om zelf te kopiëren.
export async function kopieer(t, klaar) {
  try { await navigator.clipboard.writeText(t); meld(klaar); }
  catch { (await import('./dialoog.js')).toonDialoog(h`<h2 id="dialoogtitel">Kopieer deze tekst</h2><div class="veld"><label for="kopie">Selecteer alles en kopieer</label><textarea id="kopie" rows="8" readonly>${t}</textarea></div>`); $('#kopie').select(); }
}
/** Maakt een gekozen foto of logo klein genoeg om te bewaren. vierkant snijdt de randen af. */
export async function verklein(bestand, breed, hoog, vierkant) {
  const b = await createImageBitmap(bestand), c = document.createElement('canvas'), x = c.getContext('2d');
  if (vierkant) { const s = Math.min(b.width, b.height); c.width = breed; c.height = hoog; x.drawImage(b, (b.width - s) / 2, (b.height - s) / 2, s, s, 0, 0, breed, hoog); return c.toDataURL('image/jpeg', .82); }
  const s = Math.min(1, breed / b.width, hoog / b.height); c.width = Math.max(1, Math.round(b.width * s)); c.height = Math.max(1, Math.round(b.height * s)); x.drawImage(b, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}
