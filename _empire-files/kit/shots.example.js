// EMPIRE FILE #15 · XEROX: THE COPIER COMPANY THAT SHOWED APPLE THE FUTURE. Cut paper, no logos.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
import * as E from './ef.js';
const { P, cut, P_rr, P_poly, P_circ } = K;

function bulb(x, y, s, on) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (on) { ctx.save(); ctx.globalAlpha = 0.35 * on; circle(0, 0, 150, '#F2C14E'); ctx.restore(); } cut(P_circ(0, 0, 80), on ? '#F2C14E' : P.edge, { shadow: 0.6, edge: 4 }); cut(P_rr(-36, 70, 72, 60, 8), P.stoneDark, { shadow: 0.4, edge: 3 }); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const at = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 0 · 1979: Xerox had a computer
  { const xr = Wd('xerox', 0), cp = Wd('computer', 0);
    add({ id: 'S00', at: 0, cam: [540, 1000], zoom: 0.08, note: '1979 ribbon; XEROX slip; a computer slides onto the desk', draw(lt, d, t) {
      E.day(1); E.floor('#7A5A40');
      K.ribbon('1979', 540, 450, eob(seg(lt, 0.15, 0.55)));
      const slideCopier = eio(seg(lt, cp - 0.3, cp + 0.2));
      { const p = eob(seg(lt, 0.4, 0.8)); ctx.save(); ctx.translate(lerp(540, 260, slideCopier), 1300); ctx.scale(p * lerp(1, 0.7, slideCopier), p * lerp(1, 0.7, slideCopier)); E.copier(0, 0, 1, lt); ctx.restore(); }
      K.slip('XEROX', lerp(540, 260, slideCopier), lerp(760, 880, slideCopier), lt > xr ? eob(seg(lt, xr, xr + 0.3)) : 0, -0.03, 64);
      if (lt > cp - 0.3) { const p = eo(seg(lt, cp - 0.3, cp + 0.2)); E.computer(lerp(1400, 760, p), 1300, 0.8, 0, t); }
    } });
    cue(0.1, 'whoosh'); cue(0.25, 'pop', { gain: 0.6 }); cue(xr, 'pop'); cue(cp - 0.25, 'slide', { dur: 0.5 }); }

  // 1 · windows, icons and a mouse (close-up; cursor moves on "mouse")
  { const st = at(1), wi = Wd('windows', 1) - st, ic = Wd('icons', 1) - st, ms = Wd('mouse', 1) - st;
    add({ id: 'S01', at: st, cam: [540, 960], zoom: 0.12, note: 'close-up on the screen; slips WINDOWS, ICONS, MOUSE; cursor moves', draw(lt, d, t) {
      E.day(2); E.floor('#7A5A40');
      E.computer(540, 1320, 1.55, eio(seg(lt, ms, d)), t);
      if (lt > wi) K.slip('WINDOWS', 260, 470, eob(seg(lt, wi, wi + 0.3)), -0.05, 50);
      if (lt > ic) K.slip('ICONS', 820, 470, eob(seg(lt, ic, ic + 0.3)), 0.05, 50);
      if (lt > ms) K.slip('MOUSE', 900, 1060, eob(seg(lt, ms, ms + 0.3)), 0.04, 50);
    } });
    cue(st, 'whoosh'); cue(st + wi, 'pop'); cue(st + ic, 'pop'); cue(st + ms, 'pop'); cue(st + ms + 0.2, 'tock', { gain: 0.6 }); }

  // 2 · then Steve Jobs came to see it
  { const st = at(2), sj = Wd('steve', 2) - st, se = Wd('see', 2) - st;
    add({ id: 'S02', at: st, cam: [540, 1000], zoom: 0.08, note: 'the visitor walks into the lab to look at the computer', draw(lt, d, t) {
      E.day(3); E.floor('#7A5A40');
      E.computer(760, 1300, 0.8, 0.3, t);
      K.figure({ x: 960, y: 1300, h: 520, role: 'scholar', dir: -1 });
      const x = lerp(-100, 420, eio(seg(lt, 0, se + 0.2)));
      K.figure({ x, y: 1300, h: 580, role: 'worker', walk: lt < se + 0.2 ? lt * 9 : 0, arm: lt > se + 0.2 ? 45 : 5 });
      K.slip('STEVE JOBS', 380, 560, lt > sj ? eob(seg(lt, sj, sj + 0.3)) : 0, -0.03, 58);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.8, gain: 0.5 }); cue(st + sj, 'pop'); }

  // 3 · a deal: Xerox buys a stake in Apple for about $1 million
  { const st = at(3), ap = Wd('apple', 3) - st, ml = Wd('million', 3) - st;
    add({ id: 'S03', at: st, cam: [540, 1000], zoom: 0.08, note: 'a share certificate: APPLE slip, $1M, gold seal', draw(lt, d, t) {
      E.day(4); E.floor();
      cut(P_rr(200, 520, 680, 640, 8), P.edge, { shadow: 0.9, edge: 0 }); ctx.strokeStyle = P.gold; ctx.lineWidth = 10; ctx.strokeRect(230, 550, 620, 580);
      K.label('SHARES', 540, 620, 52);
      if (lt > ap) K.slip('APPLE', 540, 750, eob(seg(lt, ap, ap + 0.3)), -0.03, 62);
      E.big('$1M', 540, 950, 150, P.crimson, lt > ml ? eob(seg(lt, ml, ml + 0.3)) : 0);
      if (lt > ml) K.seal(780, 1080, eob(seg(lt, ml + 0.15, ml + 0.45)) * 0.8, 'X');
      E.money(200, 1290, Math.round(2 + eo(seg(lt, 0.2, ml)) * 8), 0.8);
      K.slip('XEROX', 200, 1300 - 0.8 * (50 + 22 * Math.round(2 + eo(seg(lt, 0.2, ml)) * 8)) - 60, eob(seg(lt, 0.1, 0.4)), -0.04, 46);
    } });
    cue(st, 'whoosh'); cue(st + ap, 'pop'); cue(st + ml, 'pop'); cue(st + ml + 0.3, 'thud'); }

  // 4 · Apple built those ideas into the Lisa and the Mac
  { const st = at(4), id = Wd('ideas', 4) - st, li = Wd('lisa', 4) - st, mc = Wd('mac', 4) - st;
    add({ id: 'S04', at: st, cam: [540, 1000], zoom: 0.08, note: 'lightbulb over the visitor; LISA and MAC computers pop up', draw(lt, d, t) {
      E.day(5); E.floor('#7A5A40');
      K.figure({ x: 160, y: 1300, h: 520, role: 'worker', arm: 50 });
      bulb(160, 560, eob(seg(lt, 0.1, 0.4)), lt > id ? eo(seg(lt, id, id + 0.3)) : 0);
      if (lt > li - 0.1) { E.computer(470, 1300, 0.6, 0.5, t); K.slip('LISA', 470, 860, eob(seg(lt, li, li + 0.3)), -0.04, 52); }
      if (lt > mc - 0.1) { E.computer(820, 1300, 0.6, 0.8, t); K.slip('MAC', 820, 860, eob(seg(lt, mc, mc + 0.3)), 0.04, 52); }
    } });
    cue(st, 'whoosh'); cue(st + id, 'sparkle', { dur: 0.6, gain: 0.6 }); cue(st + li, 'pop'); cue(st + mc, 'pop'); }

  // 5 · Xerox mostly kept making copiers
  { const st = at(5), co = Wd('copiers', 5) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.1, note: 'a copier chugs out sheets; XEROX slip', draw(lt, d, t) {
      E.day(6); E.floor();
      E.copier(420, 1300, 1.2, lt);
      K.slip('XEROX', 420, 560, eob(seg(lt, 0.05, 0.3)), -0.03, 60);
      if (lt > co) K.slip('COPIERS', 760, 700, eob(seg(lt, co, co + 0.3)), 0.04, 56);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 4; i++) cue(st + 0.3 + i * 0.55, 'tock', { gain: 0.4 }); cue(st + co, 'pop'); }

  // 6 · today Apple is worth trillions (bars rise)
  { const st = at(6), tr = Wd('trillions', 6) - st;
    add({ id: 'S06', at: st, cam: [540, 980], zoom: 0.1, note: 'TODAY ribbon; a small XEROX bar and a towering APPLE bar; TRILLIONS', draw(lt, d, t) {
      E.day(7); E.floor();
      K.ribbon('TODAY', 540, 440, eob(seg(lt, 0.05, 0.4)), 70);
      cut(P_rr(220, 1180, 220, 120, 6), P.stoneDark, { shadow: 0.6, edge: 4 }); K.label('XEROX', 330, 1240, 40, P.ink);
      const h = 120 + 480 * eo(seg(lt, 0.2, tr + 0.3)); cut(P_rr(620, 1300 - h, 240, h, 6), P.crimson, { shadow: 0.7, edge: 4 }); K.label('APPLE', 740, 1250, 40, P.edge);
      E.big('TRILLIONS', 540, 600, 120, P.crimson, lt > tr ? eob(seg(lt, tr, tr + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1 }); cue(st + tr, 'sparkle', { dur: 1 }); cue(st + tr, 'thud'); }

  // 7 · A or B
  { const st = at(7), oa = Wd('option', 7) - st, ob = Wd('option', 8) - st;
    add({ id: 'S07', at: st, cam: [540, 960], zoom: 0.05, note: 'computer + ?; then A/B cards', draw(lt, d, t) {
      E.day(8); E.floor();
      const pre = 1 - eo(seg(lt, oa - 0.35, oa - 0.05));
      if (pre > 0) { ctx.save(); ctx.globalAlpha = pre; E.computer(540, 1300, 1.0, 0.5, t); E.big('?', 540, 560, 200, P.crimson, eob(seg(lt, 0.3, 0.65))); ctx.restore(); }
      E.abCards('GAVE AWAY\nTHE FUTURE', 'JOBS SAW\nIT FIRST', eob(seg(lt, oa - 0.1, oa + 0.25)), eob(seg(lt, ob - 0.1, ob + 0.25)));
      K.slip('COMMENT A OR B', 540, 1180, eob(seg(lt, ob + 0.5, ob + 0.8)), -0.02, 50);
    } });
    cue(st, 'whoosh'); cue(st + oa, 'pop'); cue(st + ob, 'pop'); }

  return { shots: S, cues: CUES };
}
