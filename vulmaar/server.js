import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { maakDienst, Fout } from './kern/dienst.js';
import { vulVoorbeeld, VOORBEELD } from './kern/voorbeeld.js';

const HIER = dirname(fileURLToPath(import.meta.url));

export function opslag(pad) {
  if (pad !== ':memory:') mkdirSync(dirname(pad), { recursive: true });
  const d = new DatabaseSync(pad);
  d.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;');
  const cache = new Map();
  const st = (q) => { let s = cache.get(q); if (!s) cache.set(q, s = d.prepare(q)); return s; };
  return { exec: (q) => d.exec(q), all: (q, p = []) => st(q).all(...p), get: (q, p = []) => st(q).get(...p), run: (q, p = []) => st(q).run(...p), sluit: () => d.close(),
    // Eén reservekopie per weekdag. De kopie van vandaag wordt elke dag één keer ververst.
    kopie() {
      if (pad === ':memory:') return;
      const m = join(dirname(pad), 'reserve'), f = join(m, `vulmaar-${['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'][new Date().getDay()]}.db`); mkdirSync(m, { recursive: true });
      try { if (Date.now() - statSync(f).mtimeMs < 72e6) return; rmSync(f); } catch { /* nog geen kopie van deze dag */ }
      d.exec(`VACUUM INTO '${f.replaceAll("'", "''")}'`);
    } };
}
const hash = (ww) => { const z = randomBytes(16); return `${z.toString('hex')}:${scryptSync(ww, z, 64).toString('hex')}`; };
const LOOS = hash('bestaat niet'); // zodat een onbekend adres even lang duurt als een bekend adres
const klopt = (ww, h) => {
  const [z, k] = (h || LOOS).split(':');
  return timingSafeEqual(scryptSync(ww, Buffer.from(z, 'hex'), 64), Buffer.from(k, 'hex')) && !!h;
};
export const nodeCtx = (pad, extra = {}) => ({ db: opslag(pad), hash, klopt, sleutel: (t) => createHash('sha256').update(t).digest('hex'), ...extra });

const SOORT = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const KOP = {
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000',
};

export function maakServer(dienst, { veilig = false, achterProxy = false } = {}) {
  // Vaste lijst bestanden: er wordt nooit een pad uit het verzoek geopend.
  const map = join(HIER, 'public'), bestanden = new Map();
  const lees = (m) => { for (const f of readdirSync(m)) { const p = join(m, f); statSync(p).isDirectory() ? lees(p) : bestanden.set('/' + relative(map, p).replaceAll('\\', '/'), readFileSync(p)); } };
  lees(map); bestanden.set('/', bestanden.get('/index.html'));

  const tellers = new Map();
  const teVaak = (ip, naam) => {
    const max = { code: 20, inloggen: 10, registreren: 5, 'registreren.persoon': 10, aanvraag: 5, wens: 10, 'wachtwoord.vergeten': 5, 'wachtwoord.nieuw': 10 }[naam];
    if (!max) return false;
    const k = `${ip}|${naam}`, t = Date.now(), r = tellers.get(k);
    if (!r || r.tot < t) { tellers.set(k, { n: 1, tot: t + 15 * 6e4 }); return false; }
    return ++r.n > max;
  };
  setInterval(() => { for (const [k, r] of tellers) if (r.tot < Date.now()) tellers.delete(k); }, 6e4).unref();

  const bekijkFoto = (pad) => { const d = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(dienst.foto(pad.slice(11)) ?? ''); return d && [d[1], Buffer.from(d[2], 'base64')]; };
  return http.createServer((req, res) => {
    const stuur = (status, inhoud, kop = {}) => { res.writeHead(status, { ...KOP, ...kop }); res.end(inhoud); };
    const json = (status, d, kop) => stuur(status, JSON.stringify(d), { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...kop });
    const pad = req.url.split('?')[0];

    if (pad.startsWith('/eigenfoto/')) { // door het magazijn geüpload, dus uit de database
      const f = req.method === 'GET' && bekijkFoto(pad);
      return f ? stuur(200, f[1], { 'Content-Type': f[0], 'Cache-Control': 'max-age=31536000' }) : stuur(404, 'Niet gevonden', { 'Content-Type': 'text/plain' });
    }
    if (!pad.startsWith('/api/')) {
      const b = bestanden.get(pad);
      if (!b || !['GET', 'HEAD'].includes(req.method)) return stuur(404, 'Niet gevonden', { 'Content-Type': 'text/plain' });
      return stuur(200, req.method === 'HEAD' ? '' : b, { 'Content-Type': SOORT[extname(pad)] ?? SOORT['.html'], 'Cache-Control': ['.woff2', '.webp'].includes(extname(pad)) ? 'max-age=31536000' : 'no-cache' });
    }
    if (pad === '/api/gezond') return json(200, { ok: true });
    // Alleen JSON van onze eigen pagina: een formulier op een andere site komt hier niet doorheen.
    if (req.method !== 'POST' || !/^application\/json\b/.test(req.headers['content-type'] ?? '')) return json(405, { fout: 'Gebruik POST met JSON.' });
    const van = req.headers.origin;
    let zelfde = true; try { zelfde = !van || new URL(van).host === req.headers.host; } catch { zelfde = false; }
    if (!zelfde) return json(403, { fout: 'Dit verzoek komt van een andere site.' });

    const naam = pad.slice(5);
    const ip = (achterProxy && req.headers['x-forwarded-for']?.split(',').pop().trim()) || req.socket.remoteAddress;
    const delen = []; let n = 0, dood = false;
    req.on('data', (d) => { if (dood) return; n += d.length; if (n > 5e5) { dood = true; json(413, { fout: 'Dit is te veel in één keer.' }, { Connection: 'close' }); } else delen.push(d); });
    req.on('end', () => {
      if (dood) return;
      try {
        if (teVaak(ip, naam)) throw new Fout('Te veel pogingen. Wacht een kwartier en probeer het opnieuw.', 429);
        let invoer; try { invoer = JSON.parse(Buffer.concat(delen).toString() || '{}'); } catch { throw new Fout('Ongeldige JSON.'); }
        const token = /(?:^|;\s*)vulmaar=([a-f0-9]{64})/.exec(req.headers.cookie ?? '')?.[1];
        const uit = dienst.roep(naam, token, invoer);
        const kop = {};
        if (uit && 'sessie' in uit) {
          kop['Set-Cookie'] = `vulmaar=${uit.sessie?.token ?? ''}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${uit.sessie ? 2592000 : 0}${veilig ? '; Secure' : ''}`;
          uit.sessie = uit.sessie ? { rol: uit.sessie.rol } : null;
        }
        json(200, uit, kop);
      } catch (e) {
        if (!(e instanceof Fout)) console.error(e);
        json(e instanceof Fout ? e.status : 500, { fout: e instanceof Fout ? e.message : 'Er ging bij ons iets mis. Probeer het zo nog eens.' });
      }
    });
  });
}

async function verstuur(dienst, sleutel, afzender) {
  for (const m of dienst.wachtendeMails()) {
    let ok = false;
    try {
      const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(15000),
        headers: { Authorization: `Bearer ${sleutel}`, 'Content-Type': 'application/json', 'Idempotency-Key': `vulmaar-${m.id}` },
        body: JSON.stringify({ from: afzender, to: [m.aan], subject: m.onderwerp, text: m.tekst }) });
      ok = r.ok; if (!ok) console.error('Mail', m.id, 'geweigerd met status', r.status);
    } catch (e) { console.error('Mail', m.id, 'niet verstuurd:', e.message); }
    dienst.mailKlaar(m.id, ok);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const e = process.env, poort = Number(e.PORT) || 3000, adres = (e.ADRES || `http://localhost:${poort}`).replace(/\/$/, '');
  const ctx = nodeCtx(e.DATABASE || join(HIER, 'data/vulmaar.db'), { adres, mailAan: !!(e.RESEND_API_KEY && e.MAIL_VAN) }), dienst = maakDienst(ctx);
  if (e.VOORBEELD && !dienst.heeftBeheerder()) console.log(`Voorbeeld gevuld. Medewerker: ${adres}/#c-${vulVoorbeeld(dienst).code}\nBedrijf: ${VOORBEELD.bedrijf.join(' / ')}\nMagazijn: ${VOORBEELD.beheer.join(' / ')}`);
  if (e.BEHEER_EMAIL && e.BEHEER_WACHTWOORD) dienst.maakBeheerder(e.BEHEER_EMAIL, e.BEHEER_WACHTWOORD);
  else if (!dienst.heeftBeheerder()) console.warn('Er is nog geen beheerder. Zet BEHEER_EMAIL en BEHEER_WACHTWOORD.');
  const taken = () => { try { dienst.sluitVerlopen(); dienst.dagelijks(); dienst.ruimOp(); ctx.db.kopie(); } catch (x) { console.error(x); } };
  taken(); setInterval(taken, 6e5);
  if (e.RESEND_API_KEY && e.MAIL_VAN) {
    let bezig = false;
    setInterval(async () => { if (bezig) return; bezig = true; try { await verstuur(dienst, e.RESEND_API_KEY, e.MAIL_VAN); } finally { bezig = false; } }, 1e4);
  } else console.warn('Mail staat uit: berichten blijven in de wachtrij. Zet RESEND_API_KEY en MAIL_VAN.');
  const s = maakServer(dienst, { veilig: adres.startsWith('https'), achterProxy: e.ACHTER_PROXY === '1' });
  s.listen(poort, () => console.log(`Vulmaar draait op ${adres}`));
  process.on('SIGTERM', () => s.close(() => process.exit(0)));
}
