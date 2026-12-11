// Empire Files additions to the Paper Atlas kit: series header, floor, money, products, A/B cards.
// No brand logos: companies are named on paper slips, products are generic cut-paper shapes.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eob, rnd, rr, circle, line } from './core/lib.js';
import * as K from './core/kit.js';
const { P, cut, P_rr, P_poly, P_circ } = K;
const SERIF = 'Caladea';
export const NIGHT = '#2F3550';
export const FLOOR_Y = 1300;

/** series header: gold tag + crimson question (drawn outside the camera, every frame) */
export function header(tag, q, a = 1) {
  if (!tag || a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = `700 46px ${SERIF}`; ctx.letterSpacing = '5px';
  const w = ctx.measureText(tag).width + 70;
  cut(P_rr(540 - w / 2, 120, w, 84, 4), P.gold, { shadow: 0.6, edge: 4 });
  ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tag, 540, 166);
  if (q) { ctx.font = `700 58px ${SERIF}`; ctx.fillStyle = P.crimson; ctx.fillText(q, 540, 268); }
  ctx.letterSpacing = '0px'; ctx.restore();
}
export function day(seed = 1) { K.parchment(seed); }
export function night(seed = 1) { K.parchment(seed); ctx.save(); ctx.globalAlpha = 0.86; ctx.fillStyle = NIGHT; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); for (let i = 0; i < 26; i++) circle(rnd(i + seed) * W, 380 + rnd(i + 40 + seed) * 700, 3 + rnd(i) * 3, '#E9DCBC'); }
/** the brown ground band the captions sit on */
export function floor(c = P.sepia) { cut(P_rr(-300, FLOOR_Y, W + 600, 900, 0), c, { shadow: 0.6, edge: 0 }); }
export function wash(c, a) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }

/** a stack of paper banknotes; n bills; pop 0..1 */
export function money(x, y, n, s = 1, pop = 1) {
  if (pop <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * pop, s * pop);
  for (let i = 0; i < n; i++) { const dx = (rnd(i + 3) - 0.5) * 16; cut(P_rr(-120 + dx, -i * 22 - 50, 240, 50, 5), i % 2 ? '#7E9B6A' : '#8DAA78', { shadow: 0.4, edge: 3 }); circle(dx, -i * 22 - 25, 14, '#5F7A4E'); }
  ctx.restore();
}
/** big serif number / word, ink or crimson, with a pop */
export function big(text, x, y, size = 150, color = P.crimson, sc = 1) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = size * 0.12; ctx.strokeStyle = P.edge; ctx.lineJoin = 'round'; ctx.strokeText(text, 0, 0); ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore();
}
/** two answer cards A / B */
export function abCards(a, b, pa, pb) {
  const card = (k, txt, x, p, rot) => { if (p <= 0) return; ctx.save(); ctx.translate(x, 860); ctx.rotate(rot); ctx.scale(p, p);
    cut(P_rr(-205, -230, 410, 460, 10), P.edge, { shadow: 0.9, edge: 0 }); cut(P_circ(0, -105, 78), k === 'A' ? P.crimson : P.royal, { shadow: 0.4, edge: 4 });
    ctx.font = `700 104px ${SERIF}`; ctx.fillStyle = P.edge; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(k, 0, -98);
    ctx.font = `700 54px ${SERIF}`; ctx.fillStyle = P.ink; txt.split('\n').forEach((l, i) => ctx.fillText(l, 0, 50 + i * 66)); ctx.restore(); };
  card('A', a, 290, pa, -0.04); card('B', b, 790, pb, 0.04);
}
/** crimson stock line through pts, drawn to p */
export function stock(pts, p) { K.dashedRoute(pts, p); }

/** a basketball player cut-out: tank jersey with a number, shorts; dir ±1, arm raise deg, walk phase */
export function player(o) {
  const h = o.h || 640, s = h / 640, d = o.dir || 1, wk = o.walk != null ? Math.sin(o.walk) : 0, col = o.col || P.crimson;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * d, s);
  for (const k of [-1, 1]) cut(P_poly([[k * 24 - 18, -230], [k * 24 + 18, -230], [k * 24 + 15 + k * wk * 30, 0], [k * 24 - 15 + k * wk * 30, 0]]), '#6B4A33', { shadow: 0.6, edge: 4 });
  cut(() => { ctx.beginPath(); ctx.save(); ctx.translate(-50, -440); ctx.rotate((10 - wk * 18) * Math.PI / 180); ctx.roundRect(-18, 0, 36, 210, 18); ctx.restore(); }, '#6B4A33', { shadow: 0.5, edge: 4 });
  cut(P_rr(-80, -300, 160, 110, 20), P.ink);
  cut(P_poly([[-62, -470], [-30, -470], [0, -440], [30, -470], [62, -470], [80, -290], [-80, -290]]), col);
  ctx.font = `700 90px ${SERIF}`; ctx.fillStyle = P.edge; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.save(); ctx.scale(d, 1); ctx.fillText(o.num || '23', 0, -380); ctx.restore();
  cut(P_circ(0, -535, 62), '#6B4A33');
  cut(() => { ctx.beginPath(); ctx.save(); ctx.translate(50, -440); ctx.rotate((-(o.arm || 0) - 10 + wk * 18) * Math.PI / 180); ctx.roundRect(-18, 0, 36, 210, 18); ctx.restore(); }, '#6B4A33', { shadow: 0.5, edge: 4 });
  ctx.restore();
}
/** a cardboard box with a name slip; lid 0 open .. 1 shut */
export function box(x, y, s, lbl, lid = 0, col = '#B68A5C') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-180, -240, 360, 240, 6), col, { shadow: 0.8, edge: 5 });
  ctx.save(); ctx.translate(-180, -240); ctx.rotate(-(1 - lid) * 1.9); cut(P_rr(0, -14, 360, 28, 6), '#9C6B48', { shadow: 0.5, edge: 4 }); ctx.restore();
  ctx.restore(); if (lbl) K.slip(lbl, x, y - 120 * s, 1, -0.02, 46);
}

// ── products (generic cut paper) ──
export function ball(x, y, r, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); cut(P_circ(0, 0, r), '#D9773A', { shadow: 0.6, edge: 4 }); ctx.strokeStyle = P.ink; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.moveTo(-r * 0.7, -r * 0.7); ctx.quadraticCurveTo(0, 0, -r * 0.7, r * 0.7); ctx.moveTo(r * 0.7, -r * 0.7); ctx.quadraticCurveTo(0, 0, r * 0.7, r * 0.7); ctx.stroke(); ctx.restore(); }
/** a high-top sneaker, red / black / white, facing right */
export function shoe(x, y, s = 1, pop = 1) {
  if (pop <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * pop, s * pop);
  cut(P_poly([[-230, 0], [-230, -260], [-120, -290], [-60, -150], [120, -110], [230, -60], [240, 0]]), '#B8322D', { shadow: 0.8, edge: 5 });
  cut(P_poly([[-230, -260], [-120, -290], [-90, -210], [-230, -190]]), '#1F1A1A', { shadow: 0.3, edge: 4 });
  cut(P_poly([[-60, -150], [120, -110], [150, -60], [-80, -70]]), P.edge, { shadow: 0.3, edge: 3 });
  cut(P_rr(-250, -10, 500, 46, 18), P.edge, { shadow: 0.5, edge: 3 });
  for (let i = 0; i < 4; i++) line([[-150 + i * 30, -250 + i * 35], [-100 + i * 30, -255 + i * 35]], P.edge, 8);
  ctx.restore();
}
/** a game console box with a slot; label on top */
export function consoleBox(x, y, s, col, lbl, disc = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-200, -120, 400, 120, 18), col, { shadow: 0.8, edge: 5 }); cut(P_rr(-150, -95, 300, 24, 8), '#2A2420', { shadow: 0, edge: 2 });
  circle(140, -40, 14, P.crimson); circle(100, -40, 14, P.gold);
  if (disc > 0) { ctx.save(); ctx.translate(0, -100 - 140 * disc); cut(P_circ(0, 0, 110), '#D8DCE0', { shadow: 0.6, edge: 4 }); circle(0, 0, 22, col); ctx.restore(); }
  ctx.restore(); if (lbl) K.slip(lbl, x, y - 260 * s, 1, 0.02, 48);
}
/** a coffee cup with sleeve and steam */
export function cup(x, y, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-110, -330], [110, -330], [85, 0], [-85, 0]]), P.edge, { shadow: 0.8, edge: 5 });
  cut(P_poly([[-102, -230], [102, -230], [94, -120], [-94, -120]]), P.sepia, { shadow: 0.3, edge: 3 });
  cut(P_rr(-125, -370, 250, 50, 12), '#4F6D4A', { shadow: 0.5, edge: 4 });
  ctx.strokeStyle = 'rgba(247,239,220,0.8)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const sx = -50 + i * 50; ctx.beginPath(); ctx.moveTo(sx, -400); ctx.bezierCurveTo(sx + 30 * Math.sin(t * 3 + i), -460, sx - 30 * Math.sin(t * 3 + i), -520, sx, -580); ctx.stroke(); }
  ctx.restore();
}
/** a tiny shopfront with a light that can be on (1) or off (0) */
export function store(x, y, s, on) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-60, -100, 120, 100, 4), '#A37A55', { shadow: 0.5, edge: 3 }); cut(P_rr(-70, -122, 140, 28, 6), '#4F6D4A', { shadow: 0.3, edge: 3 });
  rr(-40, -78, 80, 50, 3); ctx.fillStyle = on ? `rgba(242,190,90,${0.5 + 0.5 * on})` : '#2A2420'; ctx.fill(); ctx.restore();
}
/** an early desktop computer: screen with paper windows, keyboard, mouse; cursor at p 0..1 */
export function computer(x, y, s, p = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-200, -560, 400, 470, 16), '#D9CFB8', { shadow: 0.8, edge: 5 }); cut(P_rr(-165, -525, 330, 380, 8), '#F4EEDD', { shadow: 0, edge: 0 });
  cut(P_rr(-140, -500, 190, 140, 4), P.edge, { shadow: 0.4, edge: 2 }); rr(-140, -500, 190, 24, 4); ctx.fillStyle = P.ink; ctx.fill();
  cut(P_rr(-40, -420, 180, 150, 4), P.edge, { shadow: 0.4, edge: 2 }); rr(-40, -420, 180, 24, 4); ctx.fillStyle = P.crimson; ctx.fill();
  for (let i = 0; i < 3; i++) { rr(-150 + i * 50, -250, 34, 34, 6); ctx.fillStyle = [P.gold, P.royal, P.green][i]; ctx.fill(); }
  // cursor
  const cx = lerp(-100, 80, p), cy = lerp(-200, -330, p); ctx.save(); ctx.translate(cx, cy); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 46); ctx.lineTo(12, 34); ctx.lineTo(24, 56); ctx.lineTo(32, 52); ctx.lineTo(20, 30); ctx.lineTo(36, 30); ctx.closePath(); ctx.fillStyle = P.ink; ctx.fill(); ctx.restore();
  cut(P_rr(-200, -70, 330, 60, 8), '#CFC4AA', { shadow: 0.6, edge: 4 });
  // mouse with cord
  const mx = 210 + Math.sin(t * 2) * 10 * p; ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(130, -40); ctx.quadraticCurveTo(170, -110, mx, -70); ctx.stroke();
  cut(() => { ctx.beginPath(); ctx.ellipse(mx, -40, 34, 50, 0, 0, TAU); }, '#E9E1CC', { shadow: 0.6, edge: 3 });
  ctx.restore();
}
/** an office copier pushing out sheets */
export function copier(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-230, -300, 460, 300, 12), '#C9C0AA', { shadow: 0.8, edge: 5 }); cut(P_rr(-250, -340, 500, 50, 10), '#B0A68E', { shadow: 0.4, edge: 4 });
  rr(-150, -220, 120, 30, 6); ctx.fillStyle = P.ink; ctx.fill(); circle(120, -200, 14, P.green);
  for (let i = 0; i < 4; i++) { const ph = ((t * 0.9 + i / 4) % 1); ctx.save(); ctx.translate(250 + ph * 200, -150 + ph * ph * 120); ctx.rotate(ph * 0.6); cut(P_rr(-70, -45, 140, 90, 3), P.edge, { shadow: 0.4, edge: 2 }); ctx.restore(); }
  ctx.restore();
}
/** a rough paper outline of the continental USA, centred near (540, 800) */
export const US = [[140, 640], [260, 600], [420, 610], [600, 620], [700, 600], [780, 560], [860, 520], [920, 560], [900, 640], [860, 700], [880, 780], [830, 860], [800, 960], [770, 1000], [720, 950], [620, 960], [540, 1010], [460, 1060], [400, 980], [300, 960], [220, 900], [160, 840], [120, 760]];

// ── added with #16 (Excite/Google) ──
/** crimson rubber stamp "NO" slamming down (p 0..1) */
export function stamp(text, x, y, p, rot = -0.18, size = 170) {
  if (p <= 0) return; const s = lerp(2.2, 1, eo(clamp(p))); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 3);
  ctx.font = `700 ${size}px Caladea`; const w = ctx.measureText(text).width + 80, h = size * 1.25;
  ctx.strokeStyle = P.crimson; ctx.lineWidth = 14; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = P.crimson; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 8); ctx.restore();
}
/** a paper price tag on a string */
export function tag(text, x, y, sc, rot = 0.06, crossed = 0) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-150, -10); ctx.lineTo(-230, -70); ctx.stroke();
  cut(P_poly([[-150, -70], [150, -70], [150, 70], [-150, 70], [-200, 0]]), P.edge, { shadow: 0.7, edge: 0 }); circle(-160, 0, 12, P.parchDark);
  ctx.font = '700 96px Caladea'; ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 10, 6);
  if (crossed) line([[-120, 40], [lerp(-120, 140, crossed), lerp(40, -30, crossed)]], P.crimson, 12);
  ctx.restore();
}
/** a tall paper office tower (h = height) */
export function tower(x, h) { cut(P_rr(x - 150, 1300 - h, 300, h, 6), P.royal, { shadow: 0.8, edge: 5 }); for (let r = 0; r < Math.floor((h - 60) / 90); r++) for (let c = 0; c < 3; c++) { rr(x - 110 + c * 80, 1300 - h + 40 + r * 90, 50, 56, 4); ctx.fillStyle = '#E9DCBC'; ctx.fill(); } }
