// De zoekmachine. Draait helemaal in de browser op de productenlijst en doet wat je van een grote winkel gewend bent:
// spelfouten opvangen, synoniemen, enkel- en meervoud, woorddelen, en zinnen begrijpen als "jongen van 8 onder 20 euro".

export const LEEFTIJDEN = [['0-2', '0 tot en met 2 jaar'], ['3-4', '3 en 4 jaar'], ['5-6', '5 en 6 jaar'], ['7-8', '7 en 8 jaar'], ['9-12', '9 tot en met 12 jaar'], ['13-17', '13 tot en met 17 jaar'], ['18-99', 'Volwassenen']];
export const past = (p, [van, tot]) => p.van <= van && p.tot >= tot || (p.van <= tot && p.tot >= van);
/** Hoe sterk een product echt bij deze leeftijd hoort: een puzzel voor 6 tot 10 gaat voor op chocolade voor iedereen. */
export const gericht = (p, [van, tot]) => van >= 18 ? (p.van >= 14 ? 2 : p.van >= 10 ? 1 : 0) : Math.max(0, 3 - Math.min(p.tot, 24) / 8 + p.van / 8) + (p.van <= van ? .5 : 0);

const SYNONIEMEN = [
  ['koptelefoon', 'headphone', 'headset', 'oordopje', 'oortje', 'earbud', 'airpod'], ['speaker', 'luidspreker', 'box', 'geluidsbox', 'boombox'], ['powerbank', 'accu', 'batterij', 'oplader', 'lader'],
  ['plaid', 'deken', 'fleece'], ['mok', 'beker', 'kop', 'kopje'], ['tas', 'rugzak', 'shopper', 'weekendtas'], ['snoep', 'zoetigheid', 'lekkers', 'snoepgoed'], ['chips', 'snack', 'zoutje'],
  ['koek', 'biscuit', 'cookie'], ['spel', 'gezelschapsspel', 'bordspel', 'game'], ['puzzel', 'legpuzzel'], ['fles', 'drinkfles', 'bidon', 'waterfles'], ['thermos', 'thermosfles', 'isoleerfles'],
  ['kaars', 'geurkaars', 'waxine'], ['lamp', 'verlichting', 'licht'], ['speelgoed', 'spelen'], ['cadeaukaart', 'cadeaubon', 'bon', 'giftcard', 'voucher'], ['boek', 'roman', 'lezen'], ['wellness', 'spa', 'sauna', 'verwennen'],
  ['gereedschap', 'klussen', 'klus'], ['bbq', 'barbecue', 'grillen'], ['fitness', 'sporten', 'sport', 'gym', 'trainen'], ['knutselen', 'creatief', 'hobby'], ['telefoon', 'iphone', 'smartphone', 'mobiel'], ['bier', 'pils'],
  ['wijn', 'champagne', 'prosecco', 'bubbels'], ['hond', 'puppy'], ['kat', 'poes', 'kitten'], ['duurzaam', 'bio', 'biologisch', 'eco'], ['baby', 'kraamcadeau', 'geboorte'], ['film', 'bioscoop', 'filmavond'], ['mes', 'zakmes', 'koksmes'], ['pan', 'koekenpan'],
];
// Wie zoekt voor een persoon, zoekt eigenlijk op leeftijd.
const PERSONEN = { baby: [0, 1], dreumes: [1, 2], peuter: [2, 3], kleuter: [4, 5], kind: [4, 12], kinderen: [4, 12], kids: [4, 12], jongen: [4, 12], meisje: [4, 12], zoon: [4, 12], zoontje: [3, 8], dochter: [4, 12], dochtertje: [3, 8], neefje: [4, 12], nichtje: [4, 12], kleinkind: [3, 12], kleinzoon: [3, 12], kleindochter: [3, 12],
  tiener: [13, 17], puber: [13, 17], tieners: [13, 17], student: [18, 25], ...Object.fromEntries('man vrouw vader moeder papa mama pa ma opa oma partner vriend vriendin collega broer zus buurman buurvrouw volwassene volwassenen baas schoonmoeder schoonvader hem haar'.split(' ').map((w) => [w, [18, 99]])) };
const STOP = new Set('voor een de het met en of van mijn m\'n onze cadeau cadeautje cadeaus kado kadootje kadotje kerstcadeau iets leuk leuke mooi mooie origineel originele om te in op aan die dat wat houdt gek is ik wil zoek zoeken graag jaar oud euro eur vakje vakjes kopen beste goede goed ideeen idee als ook maar bij'.split(' '));
const ALLERGIE = /^(noten?|pindas?|gluten|lactose|melk|zuivel|ei|eieren|soja|suiker|vlees|varken|varkensvlees|vis|sesam|tarwe)$/;
export const HULP = [
  ['bezorging bezorgen levering leveren thuisbezorgd verzending wanneer bezorgd', 'Wanneer komt mijn pakket?', 'Je werkgever kiest de bezorgdatum. Je ziet hem bovenaan je pakket. Je pakket gaat naar het werk of naar huis.'],
  ['retour ruilen terugsturen kapot stuk garantie klacht beschadigd', 'Er is iets mis met mijn pakket', 'Open je pakket en kies Er klopt iets niet. We zoeken samen met je naar een oplossing.'],
  ['wachtwoord inloggen account vergeten code link', 'Ik kan niet inloggen', 'Een pakket openen kan met de link of code van je werkgever, zonder account. Wachtwoord kwijt? Vraag bij Inloggen een nieuw aan.'],
  ['bijbetalen betalen btw belasting factuur kosten', 'Kan ik bijbetalen?', 'Nee, je kiest binnen het aantal vakjes van je werkgever. Je betaalt zelf niets.'],
  ['allergie allergenen gluten lactose dieet vegan vegetarisch halal', 'Ik heb een allergie of dieet', 'Bij elk product staat of de allergenen al zijn nagekeken. Lees altijd de verpakking voordat je iets eet.'],
  ['wijzigen aanpassen veranderen annuleren', 'Kan ik mijn keuze wijzigen?', 'Ja, tot en met de sluitdatum. Open je pakket en kies Keuze wijzigen.'],
];

/** Vragen die niet over een product gaan, zoals "wanneer bezorgd", krijgen gewoon antwoord. */
export const antwoord = (vraag) => { const l = schoon(vraag).split(' ').filter((x) => x.length > 4); return HULP.filter(([w]) => l.some((x) => w.split(' ').some((y) => y.startsWith(x)))).slice(0, 1); };
export const schoon = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/ø/g, 'o').replace(/ß/g, 'ss').replace(/([a-z])[.']([a-z])/g, '$1$2').replace(/[^a-z0-9%]+/g, ' ').trim();
/** Brengt enkelvoud, meervoud en verkleinwoord terug tot dezelfde vorm: kaarsen, kaars en kaarsje worden allemaal "kars". */
export function stam(w) {
  if (/\d/.test(w)) return w;
  let s = w;
  if (s.length > 5) s = s.replace(/(etje|tje|pje|je)s?$/, '');
  if (s === w && s.length > 4) s = s.replace(/(?:en|(?<=er|el|em|en|or|[aiouy]|[kptmn])s)$/, '').replace(/(..[^aeiou])e$/, '$1');
  return s.replace(/([aeou])\1/g, '$1').replace(/([bcdfgklmnprstz])\1/g, '$1').replace(/z$/, 's').replace(/v$/, 'f');
}
/** Aantal letters verschil, waarbij twee omgewisselde letters als één fout tellen. */
export function afstand(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let v2, v = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const r = [i]; let laagste = i;
    for (let j = 1; j <= b.length; j++) {
      r[j] = Math.min(v[j] + 1, r[j - 1] + 1, v[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], v2[j - 2] + 1);
      if (r[j] < laagste) laagste = r[j];
    }
    if (laagste > max) return max + 1;
    v2 = v; v = r;
  }
  return v[b.length];
}
const SYN = new Map();
for (const g of SYNONIEMEN) for (const w of g) { const k = stam(w); SYN.set(k, [...(SYN.get(k) ?? []), ...g.map(stam).filter((x) => x !== k)]); }

/** Haalt leeftijd, prijs en "zonder ..." uit de zoekzin. Wat overblijft zijn de woorden om op te zoeken. */
export function begrijp(vraag) {
  let t = ` ${String(vraag).toLowerCase().replace(/€\s*/g, ' € ').replace(/\s+/g, ' ')} `; const uit = { woorden: [], leeftijd: null, prijs: null, niet: [], let: '' };
  t = t.replace(/(\d{1,2})( ?(?:en|tot|-) ?)(\d{1,2}) vakjes?(?= )/, (_, a, tussen, b) => `${a * 5}${tussen}${b * 5} euro`).replace(/(\d{1,2}) vakjes?(?= )/g, (_, a) => `${a * 5} euro`); // 1 vakje is € 5
  const pak = (re, doe) => { t = t.replace(re, (...m) => { doe(...m.slice(1).map((x) => (/^\d+$/.test(x) ? Number(x) : x))); return ' '; }); };
  const jaar = (a, b = a) => { if (a <= 99 && b <= 99) uit.leeftijd = [Math.min(a, b), Math.max(a, b)]; };
  pak(/ (?:van )?(\d{1,2}) ?(?:-|tot|t\/m|tot en met|en) ?(\d{1,2}) ?(?:jaar|jarigen?|jr)(?: oud)?(?= )/, (a, b) => jaar(a, b));
  pak(/ vanaf (\d{1,2}) ?(?:jaar|jr)(?= )/, (a) => jaar(a));
  pak(/ (?:van )?(\d{1,2}) ?(?:-?jarigen?|jaar|jr)(?: oud)?(?= )/, (a) => jaar(a));
  pak(new RegExp(` (?=(?:${Object.keys(PERSONEN).join('|')}) van (\\d{1,2}) )`), (a) => jaar(a));
  if (uit.leeftijd) t = t.replace(new RegExp(` van ${uit.leeftijd[0]} `), ' ');
  const geld = '(?:de |het )?(?:€ )?(\\d{1,4})(?: ?(?:euro|eur))?';
  pak(new RegExp(` tussen ${geld} en ${geld}(?= )`), (a, b) => { uit.prijs = [Math.min(a, b), Math.max(a, b)]; });
  pak(new RegExp(` (?:onder|tot en met|tot|t/m|max|maximaal|hoogstens|minder dan|goedkoper dan|niet meer dan) ${geld}(?= )`), (a) => { uit.prijs = [0, a]; });
  pak(new RegExp(` (?:boven|vanaf|minstens|minimaal|meer dan|duurder dan) ${geld}(?= )`), (a) => { uit.prijs = [a, uit.prijs?.[1] ?? 9999]; });
  pak(/ (?:€ (\d{1,4})|(\d{1,4}) (?:euro|eur))(?= )/, (a, b) => { uit.prijs ??= [0, a || b, 1]; });

  t = t.replace(/ (?:zonder|geen|niet) ([\p{L}]+)/gu, (_, w) => { const s = schoon(w); if (s === 'alcohol') return ' alcoholvrij '; if (ALLERGIE.test(s)) uit.let = `We kunnen niet beloven dat een product zonder ${w} is. Lees altijd het etiket.`; else if (!STOP.has(s)) uit.niet.push(stam(s)); return ' '; });
  for (const w of schoon(t).split(' ')) {
    if (!w || STOP.has(w)) continue;
    if (Object.hasOwn(PERSONEN, w)) { uit.leeftijd ??= PERSONEN[w]; continue; }
    uit.woorden.push(w);
  }
  return uit;
}

const VELDEN = [['naam', 10], ['merk', 9], ['groep', 8], ['zoek', 6], ['categorie', 5], ['omschrijving', 2]];
/** Beste eerst. Bij een leeftijd gaan producten die er echt voor bedoeld zijn voor. */
export const rangschik = (score, leeftijd, woorden = []) => [...score].map(([p, s]) => [p, s + (leeftijd ? (woorden.length ? 1.5 : 4) * gericht(p, leeftijd) : 0)]).sort((a, b) => b[1] - a[1] || a[0].volgorde - b[0].volgorde).map(([p]) => p);

/** Maakt één keer een index van de producten en geeft de zoekfuncties terug. */
export function maakZoeker(producten) {
  const woorden = new Map(); // stam -> { vorm, bij: Map(product -> gewicht) }
  producten.forEach((p, i) => VELDEN.forEach(([veld, gewicht]) => schoon(p[veld] ?? '').split(' ').forEach((w) => {
    if (w.length < 2 && !/\d/.test(w) || w === 'the') return;
    const s = stam(w), r = woorden.get(s) ?? { vorm: w, bij: new Map() }; woorden.set(s, r);
    if ((r.bij.get(i) ?? 0) < gewicht) r.bij.set(i, gewicht);
    if (gewicht > 5 && w.length > r.vorm.length) r.vorm = w;
  })));
  const alle = [...woorden];
  // Een half woord in de omschrijving zegt te weinig: "honderd uur" hoort niet bij hond.
  const voeg = (m, bij, factor, half) => bij.forEach((g, i) => { if (!(half && g < 5) && (m.get(i) ?? 0) < g * factor) m.set(i, g * factor); });
  const cache = new Map();
  /** Alle producten bij één woord, met een score. Een spelfout telt alleen als het woord zelf niets oplevert. */
  const bijWoord = (w) => {
    if (cache.has(w)) return cache.get(w);
    const m = new Map(), s = stam(w); let beter = null;
    if (woorden.has(s)) voeg(m, woorden.get(s).bij, 1.6);
    for (const [k, r] of alle) if (k !== s) {
      if (k.startsWith(s) && s.length > 2 || r.vorm.startsWith(w)) voeg(m, r.bij, .75, true);
      else if (s.length > 2 && w.length > 3 && k.endsWith(s) || k.length > 3 && s.length > 5 && s.endsWith(k)) voeg(m, r.bij, .45, true);
    }
    for (const x of SYN.get(s) ?? []) if (woorden.has(x)) voeg(m, woorden.get(x).bij, .6);
    if (!m.size && w.length > 4 && !/\d/.test(s)) {
      const max = s.length > 7 ? 2 : 1; let laagst = max + 1;
      for (const [k, r] of [...alle, ...[...SYN.keys()].filter((k) => !woorden.has(k)).map((k) => [k, null])]) {
        if (k.length < 3 || k[0] !== s[0] && s.length < 5) continue;
        const d = Math.min(afstand(s, k, max), r ? afstand(schoon(w), r.vorm, max) : 9);
        const som = r ? [...r.bij.values()].reduce((a, b) => a + b, 0) : 1;
        if (d < laagst || d === laagst && beter && som > beter.som) { laagst = d; beter = { k, som, vorm: r?.vorm ?? k }; }
      }
      if (laagst <= max) { if (woorden.has(beter.k)) voeg(m, woorden.get(beter.k).bij, .8); for (const x of SYN.get(beter.k) ?? []) if (woorden.has(x)) voeg(m, woorden.get(x).bij, .5); } else beter = null;
    }
    const uit = { m, beter: m.size ? beter?.vorm : null }; cache.set(w, uit); return uit;
  };
  /** Geeft { score: Map(product -> punten) of null, bedoel, ruim, ...begrijp }. ruim = niet alle woorden kwamen samen voor. */
  function zoek(vraag) {
    const b = begrijp(vraag), per = b.woorden.map((w) => ({ w, ...bijWoord(w) }));
    const score = new Map(); let ruim = false;
    if (per.length) {
      const tel = new Map(); per.forEach((x) => x.m.forEach((g, i) => { score.set(i, (score.get(i) ?? 0) + g); tel.set(i, (tel.get(i) ?? 0) + 1); }));
      const meeste = Math.max(0, ...tel.values()); ruim = meeste > 0 && meeste < per.length;
      for (const [i, n] of tel) if (n < meeste) score.delete(i);
    } else producten.forEach((_, i) => score.set(i, 1));
    for (const n of b.niet) { const weg = bijWoord(n).m; weg.forEach((_, i) => score.delete(i)); }
    const q = b.woorden.join(' '); // de hele zin in de naam telt extra
    if (per.length > 1 || q.length > 3) for (const i of score.keys()) if (schoon(`${producten[i].merk} ${producten[i].naam}`).includes(q)) score.set(i, score.get(i) + 6);
    for (const w of b.woorden) for (const i of score.keys()) if (` ${schoon(`${producten[i].naam} ${producten[i].zoek}`)} `.includes(` ${w} `)) score.set(i, score.get(i) + 8); // letterlijk zo geschreven
    const bedoel = per.some((x) => x.beter) ? per.map((x) => x.beter ?? x.w).join(' ') : '';
    return { ...b, bedoel, ruim, score: new Map([...score].map(([i, s]) => [producten[i], s])), onbekend: per.filter((x) => !x.m.size).map((x) => x.w) };
  }
  /** Suggesties tijdens het typen: zoekwoorden, soorten, merken, producten en antwoorden op vragen. */
  function suggesties(vraag) {
    const z = zoek(vraag), hulp = antwoord(vraag);
    const l = hulp.length && z.bedoel ? [] : rangschik(z.score, z.leeftijd, z.woorden).filter((p) => (!z.leeftijd || past(p, z.leeftijd)) && (!z.prijs || p.munten >= z.prijs[0] && p.munten <= z.prijs[1] + (z.prijs[2] ?? 0)));
    const laatste = z.woorden.at(-1) ?? '';
    const tel = (f) => { const m = new Map(); l.slice(0, 40).forEach((p) => m.set(p[f], (m.get(p[f]) ?? 0) + 1)); return m; };
    const raak = (naam) => z.woorden.length > 0 && z.woorden.some((w) => w.length > 1 && schoon(naam).split(' ').some((x) => x.startsWith(w) || stam(x) === stam(w)));
    const groepen = [...tel('groep')].filter(([g, n]) => raak(g) || z.woorden.length && n >= 3).sort((a, b) => raak(b[0]) - raak(a[0]) || b[1] - a[1]).slice(0, 3).map(([g]) => ({ groep: g, categorie: producten.find((p) => p.groep === g).categorie }));
    const merken = [...tel('merk')].filter(([m]) => m !== 'Ongemerkt' && raak(m)).slice(0, 2).map(([m]) => m);
    const aan = laatste.length > 1 && schoon(vraag).endsWith(laatste) && !/\s$/.test(vraag) ? alle.filter(([k, r]) => r.vorm.startsWith(laatste) && r.vorm !== laatste && !/\d/.test(k) && Math.max(...r.bij.values()) > 5).sort((a, b) => b[1].bij.size - a[1].bij.size).slice(0, 3).map(([, r]) => String(vraag).trim().replace(/\S+$/, r.vorm)) : [];
    return { ...z, termen: aan, groepen, merken, producten: l.slice(0, 5), aantal: l.length, hulp };
  }
  return { zoek, suggesties };
}

/** Producten die goed bij elkaar passen: dezelfde groep, soort of interesse. */
export const verwant = (p, producten, n = 4) => producten.filter((x) => x.id !== p.id && x.over !== 0 && !x.soort).map((x) => [x, (x.groep === p.groep ? 3 : 0) + (x.categorie === p.categorie ? 1 : 0) + x.interesse.split(' ').filter((i) => p.interesse.split(' ').includes(i)).length * 1.5 - Math.abs(x.munten - p.munten) / 30 - Math.abs(Math.min(x.van, 18) - Math.min(p.van, 18)) / 6])
  .sort((a, b) => b[1] - a[1]).slice(0, n).map(([x]) => x);

/** De producten die vooraan staan bij een interesse: om en om uit elke groep, en eerst wat bij meer interesses past.
 *  Speelgoed staat alleen bij 'kind', anders krijgt wie van spelletjes houdt badeendjes te zien. */
export function vooraan(producten, smaak, alle = [], n = 10) {
  const hoort = (p, s) => s === 'kind' ? p.categorie === 'Voor kinderen' : p.categorie !== 'Voor kinderen' && p.interesse.split(' ').includes(s), groepen = new Map();
  producten.filter((p) => p.over !== 0 && !p.soort && hoort(p, smaak)).map((p) => [p, alle.filter((s) => hoort(p, s)).length + (p.interesse.split(' ')[0] === smaak ? .5 : 0)]).sort((a, b) => b[1] - a[1])
    .forEach(([p]) => groepen.set(p.groep, [...(groepen.get(p.groep) ?? []), p]));
  const uit = []; for (let i = 0; uit.length < n && [...groepen.values()].some((g) => g[i]); i++) for (const g of groepen.values()) if (g[i] && uit.length < n) uit.push(g[i]);
  return uit;
}
/** Drie producten die de laatste vakjes zo goed mogelijk vullen, elk uit een andere groep. */
export function maakVol(producten, over, smaak = []) {
  const punt = (p) => p.munten / over * 3 + Math.min(1, p.interesse.split(' ').filter((i) => smaak.includes(i)).length) * 2, gehad = new Set();
  return producten.filter((p) => p.over !== 0 && !p.soort && p.munten <= over).sort((a, b) => punt(b) - punt(a)).filter((p) => !gehad.has(p.groep) && gehad.add(p.groep)).slice(0, 3);
}

/** Stelt een gevarieerd pakket samen dat het budget zo goed mogelijk benut. toeval: functie die 0 tot 1 geeft. */
export function stelSamen(producten, budget, { interesses = [], leeftijd } = {}, toeval = Math.random) {
  const kan = producten.filter((p) => p.over !== 0 && p.munten <= budget && p.categorie !== 'Eigen wens en cadeaukaart' && (!leeftijd || past(p, leeftijd)));
  let beste = [], top = -1;
  for (let poging = 0; poging < 40; poging++) {
    const l = [], cats = new Map(); let over = budget, punten = 0;
    while (l.length < 8) {
      const k = kan.filter((p) => p.munten <= over && !l.includes(p) && (cats.get(p.groep) ?? 0) < 1);
      if (!k.length) break;
      const w = k.map((p) => { const mee = p.interesse.split(' ').filter((i) => interesses.includes(i)).length; return (interesses.length ? (mee ? 6 * mee : .15) : 1) * (leeftijd ? .3 + gericht(p, leeftijd) : 1) * (p.munten > budget * .2 ? 1.6 : 1) / (1 + (cats.get(p.categorie) ?? 0)); });
      let r = toeval() * w.reduce((a, b) => a + b, 0), i = 0; while (i < k.length - 1 && (r -= w[i]) > 0) i++;
      l.push(k[i]); punten += Math.min(w[i], 6); over -= k[i].munten; cats.set(k[i].groep, 1); cats.set(k[i].categorie, (cats.get(k[i].categorie) ?? 0) + 1);
    }
    const s = (budget - over) / budget * 10 + punten / Math.max(1, l.length) + Math.min(l.length, 4) * 1.5;
    if (s > top) { top = s; beste = l; }
  }
  return beste.sort((a, b) => b.munten - a.munten);
}
