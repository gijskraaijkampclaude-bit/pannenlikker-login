// Alles wat valt: sneeuw over een vlak, en sneeuw die van een knop schudt.
import { $$ } from './hulp.js';

export const rustig = matchMedia('(prefers-reduced-motion:reduce)');
const wil = (a, b) => a + Math.random() * (b - a);

function valt(c) {
  const g = c.getContext('2d'), dicht = Number(c.dataset.dicht) || 1; let vlok = [], raf = 0, vorig = 0, zichtbaar = false, w = 0, z = 0;
  const maat = () => {
    w = c.width = c.clientWidth; z = c.height = c.clientHeight;
    const n = Math.min(190, Math.round(w * z / 6200 * dicht)); while (vlok.length < n) vlok.push({ x: Math.random(), y: Math.random(), d: Math.random(), f: wil(0, 6.3), z: wil(.5, 1.3) }); vlok.length = n;
  };
  const teken = (dt, nu) => {
    if (c.clientWidth !== w || c.clientHeight !== z) maat();
    g.clearRect(0, 0, w, z); g.fillStyle = '#fff';
    const wind = Math.sin(nu * .21) * 14 + Math.sin(nu * .07) * 10;
    for (const p of vlok) { // d is de diepte: dichtbij is groter, sneller en helderder
      p.y += dt * (24 + p.d * 52) / z; p.x += dt * (wind * (.4 + p.d) + Math.sin(nu * p.z + p.f) * 11) / w;
      if (p.y > 1.02) { p.y = -.03; p.x = Math.random(); } if (p.x > 1.02) p.x = -.02; else if (p.x < -.02) p.x = 1.02;
      g.globalAlpha = (.35 + p.d * .6) * Math.min(1, (1.02 - p.y) * 9); g.beginPath(); g.arc(p.x * w, p.y * z, .9 + p.d * p.d * 3.4, 0, 7); g.fill();
    }
  };
  const lus = (nu) => { raf = 0; if (!zichtbaar || rustig.matches || !c.isConnected) return; const dt = Math.min(50, nu - (vorig || nu)) / 1000; vorig = nu; teken(dt, nu / 1000); raf = requestAnimationFrame(lus); };
  // Buiten beeld staat alles stil.
  new IntersectionObserver(([e]) => { zichtbaar = e.isIntersecting; vorig = 0; if (zichtbaar && !raf) raf = requestAnimationFrame(lus); }).observe(c);
}
/** Start de sneeuw op elk nieuw <canvas class="vlokken">. */
export function laatSneeuwen(el = document) { $$('canvas.vlokken:not([data-aan])', el).forEach((c) => { c.dataset.aan = ''; valt(c); }); }

/** De sneeuw op een grote knop komt los in brokjes die elk hun eigen weg vallen. Daarna groeit het laagje weer aan. */
export function schud(k) {
  if (rustig.matches || 'kaal' in k.dataset || !k.isConnected) return;
  k.dataset.kaal = ''; const b = k.offsetWidth, hoog = k.offsetHeight;
  for (let i = 0, n = Math.round(b / 13); i < n; i++) {
    const s = document.createElement('i'), x = 16 + (b - 32) * (i + Math.random()) / n, m = wil(4, 13), opzij = (x / b - .5) * wil(10, 46), diep = hoog + wil(16, 58), draai = wil(-160, 160);
    s.className = 'brok'; s.style.cssText = `left:${x - m / 2}px;top:${wil(-6, 4)}px;width:${m}px;height:${m * wil(.7, .95)}px`; k.append(s);
    s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${opzij * .35}px,${diep * .16}px) rotate(${draai * .3}deg)`, opacity: 1, offset: .38 }, { transform: `translate(${opzij * .8}px,${diep * .66}px) rotate(${draai * .75}deg)`, opacity: 1, offset: .76 }, { transform: `translate(${opzij}px,${diep}px) rotate(${draai}deg) scale(.7)`, opacity: 0 }],
      { duration: wil(620, 1050), delay: wil(0, 190), easing: 'linear', fill: 'both' }).finished.then(() => s.remove(), () => s.remove());
  }
  setTimeout(() => { delete k.dataset.kaal; }, 1500);
}
const bij = (e) => { const k = e.target.closest?.('.knop.groot:not(.tweede)'); if (k && !k.contains(e.relatedTarget)) schud(k); };
addEventListener('pointerover', bij); addEventListener('focusin', (e) => { if (e.target.matches?.(':focus-visible')) bij(e); });

/** Laat een foto met een boogje van de ene naar de andere plek vliegen. */
export async function vlieg(van, naar) {
  if (rustig.matches || !van || !naar) return;
  const a = van.getBoundingClientRect(), b = naar.getBoundingClientRect(); if (!a.width || !b.width || b.top > innerHeight || b.bottom < 0) return;
  const k = van.cloneNode(true); k.className += ' vliegt'; k.setAttribute('aria-hidden', 'true'); k.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; document.body.append(k);
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2, s = Math.max(.12, Math.min(b.height, 70) / a.height);
  try { await k.animate([{ transform: 'none' }, { transform: `translate(${x * .5}px,${y * .5 - 70}px) scale(${(1 + s) / 2})`, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(${s})` }], { duration: 480, easing: 'cubic-bezier(.4,0,.5,1)' }).finished; } catch { /* weggeklikt */ }
  k.remove();
}
