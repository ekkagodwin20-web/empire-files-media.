// EMPIRE FILE #13 · NINTENDO: THE PARTNER IT DUMPED BUILT THE PLAYSTATION. Cut paper, no logos.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
import * as E from './ef.js';
const { P, cut, P_rr, P_poly, P_circ } = K;

const GREY = '#B9B4AA', DARK = '#5B5F66';
function stage(seed, lights = 1) {
  E.day(seed); ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#3A2A2A'; ctx.fillRect(-300, 360, W + 600, H); ctx.restore();
  for (const s of [-1, 1]) cut(P_poly([[540 + s * 640, 360], [540 + s * 360, 360], [540 + s * 420, 1300], [540 + s * 640, 1300]]), P.crimson, { shadow: 0.8, edge: 4 });
  cut(P_rr(-300, 360, W + 600, 60, 0), '#7E2420', { shadow: 0.8, edge: 0 });
  if (lights) { ctx.save(); ctx.globalAlpha = 0.22 * lights; ctx.fillStyle = '#F7E3A8'; ctx.beginPath(); ctx.moveTo(470, 420); ctx.lineTo(610, 420); ctx.lineTo(820, 1300); ctx.lineTo(260, 1300); ctx.closePath(); ctx.fill(); ctx.restore(); }
  E.floor('#6E4A35');
}
function cable(x0, x1, y, p, snap = 0) {
  ctx.strokeStyle = P.crimson; ctx.lineWidth = 12; ctx.lineCap = 'round';
  const xm = lerp(x0, x1, p);
  if (!snap) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + xm) / 2, y + 60, xm, y); ctx.stroke(); return; }
  const mid = (x0 + x1) / 2, g = snap * 60;
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + mid) / 2, y + 60, mid - g, y + 40 + g * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y); ctx.quadraticCurveTo((x1 + mid) / 2, y + 60, mid + g, y + 40 + g * 2); ctx.stroke();
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const at = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 0 · 1991: Sony builds a CD add-on for Nintendo's console
  { const cd = Wd('cd', 0), nin = Wd('nintendo', 0);
    add({ id: 'S00', at: 0, cam: [540, 1000], zoom: 0.08, note: '1991 ribbon; Nintendo console; Sony add-on with a disc joins by a cable', draw(lt, d, t) {
      E.day(1); E.floor();
      K.ribbon('1991', 540, 560, eob(seg(lt, 0.15, 0.55)) * (1 - eo(seg(lt, cd - 0.6, cd - 0.3))));
      E.consoleBox(300, 1280, 0.9, GREY, null);
      if (lt > nin) K.slip('NINTENDO', 300, 1040, eob(seg(lt, nin, nin + 0.3)), -0.03, 50);
      if (lt > cd - 0.5) { const p = eob(seg(lt, cd - 0.5, cd)); ctx.save(); ctx.translate(0, (1 - p) * 600); E.consoleBox(790, 1280, 0.9, DARK, null, eo(seg(lt, cd, cd + 0.5))); ctx.restore(); K.slip('SONY', 790, 860, eob(seg(lt, cd - 0.2, cd + 0.1)), 0.03, 56); }
      if (lt > cd + 0.3) cable(470, 610, 1220, eo(seg(lt, cd + 0.3, cd + 0.9)));
    } });
    cue(0.1, 'whoosh'); cue(0.25, 'pop', { gain: 0.6 }); cue(cd - 0.4, 'slide', { dur: 0.4 }); cue(cd, 'thud'); cue(nin, 'pop'); }

  // 1 · and Sony even called it the Play Station
  { const st = at(1), pl = Wd('play', 1) - st;
    add({ id: 'S01', at: st, cam: [540, 1050], zoom: 0.14, note: 'close on the add-on: PLAY STATION name slip stamps on', draw(lt, d, t) {
      E.day(2); E.floor();
      E.consoleBox(540, 1280, 1.5, DARK, null, 1);
      if (lt > pl) { K.slip('PLAY STATION', 540, 640, eob(seg(lt, pl, pl + 0.3)), -0.04, 84); K.seal(820, 760, eob(seg(lt, pl + 0.25, pl + 0.55)) * 0.7, 'S'); }
    } });
    cue(st, 'whoosh'); cue(st + pl, 'pop'); cue(st + pl + 0.3, 'thud', { gain: 0.6 }); }

  // 2 · Sony showed it off at a big trade show
  { const st = at(2), sh = Wd('show', 2) - st;
    add({ id: 'S02', at: st, cam: [540, 1000], zoom: 0.08, note: 'stage, spotlight, Sony presenter holds it up; TRADE SHOW slip', draw(lt, d, t) {
      stage(3, eo(seg(lt, 0, 0.4)));
      K.figure({ x: 400, y: 1300, h: 620, role: 'merchant', arm: 70 + Math.sin(lt * 3) * 6 });
      E.consoleBox(640, 1300, 0.8, DARK, null, 1);
      K.slip('SONY', 400, 520, eob(seg(lt, 0.1, 0.35)), -0.03, 56);
      K.slip('TRADE SHOW', 700, 470, eob(seg(lt, sh - 0.4, sh - 0.1)), 0.03, 52);
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + sh - 0.3, 'pop'); }

  // 3 · the very next day … a deal with Philips instead (cable snaps)
  { const st = at(3), nx = Wd('next', 3) - st, an = Wd('announced', 3) - st, ph = Wd('philips', 3) - st;
    add({ id: 'S03', at: st, cam: [540, 1000], zoom: 0.08, note: 'NEXT DAY ribbon; Nintendo on stage; cable to Sony snaps; PHILIPS slip', draw(lt, d, t) {
      stage(4, 1);
      K.ribbon('NEXT DAY', 540, 470, eob(seg(lt, nx - 0.1, nx + 0.3)), 80);
      K.figure({ x: 540, y: 1300, h: 620, role: 'scholar', arm: lt > an ? 60 : 5 });
      E.consoleBox(230, 1300, 0.6, DARK, null, 0); E.consoleBox(850, 1300, 0.6, GREY, null, 0);
      cable(340, 740, 1250, 1, lt > ph ? eo(seg(lt, ph, ph + 0.3)) : 0);
      K.slip('NINTENDO', 540, 640, eob(seg(lt, an - 0.2, an + 0.1)), 0.03, 52);
      if (lt > ph) K.slip('PHILIPS', 850, 900, eob(seg(lt, ph, ph + 0.3)), -0.04, 60);
    } });
    cue(st, 'whoosh'); cue(st + nx, 'pop'); cue(st + an, 'pop', { gain: 0.6 }); cue(st + ph, 'slam'); }

  // 4 · Sony kept the name and built its own console
  { const st = at(4), nm = Wd('name', 4) - st, ow = Wd('own', 4) - st;
    add({ id: 'S04', at: st, cam: [540, 1000], zoom: 0.08, note: 'Sony walks off with the name slip; a new console of its own drops in', draw(lt, d, t) {
      E.day(5); E.floor();
      const wx = lerp(250, 380, eio(clamp(lt / (ow + 0.2))));
      K.figure({ x: wx, y: 1300, h: 620, role: 'merchant', walk: lt < ow ? lt * 8 : 0, arm: 40 });
      K.slip('PLAYSTATION', wx + 80, 640, eob(seg(lt, nm - 0.2, nm + 0.1)), -0.04, 56);
      if (lt > ow - 0.3) { const p = eob(seg(lt, ow - 0.3, ow + 0.1)); ctx.save(); ctx.translate(0, (1 - p) * -700); E.consoleBox(780, 1300, 1.0, '#D0CCC4', null, 0); ctx.restore(); K.seal(880, 1040, eob(seg(lt, ow + 0.2, ow + 0.5)) * 0.7, 'S'); }
    } });
    cue(st, 'whoosh'); cue(st + nm, 'pop'); cue(st + ow - 0.2, 'whoosh'); cue(st + ow + 0.05, 'thud'); }

  // 5 · sold over 100 million (boxes stack, counter)
  { const st = at(5), hu = Wd('hundred', 5) - st;
    add({ id: 'S05', at: st, cam: [540, 980], zoom: 0.1, note: 'console boxes pile up; 100M+ in crimson', draw(lt, d, t) {
      E.day(6); E.floor();
      const n = Math.floor(1 + 14 * eo(seg(lt, 0.2, d - 0.3)));
      for (let i = 0; i < n; i++) { const r = Math.floor(i / 5), c = i % 5; cut(P_rr(140 + c * 165 + (r % 2) * 40, 1300 - (r + 1) * 120, 150, 110, 8), '#D0CCC4', { shadow: 0.6, edge: 4 }); }
      E.big(lt > hu ? '100M+' : String(Math.round(100 * eo(seg(lt, 0.2, hu))) ) + (lt > hu ? '' : 'M'), 540, 720, 200, P.crimson, eob(seg(lt, 0.1, 0.4)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2 }); cue(st + hu, 'sparkle', { dur: 1.2 }); cue(st + hu, 'thud'); }

  // 6 · A or B
  { const st = at(6), oa = Wd('option', 6) - st, ob = Wd('option', 7) - st;
    add({ id: 'S06', at: st, cam: [540, 960], zoom: 0.05, note: 'two consoles + ?; then A/B cards', draw(lt, d, t) {
      E.day(7); E.floor();
      const pre = 1 - eo(seg(lt, oa - 0.35, oa - 0.05));
      if (pre > 0) { ctx.save(); ctx.globalAlpha = pre; E.consoleBox(280, 1290, 0.8, GREY, null, 0); E.consoleBox(800, 1290, 0.8, '#D0CCC4', null, 0); K.slip('NINTENDO', 280, 1080, 1, -0.03, 46); K.slip('SONY', 800, 1080, 1, 0.03, 46); E.big('?', 540, 760, 220, P.crimson, eob(seg(lt, 0.4, 0.75))); ctx.restore(); }
      E.abCards('WORST\nMOVE', 'A FAIR\nCALL', eob(seg(lt, oa - 0.1, oa + 0.25)), eob(seg(lt, ob - 0.1, ob + 0.25)));
      K.slip('COMMENT A OR B', 540, 1180, eob(seg(lt, ob + 0.5, ob + 0.8)), -0.02, 50);
    } });
    cue(st, 'whoosh'); cue(st + oa, 'pop'); cue(st + ob, 'pop'); }

  return { shots: S, cues: CUES };
}
