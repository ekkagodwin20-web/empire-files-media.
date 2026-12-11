// EMPIRE FILE #16 · EXCITE: THE COMPANY THAT COULD HAVE BOUGHT GOOGLE FOR $750,000. Cut paper, no logos.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
import * as E from './ef.js';
const { P, cut, P_rr, P_poly, P_circ } = K;

/** crimson rubber stamp "NO" slamming down (p 0..1) */
function stamp(text, x, y, p, rot = -0.18, size = 170) {
  if (p <= 0) return; const s = lerp(2.2, 1, eo(clamp(p))); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 3);
  ctx.font = `700 ${size}px Caladea`; const w = ctx.measureText(text).width + 80, h = size * 1.25;
  ctx.strokeStyle = P.crimson; ctx.lineWidth = 14; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = P.crimson; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 8); ctx.restore();
}
/** a paper price tag on a string */
function tag(text, x, y, sc, rot = 0.06, crossed = 0) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-150, -10); ctx.lineTo(-230, -70); ctx.stroke();
  cut(P_poly([[-150, -70], [150, -70], [150, 70], [-150, 70], [-200, 0]]), P.edge, { shadow: 0.7, edge: 0 }); circle(-160, 0, 12, P.parchDark);
  ctx.font = '700 96px Caladea'; ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 10, 6);
  if (crossed) line([[-120, 40], [lerp(-120, 140, crossed), lerp(40, -30, crossed)]], P.crimson, 12);
  ctx.restore();
}
/** Excite HQ: a tall paper office tower (h = height) */
function tower(x, h) { cut(P_rr(x - 150, 1300 - h, 300, h, 6), P.royal, { shadow: 0.8, edge: 5 }); for (let r = 0; r < Math.floor((h - 60) / 90); r++) for (let c = 0; c < 3; c++) { rr(x - 110 + c * 80, 1300 - h + 40 + r * 90, 50, 56, 4); ctx.fillStyle = '#E9DCBC'; ctx.fill(); } }
/** the "search engine": a paper box with a search bar on it; lid 0 shut .. 1 open */
function engine(x, y, s, lid = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-170, -200, 340, 200, 8), '#B68A5C', { shadow: 0.8, edge: 5 });
  cut(P_rr(-130, -140, 260, 50, 25), P.edge, { shadow: 0.2, edge: 3 }); circle(95, -115, 14, P.ink);
  ctx.save(); ctx.translate(-170, -200); ctx.rotate(-lid * 1.9); cut(P_rr(0, -14, 340, 28, 6), '#9C6B48', { shadow: 0.5, edge: 4 }); ctx.restore();
  ctx.restore();
}
function students(x, y, h, o = {}) { K.figure({ x: x - 120, y, h, role: 'worker', walk: o.walk, arm: o.arm ?? 40 }); K.figure({ x: x + 120, y, h, role: 'scholar', walk: o.walk != null ? o.walk + 1.5 : null, arm: o.arm ?? 40, dir: -1 }); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const at = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 0 · 1999: two students carry their search engine to Excite
  { const tw = Wd('two', 0), ex = Wd('excite', 0);
    add({ id: 'S00', at: 0, cam: [540, 1000], zoom: 0.08, note: '1999 ribbon; two students carry the search-engine box toward EXCITE', draw(lt, d, t) {
      E.day(1); E.floor();
      K.ribbon('1999', 540, 450, eob(seg(lt, 0.15, 0.55)) * (1 - eo(seg(lt, tw + 0.6, tw + 0.9))));
      { const p = eio(seg(lt, 0.2, d)); const x = lerp(170, 380, p); students(x, 1300, 470, { walk: lt * 9, arm: 150 }); engine(x, 830, 0.7); }
      if (lt > ex - 0.4) { tower(880, 520 * eo(seg(lt, ex - 0.4, ex + 0.1))); K.slip('EXCITE', 880, 700, eob(seg(lt, ex, ex + 0.3)), 0.03, 60); }
    } });
    cue(0.1, 'whoosh'); cue(0.25, 'pop', { gain: 0.6 }); cue(tw, 'slide', { dur: 1.2, gain: 0.5 }); cue(ex, 'pop'); }

  // 1 · one of the biggest sites on the web … for $1 million
  { const st = at(1), bg = Wd('biggest', 1) - st, ml = Wd('million', 1) - st;
    add({ id: 'S01', at: st, cam: [540, 980], zoom: 0.08, note: 'the Excite tower grows huge; a $1M price tag on the box', draw(lt, d, t) {
      E.day(2); E.floor();
      tower(820, 520 + 380 * eo(seg(lt, bg - 0.2, bg + 0.6))); K.slip('EXCITE', 820, 1300 - (520 + 380 * eo(seg(lt, bg - 0.2, bg + 0.6))) + 60, 1, 0.03, 56);
      students(330, 1300, 470, { arm: 150 }); engine(330, 830, 0.7);
      tag('$1M', 360, 560, lt > ml ? eob(seg(lt, ml, ml + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + bg, 'slide', { dur: 0.6 }); cue(st + ml, 'pop'); }

  // 2 · Excite said no (stamp)
  { const st = at(2), no = Wd('no', 2) - st;
    add({ id: 'S02', at: st, cam: [540, 980], zoom: 0.06, note: 'NO stamp slams over the $1M tag', draw(lt, d, t) {
      E.day(3); E.floor(); tower(820, 900); students(330, 1300, 470, { arm: 150 }); engine(330, 830, 0.7); tag('$1M', 360, 560, 1);
      stamp('NO', 540, 760, seg(lt, no - 0.1, no + 0.12));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + no, 'slam'); }

  // 3 · the price dropped to $750,000
  { const st = at(3), dr = Wd('dropped', 3) - st, sv = Wd('seven', 3) - st;
    add({ id: 'S03', at: st, cam: [540, 960], zoom: 0.1, note: '$1M tag gets crossed out and drops; $750K tag pops', draw(lt, d, t) {
      E.day(4); E.floor(); students(330, 1300, 470, { arm: 150 }); engine(330, 830, 0.7);
      const fall = eio(seg(lt, dr, dr + 0.6)); ctx.save(); ctx.translate(-fall * 700, -fall * 150); ctx.globalAlpha = 1 - fall; tag('$1M', 360, 560, 1, 0.06 + fall * 0.5, eo(seg(lt, dr - 0.3, dr))); ctx.restore();
      tag('$750K', 600, 560, lt > sv ? eob(seg(lt, sv, sv + 0.35)) : 0, -0.05);
    } });
    cue(st, 'whoosh'); cue(st + dr - 0.25, 'zip', { gain: 0.6 }); cue(st + dr, 'slide', { dur: 0.5 }); cue(st + sv, 'pop'); }

  // 4 · Excite said no again (bigger stamp, students slump)
  { const st = at(4), no = Wd('no', 4) - st;
    add({ id: 'S04', at: st, cam: [540, 980], zoom: 0.06, note: 'second NO stamp over the $750K tag; students drop their arms', draw(lt, d, t) {
      E.day(5); E.floor(); tower(820, 900); students(330, 1300, 470, { arm: lt > no ? 120 : 150 }); engine(330, 830, 0.7); tag('$750K', 420, 560, 1, -0.05);
      stamp('NO', 560, 760, seg(lt, no - 0.1, no + 0.12), 0.14, 200);
      if (lt > no + 0.3) K.slip('AGAIN', 760, 470, eob(seg(lt, no + 0.3, no + 0.6)), 0.06, 56);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + no, 'slam'); cue(st + no + 0.3, 'pop', { gain: 0.6 }); }

  // 5 · the students were Larry Page and Sergey Brin
  { const st = at(5), lp = Wd('larry', 5) - st, sb = Wd('sergey', 5) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.1, note: 'close on the two students; name slips pop on their names', draw(lt, d, t) {
      E.day(6); E.floor();
      K.figure({ x: 330, y: 1300, h: 640, role: 'worker', arm: 10 }); K.figure({ x: 750, y: 1300, h: 640, role: 'scholar', dir: -1, arm: 10 });
      K.slip('LARRY PAGE', 330, 520, lt > lp ? eob(seg(lt, lp, lp + 0.3)) : 0, -0.04, 54);
      K.slip('SERGEY BRIN', 750, 520, lt > sb ? eob(seg(lt, sb, sb + 0.3)) : 0, 0.04, 54);
    } });
    cue(st, 'whoosh'); cue(st + lp, 'pop'); cue(st + sb, 'pop'); }

  // 6 · and the search engine was Google (box opens, slip rises)
  { const st = at(6), go = Wd('google', 6) - st;
    add({ id: 'S06', at: st, cam: [540, 1050], zoom: 0.14, note: 'the box flips open; GOOGLE slip rises out with a sparkle', draw(lt, d, t) {
      E.day(7); E.floor();
      engine(540, 1300, 1.4, eob(seg(lt, go - 0.5, go - 0.1)));
      if (lt > go - 0.15) { const p = eob(seg(lt, go - 0.15, go + 0.3)); ctx.save(); ctx.globalAlpha = 0.3 * p; circle(540, 760, 260 * p, '#F2C14E'); ctx.restore(); K.slip('GOOGLE', 540, lerp(1050, 760, p), p, -0.03, 96); }
    } });
    cue(st, 'whoosh'); cue(st + go - 0.45, 'slide', { dur: 0.3, gain: 0.5 }); cue(st + go, 'sparkle', { dur: 1.1 }); }

  // 7 · today Google is worth trillions
  { const st = at(7), tr = Wd('trillions', 7) - st;
    add({ id: 'S07', at: st, cam: [540, 980], zoom: 0.1, note: 'TODAY ribbon; tiny EXCITE bar, towering GOOGLE bar; TRILLIONS', draw(lt, d, t) {
      E.day(8); E.floor();
      K.ribbon('TODAY', 540, 450, eob(seg(lt, 0.05, 0.4)), 70);
      cut(P_rr(220, 1240, 220, 60, 6), P.stoneDark, { shadow: 0.6, edge: 4 }); K.label('EXCITE', 330, 1200, 40, P.ink);
      const h = 120 + 480 * eo(seg(lt, 0.2, tr + 0.3)); cut(P_rr(620, 1300 - h, 240, h, 6), P.crimson, { shadow: 0.7, edge: 4 }); K.label('GOOGLE', 740, 1250, 40, P.edge);
      E.big('TRILLIONS', 540, 600, 120, P.crimson, lt > tr ? eob(seg(lt, tr, tr + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1 }); cue(st + tr, 'sparkle', { dur: 1 }); cue(st + tr, 'thud'); }

  // 8 · A or B
  { const st = at(8), oa = Wd('option', 8) - st, ob = Wd('option', 9) - st;
    add({ id: 'S08', at: st, cam: [540, 960], zoom: 0.05, note: 'the box + EXCITE + ?; then A/B cards', draw(lt, d, t) {
      E.day(9); E.floor();
      const pre = 1 - eo(seg(lt, oa - 0.35, oa - 0.05));
      if (pre > 0) { ctx.save(); ctx.globalAlpha = pre; engine(330, 1300, 0.9); tower(800, 560); K.slip('EXCITE', 800, 820, 1, 0.03, 50); E.big('?', 540, 600, 200, P.crimson, eob(seg(lt, 0.3, 0.65))); ctx.restore(); }
      E.abCards('WORST NO\nIN TECH', 'A FAIR\nCALL', eob(seg(lt, oa - 0.1, oa + 0.25)), eob(seg(lt, ob - 0.1, ob + 0.25)));
      K.slip('COMMENT A OR B', 540, 1180, eob(seg(lt, ob + 0.5, ob + 0.8)), -0.02, 50);
    } });
    cue(st, 'whoosh'); cue(st + oa, 'pop'); cue(st + ob, 'pop'); }

  return { shots: S, cues: CUES };
}
