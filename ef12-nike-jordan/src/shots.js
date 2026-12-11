// EMPIRE FILE #12 · NIKE: THE SHOE DEAL MICHAEL JORDAN DIDN'T WANT. Cut paper, no logos.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
import * as E from './ef.js';
const { P, cut, P_rr, P_poly, P_circ } = K;

const WOOD = '#C58F55';
function court(seed) { E.day(seed); E.floor(WOOD); ctx.strokeStyle = 'rgba(247,239,220,0.7)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(540, 1420, 360, 70, 0, 0, TAU); ctx.stroke(); }
function hoop(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(P_rr(-12, 0, 24, 520, 4), P.ink, { shadow: 0.5, edge: 3 }); cut(P_rr(-130, -160, 260, 170, 6), P.edge, { shadow: 0.6, edge: 4 }); ctx.strokeStyle = P.crimson; ctx.lineWidth = 8; ctx.strokeRect(-50, -90, 100, 70); cut(P_rr(-75, 0, 150, 14, 6), P.crimson, { shadow: 0.3, edge: 2 }); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const at = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 0 · 1984: an empty court, a ball bouncing, gold ribbon
  add({ id: 'S00', at: 0, cam: [540, 1000], zoom: 0.08, note: 'court, hoop, 1984 ribbon, bouncing ball', draw(lt, d, t) {
    court(1); hoop(880, 760, 1.1);
    const b = Math.abs(Math.sin(lt * 4.2)); E.ball(lerp(200, 560, clamp(lt / d)), 1290 - b * 380, 70, lt * 3);
    K.ribbon('1984', 460, 560, eob(seg(lt, 0.15, 0.55)));
  } });
  cue(0.1, 'whoosh'); cue(0.25, 'pop', { gain: 0.6 });

  // 1 · a rookie named Michael Jordan … didn't even want Nike
  { const st = at(1), mj = Wd('michael', 1) - st, nk = Wd('nike', 1) - st;
    add({ id: 'S01', at: st, cam: [540, 1000], zoom: 0.1, note: 'the rookie; JORDAN slip; NIKE slip and he turns away', draw(lt, d, t) {
      court(2);
      const turned = lt > nk + 0.1;
      E.player({ x: 420, y: 1300, h: 720, dir: turned ? -1 : 1, arm: 5 });
      K.slip('MICHAEL JORDAN', 420, 430, lt > mj ? eob(seg(lt, mj, mj + 0.3)) : 0, -0.03, 56);
      if (lt > nk) { K.slip('NIKE', 830, 700, eob(seg(lt, nk, nk + 0.3)), 0.04, 70); ctx.save(); ctx.globalAlpha = clamp((lt - nk - 0.3) * 3); E.big('?', 830, 860, 160, P.crimson); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + mj, 'pop'); cue(st + nk, 'pop'); cue(st + nk + 0.15, 'slide', { dur: 0.4, gain: 0.5 }); }

  // 2 · he wanted Adidas … but no serious offer (box shuts)
  { const st = at(2), ad = Wd('adidas', 2) - st, wo = Wd('wouldn', 2) - st;
    add({ id: 'S02', at: st, cam: [540, 1000], zoom: 0.08, note: 'he walks to the ADIDAS box; the lid shuts: NO REAL OFFER', draw(lt, d, t) {
      E.day(3); E.floor();
      const shut = eob(seg(lt, wo, wo + 0.35));
      E.box(760, 1300, 1.2, 'ADIDAS', shut);
      const wx = lerp(180, 420, eio(clamp(lt / (wo + 0.2))));
      E.player({ x: wx, y: 1300, h: 640, walk: lt < wo ? lt * 9 : 0, arm: lt > ad && lt < wo ? 60 : 5 });
      if (lt > wo + 0.3) K.slip('NO REAL OFFER', 600, 560, eob(seg(lt, wo + 0.3, wo + 0.6)), -0.05, 64);
    } });
    cue(st, 'whoosh'); cue(st + ad, 'pop', { gain: 0.6 }); cue(st + wo + 0.25, 'slam'); cue(st + wo + 0.4, 'pop'); }

  // 3 · so Nike bet big (money slides in)
  { const st = at(3), bg = Wd('big', 3) - st;
    add({ id: 'S03', at: st, cam: [540, 1000], zoom: 0.12, note: 'a NIKE dealmaker pushes a money stack across', draw(lt, d, t) {
      E.day(4); E.floor();
      K.figure({ x: 820, y: 1300, h: 640, role: 'merchant', dir: -1, arm: 55 });
      const n = Math.round(4 + 10 * eo(seg(lt, bg - 0.2, bg + 0.4)));
      E.money(lerp(760, 470, eio(seg(lt, 0, 0.6))), 1290, n, 1.2);
      E.player({ x: 200, y: 1300, h: 620, arm: 5 });
      K.slip('NIKE', 820, 520, eob(seg(lt, 0.05, 0.3)), 0.03, 64);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.5 }); cue(st + bg, 'thud'); }

  // 4 · $2.5 million … and his name on a shoe
  { const st = at(4), ml = Wd('million', 4) - st, sh = Wd('shoe', 4) - st;
    add({ id: 'S04', at: st, cam: [540, 1000], zoom: 0.08, note: 'contract + seal on million; a red/black shoe cut out on "shoe"', draw(lt, d, t) {
      E.day(5); E.floor();
      const ch = lt < sh - 0.15;
      if (ch) { cut(P_rr(270, 520, 540, 700, 6), P.edge, { shadow: 0.9, edge: 0 }); for (let i = 0; i < 7; i++) line([[330, 620 + i * 60], [i === 6 ? 560 : 750, 620 + i * 60]], 'rgba(62,44,30,0.35)', 8);
        E.big('$2.5M', 540, 1000, 130, P.crimson, lt > ml ? eob(seg(lt, ml, ml + 0.3)) : 0); K.seal(720, 1130, lt > ml ? eob(seg(lt, ml + 0.1, ml + 0.4)) * 0.9 : 0, 'N'); }
      else { E.shoe(540, 1180, 1.5, eob(seg(lt, sh - 0.15, sh + 0.25))); K.slip('AIR JORDAN', 540, 560, eob(seg(lt, sh, sh + 0.3)), -0.03, 64); }
    } });
    cue(st, 'whoosh'); cue(st + ml, 'pop'); cue(st + ml + 0.2, 'thud'); cue(st + sh - 0.1, 'whoosh'); cue(st + sh + 0.1, 'sparkle', { dur: 0.8 }); }

  // 5 · Nike hoped for $3 million in a few years (a small stack, a short timeline)
  { const st = at(5), th = Wd('three', 5) - st, yr = Wd('years', 5) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.06, note: 'modest hope: small stack, $3M, timeline 1985-1988', draw(lt, d, t) {
      E.day(6); E.floor();
      E.money(540, 1290, 4, 1.1, eob(seg(lt, 0.1, 0.4)));
      E.big('$3M', 540, 760, 160, P.ink, lt > th ? eob(seg(lt, th, th + 0.3)) : 0);
      K.slip('THE HOPE', 540, 480, eob(seg(lt, 0.05, 0.3)), 0.03, 56);
      if (lt > yr - 0.3) K.timeline(['1985', '1986', '1987', '1988'], 200, 1000, 680, eio(seg(lt, yr - 0.3, d)), -1);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  // 6 · year one: $126 million (stack shoots up, shoes rain)
  { const st = at(6), one = Wd('one', 6) - st, sold = Wd('sold', 6) - st, hund = Wd('hundred', 6) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.1, note: 'year one: stack shoots up past the frame, $126M crimson, shoes rain', draw(lt, d, t) {
      E.day(7); E.floor();
      const g = eo(seg(lt, sold, d - 0.4));
      E.money(540, 1290, Math.round(4 + 26 * g), 1.1);
      K.ribbon('YEAR ONE', 540, 470, eob(seg(lt, 0.05, 0.4)), 80);
      if (lt > hund) { for (let i = 0; i < 6; i++) { const ph = (lt - hund - i * 0.15); if (ph > 0) E.shoe(i < 3 ? 120 + i * 40 : 960 - (i - 3) * 40, 380 + ((ph * 700) % 900), 0.32, 1); } E.big('$126M', 540, 820, 190, P.crimson, eob(seg(lt, hund, hund + 0.35))); }
    } });
    cue(st, 'whoosh'); cue(st + one, 'pop'); cue(st + sold, 'slide', { dur: 1.2 }); cue(st + hund, 'sparkle', { dur: 1.2 }); cue(st + hund + 0.05, 'thud'); }

  // 7 · A or B
  { const st = at(7), oa = Wd('option', 7) - st, ob = Wd('option', 8) - st;
    add({ id: 'S07', at: st, cam: [540, 960], zoom: 0.05, note: 'A/B cards: worst miss in sports / just bad luck', draw(lt, d, t) {
      E.day(8); E.floor();
      const pre = 1 - eo(seg(lt, oa - 0.35, oa - 0.05));
      if (pre > 0) { ctx.save(); ctx.globalAlpha = pre; E.box(300, 1300, 1.0, 'ADIDAS', 1); E.shoe(780, 1290, 0.9, eob(seg(lt, 0.1, 0.45))); E.big('?', 540, 760, 220, P.crimson, eob(seg(lt, 0.5, 0.85))); ctx.restore(); }
      E.abCards('WORST MISS\nIN SPORTS', 'JUST\nBAD LUCK', eob(seg(lt, oa - 0.1, oa + 0.25)), eob(seg(lt, ob - 0.1, ob + 0.25)));
      K.slip('COMMENT A OR B', 540, 1180, eob(seg(lt, ob + 0.5, ob + 0.8)), -0.02, 50);
    } });
    cue(st, 'whoosh'); cue(st + oa, 'pop'); cue(st + ob, 'pop'); }

  return { shots: S, cues: CUES };
}
