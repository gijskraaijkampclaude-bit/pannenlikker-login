// Tekent producten uit een korte code: vorm|kleur|kleur2|motief|tekst.
// Licht komt altijd van links; elke vorm staat op de onderrand van zijn eigen kader.
let nr = 0;
const W = '#fff', Z = '#2b0a1a';
const romp = (d, kleur, w, binnen = '') => {
  const id = `v${++nr}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${kleur}"/>${binnen}` +
    `<path d="M${w * .74} -20h${w}v600h-${w}z" fill="${Z}" opacity=".16"/><path d="M${w * .09} -20h${w * .07}v600h-${w * .07}z" fill="${W}" opacity=".34"/></g>`;
};
const blok = (x, y, w, h, r = 0) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}z`;
const punten = (n, R, r, cx, cy) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n - Math.PI / 2, s = i % 2 ? r : R; return `${(cx + s * Math.cos(a)).toFixed(1)},${(cy + s * Math.sin(a)).toFixed(1)}`; }).join(' ');
const MOTIEF = {
  zon: (x, y, s, k) => `<polygon points="${punten(12, s * .5, s * .33, x, y)}" fill="${k}"/>`,
  ster: (x, y, s, k) => `<polygon points="${punten(5, s * .5, s * .22, x, y)}" fill="${k}"/>`,
  hart: (x, y, s, k) => `<path transform="translate(${x} ${y}) scale(${s / 100})" fill="${k}" d="M0 42C-70 0-46-46-20-42-8-40 0-28 0-22 0-28 8-40 20-42 46-46 70 0 0 42z"/>`,
  blad: (x, y, s, k) => `<g fill="${k}"><path d="M${x} ${y + s * .5}Q${x - s * .5} ${y} ${x} ${y - s * .5}Q${x + s * .5} ${y} ${x} ${y + s * .5}z"/><path d="M${x} ${y + s * .5}q${-s * .62} ${-s * .02} ${-s * .6} ${-s * .55}q${s * .5} ${s * .02} ${s * .6} ${s * .55}zM${x} ${y + s * .5}q${s * .62} ${-s * .02} ${s * .6} ${-s * .55}q${-s * .5} ${s * .02} ${-s * .6} ${s * .55}z" opacity=".75"/></g>`,
  golf: (x, y, s, k) => [-.3, 0, .3].map((d) => `<path d="M${x - s * .6} ${y + d * s}q${s * .15} ${-s * .2} ${s * .3} 0t${s * .3} 0t${s * .3} 0t${s * .3} 0" fill="none" stroke="${k}" stroke-width="${s * .1}"/>`).join(''),
  stip: (x, y, s, k) => [[-.35, -.3], [.05, -.36], [.38, -.12], [-.12, 0], [-.4, .22], [.22, .28], [-.06, .4]].map(([a, b]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="${s * .11}" fill="${k}"/>`).join(''),
  ruit: (x, y, s, k) => [-.34, 0, .34].flatMap((a) => [-.25, .25].map((b) => `<path d="M${x + a * s} ${y + b * s - s * .2}l${s * .15} ${s * .2}l${-s * .15} ${s * .2}l${-s * .15} ${-s * .2}z" fill="${k}"/>`)).join(''),
  streep: (x, y, s, k) => [-.36, -.12, .12, .36].map((a) => `<path d="M${x + a * s - s * .05} ${y - s * .42}h${s * .1}v${s * .84}h${-s * .1}z" fill="${k}"/>`).join(''),
};
const motief = (m, x, y, s, k) => MOTIEF[m]?.(x, y, s, k) ?? '';
const woord = (t, x, y, w, k, max = 17) => t ? `<text x="${x}" y="${y}" text-anchor="middle" font-family="Caprasimo,serif" font-size="${Math.min(max, w / (t.length * .8)).toFixed(1)}" fill="${k}">${t}</text>` : '';

// Elke vorm geeft [breedte, hoogte, tekening].
const VORM = {
  pot: (a, b, m, t) => [84, 104, `${romp(blok(3, 20, 78, 84, 12), a, 84, `<path d="M0 40h84v46H0z" fill="${b}"/>${motief(m, 42, 55, 23, a)}${woord(t, 42, 82, 66, a, 14)}`)}${romp(blok(8, 2, 68, 21, 5), Z, 84)}<path d="M8 15h68" stroke="${W}" opacity=".25"/>`],
  fles: (a, b, m, t) => [70, 210, `${romp('M26 24h18v34q0 14 14 26q9 10 9 26v90q0 10-10 10H13q-10 0-10-10v-90q0-16 9-26q14-12 14-26z', a, 70, `<path d="M0 118h70v66H0z" fill="${b}"/>${motief(m, 35, 141, 32, a)}${woord(t, 35, 175, 56, a, 14)}`)}${romp(blok(23, 2, 24, 30, 4), Z, 70)}`],
  reep: (a, b, m, t) => [82, 158, `${romp('M3 8l6-6 6 6 6-6 6 6 7-6 7 6 7-6 7 6 6-6 6 6 6-6 6 6v142l-6 6-6-6-6 6-6-6-7 6-7-6-7 6-7-6-6 6-6-6-6 6-6-6z', a, 82, `<path d="M0 20h82v4H0zM0 134h82v4H0z" fill="${b}"/>${motief(m, 41, 66, 54, b)}${woord(t, 41, 122, 66, b, 18)}`)}`],
  zak: (a, b, m, t) => [106, 152, `${romp('M9 18h88l6 122q0 10-10 10H13q-10 0-10-10z', a, 106, `<circle cx="53" cy="82" r="35" fill="${b}"/>${motief(m, 53, 74, 34, a)}${woord(t, 53, 108, 52, a, 13)}`)}${romp('M9 4q0-3 3-3h82q3 0 3 3v19H9z', b, 106)}<path d="M46 14h14v14H46z" fill="${Z}" opacity=".7"/>`],
  blik: (a, b, m, t) => [98, 120, `${romp('M3 18v84q0 16 46 16t46-16V18z', a, 98, `<path d="M0 44q49 16 98 0v52q-49 16-98 0z" fill="${b}"/>${motief(m, 49, 68, 28, a)}${woord(t, 49, 99, 62, a, 15)}`)}<ellipse cx="49" cy="18" rx="46" ry="15" fill="${b}"/><ellipse cx="49" cy="18" rx="38" ry="11" fill="${a}"/>`],
  doosje: (a, b, m, t) => [132, 104, `<path d="M3 20L18 4h112l-14 16z" fill="${b}"/><path d="M116 20l14-16v82l-14 17z" fill="${a}"/><path d="M116 20l14-16v82l-14 17z" fill="${Z}" opacity=".32"/>${romp('M3 20h113v83H3z', a, 150, `${motief(m, 59, 49, 44, b)}${woord(t, 59, 94, 92, b, 19)}`)}`],
  kaars: (a, b, m, t) => [80, 122, `<path d="M40 2q15 17 8 26q-8 8-16 0q-6-9 8-26z" fill="#ffc72c"/><path d="M40 14q6 9 3 14q-3 3-6 0q-3-5 3-14z" fill="#fff6dc"/><path d="M40 26v18" stroke="${Z}" stroke-width="3"/>${romp(blok(3, 34, 74, 86, 10), a, 80, `<path d="M0 34h80v13H0z" fill="${b}"/><path d="M14 62h52v44H14z" fill="${b}"/>${motief(m, 40, 77, 22, a)}${woord(t, 40, 101, 46, a, 11)}`)}`],
  mok: (a, b, m) => [116, 96, `<path d="M80 26h12q20 0 20 22t-20 22H80" fill="none" stroke="${a}" stroke-width="12"/><path d="M80 70h12q20 0 20-22" fill="none" stroke="${Z}" stroke-width="12" opacity=".16"/>${romp('M3 8h84v62q0 24-24 24H27Q3 94 3 70z', a, 90, motief(m, 45, 52, 54, b))}<ellipse cx="45" cy="9" rx="42" ry="7" fill="${b}"/><ellipse cx="45" cy="10" rx="36" ry="5" fill="${Z}" opacity=".55"/>`],
  plaid: (a, b) => [150, 92, [0, 1, 2].map((i) => romp(blok(4, 4 + i * 29, 142, 30, 14), i === 1 ? b : a, 150, `<path d="M30 0v100M44 0v100M104 0v100" stroke="${i === 1 ? a : b}" stroke-width="6" opacity=".8"/>`)).join('') + Array.from({ length: 11 }, (_, i) => `<path d="M${14 + i * 12} 85v7" stroke="${a}" stroke-width="4"/>`).join('')],
  plank: (a, b) => [92, 184, `${romp('M36 4h20q10 0 10 10v30q0 8 10 10q13 3 13 16v102q0 10-10 10H13q-10 0-10-10V70q0-13 13-16q10-2 10-10V14q0-10 10-10z', a, 92, `<path d="M18 60q8 60 0 124M44 50q-9 70 2 134M68 60q8 60-2 124" stroke="${b}" stroke-width="3" fill="none" opacity=".45"/>`)}<circle cx="46" cy="21" r="7" fill="${b}"/>`],
  plant: (a, b) => [120, 146, `<g stroke="${b}" stroke-width="4" fill="none"><path d="M60 98Q60 60 28 44M60 98Q58 50 62 20M60 98Q66 60 94 42M60 98Q44 80 20 80M60 98Q80 80 102 80"/></g>${[[26, 42, 19], [62, 20, 19], [95, 40, 18], [18, 80, 15], [103, 80, 15], [60, 60, 17]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${b}"/><path d="M${x} ${y - r}a${r} ${r} 0 0 1 0 ${2 * r}z" fill="${Z}" opacity=".15"/><circle cx="${x - r * .25}" cy="${y - r * .2}" r="${r * .2}" fill="#fff" opacity=".6"/>`).join('')}${romp('M28 92h64l-8 48q-1 5-6 5H42q-5 0-6-5z', a, 108)}${romp(blok(24, 88, 72, 14, 4), a, 120)}`],
  tube: (a, b, m, t) => [68, 160, `${romp('M4 4h60l-7 126H11z', a, 68, `${motief(m, 34, 54, 34, b)}${woord(t, 34, 98, 44, b, 13)}<path d="M0 4h68v8H0z" fill="${b}" opacity=".4"/>`)}${romp(blok(14, 128, 40, 30, 5), b, 68)}`],
  zeep: (a, b, m, t) => [118, 72, `${romp(blok(3, 6, 112, 64, 16), a, 118, `<path d="M26 0h66v80H26z" fill="${b}"/>${motief(m, 59, 29, 26, a)}${woord(t, 59, 61, 56, a, 15)}`)}`],
  sokken: (a, b) => [116, 134, [[34, 0], [0, 6]].map(([x, y]) => `<g transform="translate(${x} ${y})">${romp('M26 2h40v68q0 8 4 14q12 20-4 34q-8 8-20 8H18Q2 126 2 112q0-12 14-18q10-5 10-18z', a, 78, `<path d="M20 0h50v14H20z" fill="${b}"/><path d="M20 26h50v8H20zM20 44h50v8H20z" fill="${b}"/><path d="M0 98q18 2 18 30H0z" fill="${b}"/>`)}</g>`).join('')],
  muts: (a, b) => [132, 118, `<circle cx="66" cy="18" r="17" fill="${b}"/><path d="M66 1a17 17 0 0 1 0 34z" fill="${Z}" opacity=".14"/>${romp('M12 90V78q0-52 54-52t54 52v12z', a, 132, `<path d="M0 62l16-12 17 12 17-12 16 12 17-12 17 12 16-12 16 12" fill="none" stroke="${b}" stroke-width="7"/>`)}${romp(blok(4, 84, 124, 32, 10), b, 132, Array.from({ length: 12 }, (_, i) => `<path d="M${12 + i * 10} 84v34" stroke="${Z}" stroke-width="2" opacity=".16"/>`).join(''))}`],
  boek: (a, b, m, t) => [116, 152, `<path d="M12 142h100v8H16q-8 0-8-6z" fill="#fff6dc"/>${romp('M4 10q0-8 8-8h100v140H14q-10 0-10 6z', a, 116, `<path d="M0 0h20v160H0z" fill="${Z}" opacity=".18"/>${motief(m, 66, 54, 52, b)}${woord(t, 66, 112, 78, b, 21)}`)}`],
  kaas: (a, b) => [138, 84, `${romp('M4 46L118 6q16 12 16 36v36q0 4-4 4H8q-4 0-4-4z', a, 160, `<path d="M0 46h140v5H0z" fill="${Z}" opacity=".1"/>${[[34, 66, 8], [70, 60, 6], [98, 70, 9], [108, 34, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${Z}" opacity=".2"/>`).join('')}`)}<path d="M118 6q16 12 16 36v36q0 4-4 4h-7V40q0-20-10-32z" fill="${b}"/>`],
  worst: (a, b, _, t) => [58, 176, `<path d="M29 18Q14 0 29 2T29 18" fill="none" stroke="${Z}" stroke-width="3"/>${romp('M29 14q22 4 22 34v92q0 28-22 34q-22-6-22-34V48q0-30 22-34z', a, 58, `<g fill="${b}" opacity=".5"><circle cx="22" cy="44" r="3"/><circle cx="38" cy="52" r="3"/><circle cx="26" cy="146" r="3"/><circle cx="40" cy="138" r="3"/></g><path d="M0 72h58v48H0z" fill="${b}"/>${woord(t, 29, 101, 40, a, 13)}`)}`],
  bal: (a, b, m) => [98, 116, `<path d="M49 18Q36 2 49 2t0 16" fill="none" stroke="${Z}" stroke-width="3"/>${romp(blok(38, 14, 22, 14, 3), b, 98)}<circle cx="49" cy="70" r="45" fill="${a}"/>${motief(m, 49, 72, 52, b)}<path d="M72 31a45 45 0 0 1-46 77a50 50 0 0 0 46-77z" fill="${Z}" opacity=".16"/><ellipse cx="29" cy="50" rx="7" ry="13" transform="rotate(35 29 50)" fill="#fff" opacity=".5"/>`],
};
const ontleed = (code) => { const [v, a, b, m, t] = code.split('|'); const [w, h, d] = VORM[v](a, b, m, t); return { w, h, d, a }; };
// schaal: pixels per eenheid; zonder schaal vult de tekening zijn kader.
export const teken = (code, schaal) => {
  const { w, h, d } = ontleed(code);
  return `<svg class="ding" viewBox="0 0 ${w} ${h}" ${schaal ? `width="${(w * schaal).toFixed(1)}" height="${(h * schaal).toFixed(1)}"` : ''} aria-hidden="true">${d}</svg>`;
};
export const maat = (code) => { const { w, h } = ontleed(code); return { w, h }; };
export const kleur = (code) => code.split('|')[1];
