import { $ } from './hulp.js';
const D = () => $('#dialoog');
export function toonDialoog(html) { $('#dialooginhoud').innerHTML = html; if (!D().open) D().showModal(); D().scrollTop = 0; }
export const sluitDialoog = () => D().close();
// Vraagt om een bevestiging in de pagina zelf.
export const vraag = (titel, tekst, ja) => new Promise((k) => {
  toonDialoog(''); const i = $('#dialooginhoud');
  i.innerHTML = '<h2 id="dialoogtitel"></h2><p></p><div class="rij"><button class="knop" value="ja"></button><button class="knop tweede" value="nee">Annuleren</button></div>';
  $('h2', i).textContent = titel; $('p', i).textContent = tekst; $('.knop', i).textContent = ja;
  let uit = false; i.onclick = (e) => { const b = e.target.closest('button'); if (b) { uit = b.value === 'ja'; sluitDialoog(); } };
  D().addEventListener('close', () => { i.onclick = null; k(uit); }, { once: true });
});
