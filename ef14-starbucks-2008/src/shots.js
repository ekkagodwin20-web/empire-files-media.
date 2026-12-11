// EMPIRE FILE #14 · STARBUCKS: THE NIGHT IT SHUT 7,100 STORES TO SAVE ITSELF. Cut paper, no logos.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
import * as E from './ef.js';
const { P, cut, P_rr, P_poly, P_circ } = K;

// store dots inside the US outline (computed once)
let DOTS = null;
function dots() {
  if (DOTS) return DOTS; DOTS = []; K.P_poly(E.US)();
  for (let i = 0; DOTS.length < 90 && i < 2000; i++) { const x = 130 + rnd(i * 3 + 1) * 800, y = 530 + rnd(i * 3 + 2) * 520; if (ctx.isPointInPath(x, y)) DOTS.push([x, y]); }
  return DOTS;
}
/** the US map; light(x) returns 0..1 brightness for a dot at x */
function usMap(nightA, light) {
  cut(P_poly(E.US), nightA > 0.5 ? '#4A5070' : P.land, { shadow: 0.8, edge: 5 });
  for (const [x, y] of dots()) { const l = light(x, y); circle(x, y, 9, l > 0.05 ? `rgba(242,190,90,${0.35 + 0.65 * l})` : '#2A2420'); }
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const at = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 0 · 2008: Starbucks in trouble (a wobbling cup)
  { const sb = Wd('starbucks', 0), tr = Wd('trouble', 0);
    add({ id: 'S00', at: 0, cam: [540, 1000], zoom: 0.08, note: '2008 ribbon; a coffee cup; STARBUCKS slip; cup wobbles on trouble', draw(lt, d, t) {
      E.day(1); E.floor();
      K.ribbon('2008', 540, 450, eob(seg(lt, 0.15, 0.55)));
      const wob = lt > tr ? Math.sin((lt - tr) * 18) * 0.08 * (1 - clamp((lt - tr) / 1.2)) : 0;
      ctx.save(); ctx.translate(540, 1290); ctx.rotate(wob); E.cup(0, 0, 1.05, t); ctx.restore();
      K.slip('STARBUCKS', 540, 760, lt > sb ? eob(seg(lt, sb, sb + 0.3)) : 0, -0.03, 60);
    } });
    cue(0.1, 'whoosh'); cue(0.25, 'pop', { gain: 0.6 }); cue(sb, 'pop'); cue(tr, 'boing', { gain: 0.5 }); }

  // 1 · customers leaving, stock falling
  { const st = at(1), sk = Wd('stock', 1) - st;
    add({ id: 'S01', at: st, cam: [540, 1000], zoom: 0.08, note: 'customers walk off; crimson stock line falls', draw(lt, d, t) {
      E.day(2); E.floor();
      for (let i = 0; i < 3; i++) { const x = 300 + i * 150 + lt * 260; if (x < 1250) K.figure({ x, y: 1300, h: 420, role: ['merchant', 'worker', 'scholar'][i], walk: lt * 9 + i }); }
      if (lt > sk - 0.2) { const p = eio(seg(lt, sk - 0.2, d - 0.2)); cut(P_rr(130, 440, 820, 560, 8), P.edge, { shadow: 0.7, edge: 0 }); K.label('STOCK', 260, 490, 40); E.stock([[180, 560], [330, 610], [460, 590], [600, 720], [740, 820], [900, 940]], p); }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1, gain: 0.5 }); cue(st + sk, 'pop'); cue(st + sk + 0.4, 'thud', { gain: 0.6 }); }

  // 2 · Howard Schultz came back as boss
  { const st = at(2), hs = Wd('howard', 2) - st, bk = Wd('back', 2) - st;
    add({ id: 'S02', at: st, cam: [540, 1000], zoom: 0.1, note: 'a door opens, Schultz walks back in; BACK ribbon', draw(lt, d, t) {
      E.day(3); E.floor();
      const op = eo(seg(lt, 0.1, 0.5));
      cut(P_rr(620, 700, 300, 600, 6), '#3E2C1E', { shadow: 0.6, edge: 5 });
      ctx.save(); ctx.translate(620, 700); ctx.scale(1 - 0.75 * op, 1); cut(P_rr(0, 0, 300, 600, 6), '#4F6D4A', { shadow: 0.6, edge: 4 }); ctx.restore();
      K.figure({ x: lerp(770, 430, eio(seg(lt, 0.4, 1.6))), y: 1300, h: 600, role: 'scholar', walk: lt < 1.6 ? lt * 8 : 0, dir: -1, arm: lt > bk ? 60 : 5 });
      K.slip('HOWARD SCHULTZ', 420, 520, lt > hs ? eob(seg(lt, hs, hs + 0.3)) : 0, -0.03, 52);
      if (lt > bk) K.ribbon('BACK AS BOSS', 540, 700, eob(seg(lt, bk, bk + 0.35)), 64);
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'slide', { dur: 0.4, gain: 0.5 }); cue(st + hs, 'pop'); cue(st + bk, 'pop'); }

  // 3 · one February evening, he shut ~7,100 stores (night map, lights go out in a wave)
  { const st = at(3), ev = Wd('evening', 3) - st, sh = Wd('shut', 3) - st, sv = Wd('seven', 3) - st;
    add({ id: 'S03', at: st, cam: [540, 820], zoom: 0.08, note: 'night: US map full of lit stores; they go dark east to west; 7,100', draw(lt, d, t) {
      const nt = eo(seg(lt, ev - 0.3, ev + 0.2)); E.day(4); ctx.save(); ctx.globalAlpha = 0.86 * nt; ctx.fillStyle = E.NIGHT; ctx.fillRect(-300, 330, W + 600, H); ctx.restore();
      K.ribbon('FEB 26', 540, 420, eob(seg(lt, ev - 0.2, ev + 0.2)), 70);
      const wave = seg(lt, sh, sh + 2.2);
      usMap(nt, (x) => (wave <= 0 ? 1 : (1 - x / 1000) > wave * 1.1 ? 1 : 0));
      E.floor(nt > 0.5 ? '#3B3446' : P.sepia);
      E.big('7,100', 540, 1180, 150, P.crimson, lt > sv ? eob(seg(lt, sv, sv + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + ev, 'pop', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(st + sh + i * 0.35, 'tock', { gain: 0.5 }); cue(st + sv, 'thud'); }

  // 4 · Why? to teach 135,000 baristas espresso again
  { const st = at(4), wy = Wd('why', 4) - st, ba = Wd('baristas', 4) - st, es = Wd('espresso', 4) - st;
    add({ id: 'S04', at: st, cam: [540, 1000], zoom: 0.08, note: 'WHY?, then rows of baristas; 135,000; an espresso cup', draw(lt, d, t) {
      E.day(5); E.floor();
      if (lt < ba - 0.6) E.big('WHY?', 540, 820, 220, P.crimson, eob(seg(lt, wy, wy + 0.3)));
      else {
        for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const k = r * 6 + c, p = eob(seg(lt, ba - 0.6 + k * 0.04, ba - 0.3 + k * 0.04)); if (p > 0) { ctx.save(); ctx.translate(0, (1 - p) * 200); K.figure({ x: 130 + c * 165 + (r % 2) * 40, y: 1300 - r * 150, h: 260, role: 'worker', arm: lt > es ? 50 + Math.sin(lt * 8 + k) * 15 : 5 }); ctx.restore(); } }
        K.slip('135,000 BARISTAS', 540, 520, eob(seg(lt, ba - 0.2, ba + 0.1)), -0.03, 60);
        if (lt > es) { cut(P_rr(450, 640, 180, 130, 20), P.edge, { shadow: 0.7, edge: 4 }); cut(P_rr(470, 655, 140, 30, 10), '#5A3A24', { shadow: 0, edge: 0 }); }
      }
    } });
    cue(st, 'whoosh'); cue(st + wy, 'pop'); cue(st + ba - 0.5, 'slide', { dur: 0.8 }); cue(st + es, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  // 5 · critics laughed, but it came back bigger than ever
  { const st = at(5), bu = Wd('but', 5) - st, bg = Wd('bigger', 5) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.08, note: 'critics laughing; then the stock line climbs; BIGGER ribbon', draw(lt, d, t) {
      E.day(6); E.floor();
      if (lt < bu + 0.1) { for (let i = 0; i < 3; i++) { const bob = Math.abs(Math.sin(lt * 10 + i)) * 20; K.figure({ x: 250 + i * 290, y: 1300 - bob, h: 520, role: 'merchant', arm: 80 + bob }); } K.slip('HA HA', 540, 560, eob(seg(lt, 0.05, 0.3)), 0.05, 64); }
      else { cut(P_rr(130, 440, 820, 600, 8), P.edge, { shadow: 0.7, edge: 0 }); K.label('STOCK', 260, 490, 40); E.stock([[180, 940], [330, 880], [470, 900], [620, 760], [780, 640], [910, 520]], eio(seg(lt, bu, d - 0.2))); if (lt > bg) K.ribbon('BIGGER', 540, 1150, eob(seg(lt, bg, bg + 0.35)), 70); }
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'boing', { gain: 0.4 }); cue(st + bu, 'whoosh'); cue(st + bg, 'sparkle', { dur: 1 }); }

  // 6 · A or B
  { const st = at(6), oa = Wd('option', 6) - st, ob = Wd('option', 7) - st;
    add({ id: 'S06', at: st, cam: [540, 960], zoom: 0.05, note: 'cup + ?; then A/B cards', draw(lt, d, t) {
      E.day(7); E.floor();
      const pre = 1 - eo(seg(lt, oa - 0.35, oa - 0.05));
      if (pre > 0) { ctx.save(); ctx.globalAlpha = pre; E.cup(540, 1290, 1.1, t); E.big('?', 540, 640, 200, P.crimson, eob(seg(lt, 0.3, 0.65))); ctx.restore(); }
      E.abCards('GENIUS\nRESET', 'EXPENSIVE\nSTUNT', eob(seg(lt, oa - 0.1, oa + 0.25)), eob(seg(lt, ob - 0.1, ob + 0.25)));
      K.slip('COMMENT A OR B', 540, 1180, eob(seg(lt, ob + 0.5, ob + 0.8)), -0.02, 50);
    } });
    cue(st, 'whoosh'); cue(st + oa, 'pop'); cue(st + ob, 'pop'); }

  return { shots: S, cues: CUES };
}
