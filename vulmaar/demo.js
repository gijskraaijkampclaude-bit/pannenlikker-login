// Draait de echte servercode in de browser, op een SQLite-database die in deze browser bewaard blijft.
import { maakDienst } from './kern/dienst.js';
import { vulVoorbeeld, VOORBEELD } from './kern/voorbeeld.js';

const VERSIE = 5; // ophogen als oude demogegevens niet meer passen: dan begint de demo opnieuw

// Node's scrypt bestaat hier niet, en webcrypto werkt niet synchroon. Voor een demo op je eigen apparaat is dit genoeg.
function sha256(tekst) {
  const b = [...new TextEncoder().encode(tekst)], lengte = b.length * 8, r = (x, n) => x >>> n | x << 32 - n, H = [], K = [];
  for (let p = 2; K.length < 64; p++) { let priem = true; for (let i = 2; i * i <= p; i++) if (p % i === 0) priem = false; if (priem) { if (H.length < 8) H.push((p ** .5 % 1) * 2 ** 32 | 0); K.push((p ** (1 / 3) % 1) * 2 ** 32 | 0); } }
  b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(Math.floor(lengte / 2 ** (8 * i)) & 255);
  for (let o = 0; o < b.length; o += 64) {
    const w = Array.from({ length: 16 }, (_, i) => b[o + i * 4] << 24 | b[o + i * 4 + 1] << 16 | b[o + i * 4 + 2] << 8 | b[o + i * 4 + 3]);
    for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (r(x, 7) ^ r(x, 18) ^ x >>> 3) + w[i - 7] + (r(y, 17) ^ r(y, 19) ^ y >>> 10) | 0; }
    let [a, c, d, e, f, g, h, j] = H;
    for (let i = 0; i < 64; i++) { const t = j + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + (f & g ^ ~f & h) + K[i] + w[i] | 0, u = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & c ^ a & d ^ c & d) | 0; j = h; h = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0; }
    [a, c, d, e, f, g, h, j].forEach((x, i) => { H[i] = H[i] + x | 0; });
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
const hash = (ww) => { const z = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, '0')).join(''); return `${z}:${sha256(z + ww)}`; };
const klopt = (ww, h) => { const [z, k] = h.split(':'); return !!k && sha256(z + ww) === k; };

// Kan de browser niets bewaren (privévenster), dan werkt de demo gewoon tot je hem sluit.
const kluis = () => new Promise((goed, mis) => { const r = indexedDB.open('vulmaar-demo', 1); r.onupgradeneeded = () => r.result.createObjectStore('stand'); r.onsuccess = () => goed(r.result); r.onerror = () => mis(r.error); r.onblocked = mis; });
const metKluis = async (soort, doe) => { try { const k = await kluis(); return await new Promise((goed, mis) => { const t = k.transaction('stand', soort), r = doe(t.objectStore('stand')); t.oncomplete = () => { k.close(); goed(r.result); }; t.onerror = t.onabort = () => { k.close(); mis(t.error); }; }); } catch { return undefined; } };

let d, dienst, tokens = {}, token = null, code = '', wacht, bezig = null;
const LEEST = /^(ik|assortiment|acties|actie|doos|pakketten|overzicht|inkoop|paklijst|producten|mails|instellingen|gegevens|facturen|factuur)$/;
const bewaar = () => { clearTimeout(wacht); wacht = setTimeout(async () => {
  const stand = { v: VERSIE, token, tokens, code, db: d.export() }; d.exec('PRAGMA foreign_keys=ON'); // export() zet de verbinding terug op de beginstand
  bezig = metKluis('readwrite', (s) => s.put(stand, 'nu')); await bezig;
}, 150); };

globalThis.VULMAAR_DEMO = {
  get code() { return code; },
  async start() {
    const SQL = await globalThis.initSqlJs(), oud = await metKluis('readonly', (s) => s.get('nu'));
    const open = (inhoud) => {
      d = new SQL.Database(inhoud); d.exec('PRAGMA foreign_keys=ON');
      const lees = (q, p = []) => { const s = d.prepare(q), r = []; try { s.bind(p); while (s.step()) r.push(s.getAsObject()); } finally { s.free(); } return r; };
      dienst = maakDienst({ adres: '', hash, klopt, sleutel: sha256, db: { exec: (q) => d.exec(q), all: lees, get: (q, p) => lees(q, p)[0], run: (q, p = []) => d.run(q, p) } });
    };
    try { if (oud?.v !== VERSIE) throw 0; open(oud.db); token = oud.token; tokens = oud.tokens; code = oud.code; dienst.sluitVerlopen(); dienst.dagelijks(); }
    catch { open(); token = null; tokens = {}; code = vulVoorbeeld(dienst).code; }
    bewaar();
    try { const h = sessionStorage.getItem('vulmaar-scherm'); if (h && !location.hash) history.replaceState(null, '', location.pathname + h); addEventListener('hashchange', () => sessionStorage.setItem('vulmaar-scherm', /^#[cw]-/.test(location.hash) ? '' : location.hash)); } catch { /* dan begin je op de homepage */ }
  },
  async roep(naam, invoer) {
    const uit = dienst.roep(naam, token, JSON.parse(JSON.stringify(invoer ?? {})));
    if (uit && 'sessie' in uit) { token = uit.sessie?.token ?? null; if (token) tokens[uit.sessie.rol] = token; }
    if (!LEEST.test(naam)) { bewaar(); this.tel(); }
    return JSON.parse(JSON.stringify(uit ?? null));
  },
  foto: (id) => dienst.foto(id), mails: () => dienst.mails(),
  gelezen: 0, tel() { const n = document.querySelector('[data-r=post]'); if (n) { const x = dienst.mails().length - this.gelezen; n.textContent = x > 0 ? `mail (${x} nieuw)` : 'mail'; } },
  // Wie een eigen bedrijf aanmaakte, komt daar ook weer op terug.
  async rol(r, api, binnen, doel) {
    if (r !== 'm' && tokens[r]) { token = tokens[r]; if ((await api('ik')).rol === r) { bewaar(); return binnen({}, doel); } token = null; }
    const [email, wachtwoord] = VOORBEELD[r] ?? [];
    await binnen(await (r === 'm' ? api('code', { code }) : api('inloggen', { email, wachtwoord })), doel);
  },
  balk({ api, binnen, post, vraag, meld }) {
    const b = document.createElement('div'); b.className = 'demobalk'; this.wissel = (r, doel) => this.rol(r, api, binnen, doel);
    b.innerHTML = '<span>Demo, alles blijft in deze browser. Bekijk als</span><button data-r="m">medewerker</button><button data-r="bedrijf">werkgever</button><button data-r="beheer">magazijn</button><button data-r="post">mail</button><button data-r="weer">begin opnieuw</button>';
    this.gelezen = dienst.mails().length;
    b.onclick = async (e) => {
      const r = e.target.dataset.r; if (!r) return;
      if (r === 'post') { post(dienst.mails()); this.gelezen = dienst.mails().length; return this.tel(); }
      if (r === 'weer') { if (!await vraag('Demo opnieuw beginnen?', 'Alles wat je zelf hebt ingevuld, wordt gewist. Het voorbeeldbedrijf komt terug.', 'Begin opnieuw')) return; clearTimeout(wacht); await bezig; await metKluis('readwrite', (s) => s.delete('nu')); try { sessionStorage.removeItem('vulmaar-scherm'); } catch { /* niets bewaard */ } history.replaceState(null, '', location.pathname); return location.reload(); }
      try { await this.rol(r, api, binnen); } catch (x) { meld(x.message, 'mis'); }
    };
    document.body.prepend(b);
  },
};
