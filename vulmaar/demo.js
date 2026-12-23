// Draait de echte servercode in de browser, op een SQLite-database in het geheugen.
import { maakDienst } from './kern/dienst.js';
import { vulVoorbeeld, VOORBEELD } from './kern/voorbeeld.js';

let dienst, token = null;
globalThis.VULMAAR_DEMO = {
  code: '',
  async start() {
    const SQL = await globalThis.initSqlJs(), d = new SQL.Database();
    d.exec('PRAGMA foreign_keys=ON');
    const lees = (q, p = []) => { const s = d.prepare(q), r = []; s.bind(p); while (s.step()) r.push(s.getAsObject()); s.free(); return r; };
    dienst = maakDienst({ adres: '', hash: (w) => w, klopt: (a, b) => a === b, sleutel: (t) => t,
      db: { exec: (q) => d.exec(q), all: lees, get: (q, p) => lees(q, p)[0], run: (q, p = []) => d.run(q, p) } });
    this.code = vulVoorbeeld(dienst).code;
  },
  async roep(naam, invoer) {
    const uit = dienst.roep(naam, token, JSON.parse(JSON.stringify(invoer ?? {})));
    if (uit && 'sessie' in uit) token = uit.sessie?.token ?? null;
    return JSON.parse(JSON.stringify(uit));
  },
  balk({ api, binnen }) {
    const b = document.createElement('div'); b.className = 'demobalk';
    b.innerHTML = '<span>Demo met verzonnen gegevens. Bekijk als:</span><button data-r="m">medewerker</button><button data-r="bedrijf">werkgever</button><button data-r="beheer">magazijn</button>';
    b.onclick = async (e) => {
      const r = e.target.dataset.r; if (!r) return;
      const [email, wachtwoord] = VOORBEELD[r] ?? [];
      await binnen(await (r === 'm' ? api('code', { code: this.code }) : api('inloggen', { email, wachtwoord })));
    };
    document.body.prepend(b);
  },
};
