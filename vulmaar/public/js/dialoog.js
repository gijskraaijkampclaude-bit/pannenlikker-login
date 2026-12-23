import { $, h, formulier } from './hulp.js';
const D = () => $('#dialoog');
export function toonDialoog(html) { $('#dialooginhoud').innerHTML = html; if (!D().open) D().showModal(); D().scrollTop = 0; }
export const sluitDialoog = () => D().close();
// Vraagt om een korte toelichting. Geeft de tekst terug, of niets als iemand sluit.
export const vraagTekst = (titel, tekst, label, knop) => new Promise((k) => {
  toonDialoog(h`<form id="tekstform"><h2 id="dialoogtitel">${titel}</h2><p>${tekst}</p><div class="veld"><label for="uitlegtekst">${label}</label><textarea id="uitlegtekst" name="tekst" rows="3" maxlength="600" required></textarea></div><div class="rij"><button class="knop" type="submit">${knop}</button></div></form>`);
  let uit = ''; formulier($('#tekstform'), async (v) => { uit = v.tekst; sluitDialoog(); });
  D().addEventListener('close', () => k(uit), { once: true });
});
// Vraagt om een bevestiging in de pagina zelf.
export const vraag = (titel, tekst, ja) => new Promise((k) => {
  toonDialoog(''); const i = $('#dialooginhoud');
  i.innerHTML = '<h2 id="dialoogtitel"></h2><p></p><div class="rij"><button class="knop" value="ja"></button><button class="knop tweede" value="nee">Annuleren</button></div>';
  $('h2', i).textContent = titel; $('p', i).textContent = tekst; $('.knop', i).textContent = ja;
  let uit = false; i.onclick = (e) => { const b = e.target.closest('button'); if (b) { uit = b.value === 'ja'; sluitDialoog(); } };
  D().addEventListener('close', () => { i.onclick = null; k(uit); }, { once: true });
});
