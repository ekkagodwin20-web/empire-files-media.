import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS, INK } from './core/toon.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t) => 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3));
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const RED = '#E3242F', YEL = '#FFD21F';
const mat = WD.mat;
const box = (w, h, d, m, x, y, z, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b; };

const LOOK = {
  mom: { body: '#FF8A3D', hat: 'bun', hatCol: '#5B3220', neck: 'scarf', neckCol: '#2EC4B6' },
  dad: { body: '#2F80ED', hat: 'cap', hatCol: '#FFD21F', pattern: 'check', patCol: '#1B5FC0', extra: ['mustache'] },
  kid: { body: '#9B5DE5', hat: 'beanie', hatCol: '#F15BB5', kid: true, extra: ['freckles'] },
  boss: { body: '#2B2D42', hat: 'none', neck: 'tie', neckCol: RED, pattern: 'vest', patCol: '#3D4163', extra: ['glasses'] },
  a: { body: '#06D6A0', hat: 'beanie', hatCol: '#EF476F' }, b: { body: '#F15BB5', hat: 'flower', hatCol: '#5B3220' }, c: { body: '#FFD166', hat: 'cap', hatCol: '#118AB2', extra: ['glasses'] }, d: { body: '#EF476F', hat: 'bun', hatCol: '#2A1A12' },
};
const P = (k, o) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, o);

function envelope(s = 1) {
  const t = WD.canvasTex('redenv', 512, 320, (g, w, h) => {
    g.fillStyle = RED; g.fillRect(0, 0, w, h); g.fillStyle = '#C4161F'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.56); g.lineTo(w, 0); g.fill();
    g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.56); g.lineTo(w, 0); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h * 0.6, 54, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(w / 2, h * 0.6, 14, 0, 7); g.fill();
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.8 * s, 0.5 * s, 0.03 * s), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 })); m.castShadow = true; return m;
}
function mailbox() {
  const g = new THREE.Group(); box(0.14, 1.1, 0.14, mat({ color: '#FFFFFF' }), 0, 0.55, 0, g);
  const bm = mat({ color: '#2F80ED', roughness: 0.45 }); box(0.62, 0.4, 0.95, bm, 0, 1.3, 0, g);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.95, 24, 1, false, 0, Math.PI), bm); top.rotation.set(Math.PI / 2, Math.PI / 2, 0, 'XYZ'); top.rotation.set(-Math.PI / 2, 0, 0); top.rotation.y = 0;
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.949, 28), bm); dome.rotation.x = Math.PI / 2; dome.position.y = 1.5; dome.castShadow = true; g.add(dome);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.25, 28), new THREE.MeshBasicMaterial({ color: '#10182E' })); hole.position.set(0, 1.46, 0.482); g.add(hole);
  const lid = new THREE.Group(); lid.position.set(0, 1.12, 0.49); box(0.6, 0.62, 0.04, bm, 0, 0.31, 0, lid); g.add(lid); g.lid = lid;
  const fl = new THREE.Group(); fl.position.set(0.34, 1.35, 0); box(0.04, 0.55, 0.08, mat({ color: RED }), 0, 0.27, 0, fl); box(0.04, 0.18, 0.26, mat({ color: RED }), 0, 0.5, 0.1, fl); g.add(fl);
  return g;
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: Math.max(0, +t.toFixed(3)), type, ...o });
  const cam = camera(40);
  const LK = { day: { bloom: 0.1, bloomThreshold: 0.98, aperture: 0.0007, maxblur: 0.006, sat: 1.28, vignette: 0.12, grain: 0 }, room: { bloom: 0.2, bloomThreshold: 0.98, aperture: 0.0007, maxblur: 0.006, sat: 1.25, vignette: 0.25, grain: 0 } };
  // camera: moves, plus a decaying shake after each hit
  const shoot = (scene, ppl, from, to, at, at2, k, look, o = {}) => {
    cam.fov = o.fov || 44; cam.updateProjectionMatrix(); cam.position.copy(mix(from, to, k)); const a = at2 ? mix(at, at2, k) : at;
    const sh = (o.shake || 0); cam.position.x += Math.sin((o.t || 0) * 71) * sh; cam.position.y += Math.cos((o.t || 0) * 83) * sh;
    cam.lookAt(a); if (o.roll) cam.rotateZ(o.roll); ppl.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: o.focus ?? cam.position.distanceTo(a) });
  };
  const hit = (t, t0, amp = 0.09, d = 0.35) => (t < t0 ? 0 : amp * Math.pow(1 - clamp((t - t0) / d), 2));

  // ── 2D graphics layer
  const txt = (s, x, y, size, fill = '#fff', { rot = 0, sc = 1, stroke = 0.17, al = 1 } = {}) => {
    ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.fillStyle = INK; ctx.lineWidth = size * stroke; ctx.strokeStyle = INK; ctx.strokeText(s, 0, size * 0.07); ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
  };
  const slab = (s, x, y, size, bg, fg, { rot = 0, sc = 1 } = {}) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(s).width + size * 0.8, h = size * 1.42;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 14, w, h, 22); ctx.fill(); ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, size * 0.04); ctx.restore();
  };
  const rays = (cx, cy, k, col = 'rgba(255,255,255,0.8)', n = 26, r0 = 560) => { if (k <= 0 || k >= 1) return; ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = col; ctx.globalAlpha = 1 - k;
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + rnd(i) * 0.2, w = 0.012 + rnd(i * 3) * 0.016, r = r0 + k * 260 + rnd(i * 7) * 150; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a - w) * 1500, Math.sin(a - w) * 1500); ctx.lineTo(Math.cos(a + w) * 1500, Math.sin(a + w) * 1500); ctx.fill(); } ctx.restore(); };
  const flash = (t, t0, d = 0.14, a = 0.85) => { const k = (t - t0) / d; if (k >= 0 && k < 1) { ctx.save(); ctx.globalAlpha = a * (1 - k); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); } };
  const hook = (t) => slab('WORST SORRY EVER?', 540, 260, 80, YEL, INK, { rot: -0.025, sc: 1 + 0.02 * Math.sin(t * 6) });

  // ── sets
  const Y = WD.meadow(E, { fenceOn: false }); Y.sun.key.position.set(8, 13, 9); Y.sun.key.target.position.set(0, 0, -1);
  const h1 = PR.house({ wall: '#FFE1A8', roof: '#E4572E', door: '#17A398' }); h1.position.set(-1.6, 0, -9); Y.scene.add(h1);
  const h2 = PR.house({ wall: '#BDE0FE', roof: '#7B2CBF', door: '#FFD21F' }); h2.position.set(7.5, 0, -11); h2.rotation.y = -0.3; Y.scene.add(h2);
  { const f = WD.fence(9); f.position.set(3, 0, -4.8); Y.scene.add(f); }
  const mb = mailbox(); mb.scale.setScalar(0.74); Y.scene.add(mb);
  const yMom = P('mom'), yDad = P('dad'), yKid = P('kid', { height: 1.35 }); [yMom, yDad, yKid].forEach((p) => Y.scene.add(p.group));
  const envs = []; for (let i = 0; i < 16; i++) { const e = envelope(0.75); Y.scene.add(e); envs.push(e); }
  const yp = [yMom, yDad, yKid];

  // living room: a glowing TV, a sofa from behind
  const R = WD.interior(E, { wall: '#5A3FA0', motif: '#6E51BA', ceiling: '#2B1B55', floor: '#B5713F', signText: null, counterOn: false, litter: false, picture: false, bulbs: false });
  R.window.material.color.set('#1B2A66');
  const tvT = WD.canvasTex('tvs', 640, 380, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#FF9F1C'); gr.addColorStop(0.5, '#FF4D6D'); gr.addColorStop(1, '#7209B7'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#FFE66D'; g.beginPath(); g.arc(w * 0.7, h * 0.42, 64, 0, 7); g.fill(); g.fillStyle = '#2B0F54'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.7); g.lineTo(w * 0.25, h * 0.48); g.lineTo(w * 0.48, h * 0.76); g.lineTo(w * 0.7, h * 0.56); g.lineTo(w, h * 0.8); g.lineTo(w, h); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.moveTo(w * 0.42, h * 0.32); g.lineTo(w * 0.42, h * 0.68); g.lineTo(w * 0.62, h * 0.5); g.fill(); });
  const tv = new THREE.Group(); box(3.5, 2.12, 0.14, mat({ color: '#14121F', roughness: 0.3 }), 0, 0, 0, tv);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.26, 1.9), new THREE.MeshBasicMaterial({ map: tvT, toneMapped: false })); scr.position.z = 0.08; tv.add(scr); tv.position.set(0, 2.2, -6.3); R.scene.add(tv);
  box(3.8, 0.6, 0.7, mat({ color: '#F4A259' }), 0, 0.3, -6.3, R.scene);
  const glow = new THREE.PointLight('#FF6B8B', 26, 12, 1.3); glow.position.set(0, 2.2, -5.2); R.scene.add(glow);
  const rMom = P('mom'), rDad = P('dad'), rKid = P('kid', { height: 1.35 }); [rMom, rDad, rKid].forEach((p) => R.scene.add(p.group));
  { const sm = mat({ color: '#17A398', roughness: 0.9 }); box(3.5, 0.55, 1.0, sm, 0, 0.3, -3.2, R.scene); box(0.36, 0.95, 1.1, sm, -1.85, 0.5, -3.2, R.scene); box(0.36, 0.95, 1.1, sm, 1.85, 0.5, -3.2, R.scene); box(3.5, 0.75, 0.25, sm, 0, 0.85, -3.75, R.scene); }

  // boss's office with a big red price lever
  const O = WD.interior(E, { w: 7.4, depth: 6, wall: '#0F7C8A', motif: '#178E9D', ceiling: '#0A3F4C', floor: '#8A4B2A', signText: null, counterOn: false, litter: false, picture: false });
  const Bs = P('boss'); O.scene.add(Bs.group);
  const lever = new THREE.Group(); lever.position.set(0.85, 0, -2.9); box(0.8, 1.0, 0.7, mat({ color: '#FFD21F', roughness: 0.5 }), 0, 0.5, 0, lever); box(0.86, 0.12, 0.76, mat({ color: INK }), 0, 0.98, 0, lever);
  const arm = new THREE.Group(); arm.position.set(0, 1.02, 0); box(0.1, 0.95, 0.1, mat({ color: '#E9ECEF', metalness: 0.6, roughness: 0.3 }), 0, 0.47, 0, arm);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 20), mat({ color: RED, roughness: 0.25 })); ball.position.y = 1.0; ball.castShadow = true; arm.add(ball); lever.add(arm); O.scene.add(lever);
  { const sb = WD.signBoard('PRICE', { w: 1.0, h: 0.36, bg: '#1F1C33', fg: '#FFD21F', font: 'Inter' }); sb.position.set(0.85, 0.5, -2.52); O.scene.add(sb); lever.sign = sb; }
  const dk = PR.desk(2.4); dk.position.set(0, 0, -2.9); dk.visible = false; O.scene.add(dk);
  // the mystery sign under a red sheet
  const sheet = new THREE.Group(); { const cl = new THREE.PlaneGeometry(3.0, 2.5, 60, 24), p = cl.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 9) * 0.07 * (0.35 + (1.25 - y) / 2.5) + 0.02 * Math.sin(x * 23 + y * 3)); if (y < -1.1) p.setY(i, y + Math.sin(x * 7) * 0.05); } cl.computeVertexNormals();
    const m = new THREE.Mesh(cl, new THREE.MeshStandardMaterial({ color: '#C40D1C', roughness: 0.8, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; sheet.add(m); box(3.1, 0.12, 0.3, mat({ color: '#FFD21F' }), 0, 1.28, 0, sheet); }
  sheet.position.set(0.25, 1.95, -4.4); sheet.scale.set(0.72, 1, 1); O.scene.add(sheet);
  const spot = new THREE.SpotLight('#FFE9C0', 22, 14, 0.42, 0.5, 1.3); spot.position.set(0.2, 4.0, 0.2); spot.target.position.set(0.2, 1.7, -4.4); O.scene.add(spot, spot.target);

  // angry street
  const ST = WD.mainStreet(E, { cars: false, people: false }); ST.sun.key.target.position.set(0, 0, -5); ST.sun.key.position.set(5, 13, 8);
  const SG = [['60%?!', '#FFD21F'], ['NO!', '#FFFFFF'], ['BOO!', '#FF9AA2'], ['WHY?!', '#FFFFFF']];
  const mob = ['a', 'b', 'c', 'd', 'mom', 'dad', 'a', 'c', 'b', 'd'].map((k, i) => { const p = P(k); ST.scene.add(p.group); p.o = [[-0.85, 0], [0.85, -0.2], [-1.9, -1.3], [0.0, -1.5], [1.95, -1.5], [-0.95, -2.8], [1.0, -2.9], [-2.4, -3.4], [2.5, -3.6], [0.1, -4.3]][i]; const s = SG[(i >> 1) % 4]; const g = new THREE.Group(); box(0.06, 1.0, 0.05, mat({ color: '#B07A48' }), 0, -0.2, 0, g); const bd = WD.signBoard(s[0], { w: 1.0, h: 0.62, bg: s[1], fg: INK, font: 'Inter' }); bd.position.set(0, 0.55, 0.03); g.add(bd); ST.scene.add(g); p.sign = g; return p; });
  const sEnv = []; for (let i = 0; i < 12; i++) { const e = envelope(0.55); ST.scene.add(e); sEnv.push(e); }

  // more sets: the split board, the QWIKSTER sign, the race towers, the show set
  const half = (label, bg, fg) => { const g = new THREE.Group(); const b = WD.signBoard(label, { w: 1.5, h: 1.5, bg, fg, font: 'Inter' }); g.add(b); return g; };
  const hL = half('STREAM', RED, '#FFFFFF'), hR = half('DVDs', '#2F80ED', '#FFFFFF'); [hL, hR].forEach((g) => O.scene.add(g));
  const qs = new THREE.Group(); { const b = WD.signBoard('QWIKSTER', { w: 2.7, h: 0.95, bg: '#FFFFFF', fg: RED, font: 'Inter' }); b.position.set(0, -0.6, 0); qs.add(b); [-1.1, 1.1].forEach((x) => box(0.03, 0.9, 0.03, mat({ color: '#333' }), x, 0.3, 0, qs)); } O.scene.add(qs);
  const conf = []; for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshBasicMaterial({ color: [YEL, RED, '#2EC4B6', '#9B5DE5', '#FFFFFF'][i % 5], side: THREE.DoubleSide, toneMapped: false })); m.visible = false; conf.push(m); }
  const confetti = (scene, t, t0, z, y0 = 3.6, w = 3.2) => conf.forEach((m, i) => { if (m.parent !== scene) scene.add(m); const a = t - t0 - rnd(i) * 0.3; m.visible = a > 0 && a < 3; m.position.set((rnd(i * 3) - 0.5) * w, y0 - a * (1.2 + rnd(i * 7)), z + (rnd(i * 5) - 0.5) * 1.6); m.rotation.set(a * 6 + i, a * 5, i); });
  const noConf = () => conf.forEach((m) => (m.visible = false));
  const RACE = WD.meadow(E, { fenceOn: false }); RACE.sun.key.position.set(7, 13, 9); RACE.sun.key.target.position.set(0, 1, -3);
  const tower = (col, x) => { const g = new THREE.Group(); box(1.25, 1, 1.25, mat({ color: col, roughness: 0.5 }), 0, 0.5, 0, g); g.position.set(x, 0, -3); RACE.scene.add(g); return g; };
  const tN = tower(RED, -0.8), tH = tower('#3A3F6B', 0.8); const cBoss = P('boss'), cRival = P('c'); [cBoss, cRival].forEach((p) => RACE.scene.add(p.group));
  const aA = P('a'), aB = P('b'); [aA, aB].forEach((p) => O.scene.add(p.group)); const extrasOff = () => { [hL, hR, qs, aA.group, aB.group].forEach((g) => (g.visible = false)); noConf(); };
  extrasOff();

  // ── shots
  const c1 = 0, c2 = L(1) - 0.05, c3 = Wd('plus', 1) - 0.04, c4 = Wd('one', 1) - 0.1, c5 = L(2) - 0.06, c6 = L(3) - 0.06, c7 = L(4) - 0.05, c7b = Wd('lost', 4) - 0.04, c8 = L(5) - 0.04, c9 = L(6) - 0.05;

  const burst = (t, t0, boxz = 0.5) => envs.forEach((e, i) => { const raw = t - t0 - i * 0.07 + 0.95; e.visible = raw > 0; if (raw <= 0) return; const a = raw % 1.12;
    const an = (rnd(i * 5) - 0.5) * 2.3, sp = 2.1 + rnd(i * 9) * 1.4; e.position.set(Math.sin(an) * sp * a * 0.95, 1.0 + (2.9 + rnd(i * 3) * 1.9) * a - 2.9 * a * a, boxz + Math.cos(an) * sp * a * 0.9);
    e.rotation.set(a * (3 + rnd(i) * 3), a * (2 + rnd(i * 2) * 4), a * 2 * (i % 2 ? 1 : -1)); });
  add({ id: 'S01', at: c1, note: 'mailbox erupts with red envelopes', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); mb.lid.rotation.x = 1.9; burst(t, 0);
    yMom.at(-0.95, 0, -0.9).set({ mood: 'laugh', armL: [140, 15], armR: [135, 15], bob: Math.abs(Math.sin(t * 9)) * 26, blink: 0 });
    yDad.at(1.0, 0, -1.1).set({ mood: 'happy', armL: [120 + Math.sin(t * 12) * 20, 20], armR: [140, 10], bob: Math.abs(Math.sin(t * 9 + 1)) * 22 });
    yKid.at(0.48, 0, 0.55).set({ mood: 'laugh', legs: 'jump', armL: [150, 5], armR: [150, 5], bob: Math.abs(Math.sin(t * 8)) * 40 });
    shoot(Y.scene, yp, V3(-1.0, 1.0, 5.0), V3(0.55, 1.35, 3.3), V3(0, 1.6, -0.4), V3(0, 1.25, -0.4), k, LK.day, { fov: 52, t, shake: hit(t, 0, 0.07), roll: lerp(-0.08, 0.02, k) }); blit();
    rays(540, 900, lt / 0.45); hook(t);
  } });
  cue(0, 'slam', { gain: 0.8 }); cue(0.02, 'whoosh'); [0.18, 0.3, 0.44, 0.58].forEach((x, i) => cue(x, 'pop', { gain: 0.6, pan: i % 2 ? 0.5 : -0.5 })); cue(Wd('deal', 0), 'ding', { gain: 0.7 });

  add({ id: 'S02', at: c2, note: 'riding behind a flying envelope into the kid\'s hands', draw(lt, d, t, blit) {
    const k = clamp(lt / d), e0 = envs[0]; envs.forEach((e, i) => (e.visible = i === 0)); mb.lid.rotation.x = 1.9; mb.visible = false;
    const p = V3(Math.sin(k * 6.283) * 0.6, lerp(3.2, 1.72, eio(k)), lerp(8, -1.75, eio(k))); e0.position.copy(p); e0.rotation.set(-0.35 + Math.sin(t * 9) * 0.12, Math.sin(t * 7) * 0.25, Math.cos(k * 6.283) * -0.4 * (1 - k)); e0.scale.setScalar(lerp(1.25, 0.8, k));
    const c = k > 0.8; yKid.at(0, 0, -2.5).set({ mood: c ? 'laugh' : 'shock', armL: [150, 5], armR: [150, 5], legs: c ? 'jump' : 'stand', bob: c ? 30 : 0, look: [0, -0.6] }); yMom.at(-1.5, 0, -3.6).set({ mood: 'happy', armR: [120, 10] }); yDad.at(1.5, 0, -3.6).set({ mood: 'happy', armL: [120, 10] });
    shoot(Y.scene, yp, p.clone().add(V3(0.1, 0.55, 2.2)), p.clone().add(V3(0.1, 0.55, 2.2)), p.clone().add(V3(0, -0.15, -2)), null, 0, LK.day, { fov: 62, t, focus: 3, roll: Math.cos(k * 5) * 0.1 }); blit();
    mb.visible = true; e0.scale.setScalar(1); rays(540, 860, (lt * 2.2) % 1, 'rgba(255,255,255,0.55)', 20, 620); hook(t);
  } });
  cue(c2, 'whoosh'); cue(c2 + 0.1, 'slide', { dur: 0.75 }); cue(c3 - 0.17, 'plop');

  add({ id: 'S03', at: c3, note: 'TV lights up the living room', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); const on = eob(clamp(lt / 0.22)); glow.intensity = 26 * on * (1 + 0.12 * Math.sin(t * 17)); scr.material.color.setScalar(0.15 + 0.85 * clamp(on));
    rMom.at(-1.0, 0.12, -2.95); rDad.at(1.0, 0.12, -2.95); rKid.at(0, 0.3, -2.8);
    rMom.set({ mood: 'happy', legs: 'sit', armL: [40, -30], armR: [40, -30], blink: blink(t) }); rDad.set({ mood: 'laugh', legs: 'sit', armL: [120, 20], armR: [40, -30] }); rKid.set({ mood: 'laugh', legs: 'jump', armL: [150, 0], armR: [150, 0], bob: Math.abs(Math.sin(t * 9)) * 46 });
    shoot(R.scene, [rMom, rDad, rKid], V3(-1.5, 1.4, 2.6), V3(0.5, 1.6, 0.9), V3(0, 1.9, -5), V3(0, 1.65, -4), k, LK.room, { fov: 52, t, focus: 4.4 }); blit(); flash(t, c3, 0.12, 0.6); hook(t);
  } });
  cue(c3, 'whoosh', { gain: 0.7 }); cue(c3 + 0.06, 'sparkle', { dur: 0.6, gain: 0.8 });

  add({ id: 'S04', at: c4, note: 'ONE PRICE tag slams down', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); mb.lid.rotation.x = 1.9; burst(t, c4 - 0.1);
    yMom.at(-0.95, 0, -0.9).set({ mood: 'laugh', armL: [150, 5], armR: [30, 0], bob: 12 }); yDad.at(1.0, 0, -1.0).set({ mood: 'happy', armR: [150, 5], armL: [30, 0], blink: blink(t) }); yKid.at(-0.5, 0, 0.5).set({ mood: 'laugh', legs: 'jump', armL: [150, 5], armR: [150, 5], bob: Math.abs(Math.sin(t * 9)) * 40 });
    shoot(Y.scene, yp, V3(1.1, 1.2, 3.9), V3(0.3, 1.25, 3.0), V3(0, 1.75, -0.6), null, k, LK.day, { fov: 54, t, shake: hit(t, c4 + 0.1, 0.08), roll: 0.03 }); blit();
    const w = clamp(lt / 0.16); slab('1 PRICE', 540, 480, 170, '#16C172', '#FFFFFF', { rot: -0.06, sc: lerp(2.4, 1, eo(w)) + 0.02 * Math.sin(t * 9) }); rays(540, 480, (lt - 0.12) / 0.4, 'rgba(255,240,150,0.9)');
  } });
  cue(c4 + 0.12, 'stamp'); cue(c4 + 0.12, 'ding', { gain: 0.9 });

  const bossRoom = (l, s) => { extrasOff(); lever.visible = lever.sign.visible = l; sheet.visible = s; spot.visible = s; };
  add({ id: 'S05', at: c5, note: 'boss grabs the price lever', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); bossRoom(true, false); const g = eo(seg(lt, 0.45, 0.8)); arm.rotation.z = 0.75;
    Bs.at(-0.5, 0, -2.95).set({ mood: 'sly', armR: [lerp(20, 118, g), lerp(-60, 0, g)], armL: [30, -60], look: [0.8, 0.2], lean: g * 4 });
    shoot(O.scene, [Bs], V3(-1.0, 1.5, 2.0), V3(0.25, 1.4, 0.45), V3(0.1, 1.35, -3), V3(0.18, 1.35, -3), k, LK.room, { fov: 48, t }); blit();
  } });
  cue(c5, 'whoosh'); cue(c5 + 0.55, 'tock'); cue(c5 + 0.15, 'heartbeat', { gain: 0.7 });

  const tPct = Wd('percent', 3);
  add({ id: 'S06', at: c6, note: 'lever slams, +60% counter', draw(lt, d, t, blit) {
    const g = clamp(lt / 0.13), k = eo(clamp(lt / 0.3)); bossRoom(true, false); arm.rotation.z = lerp(0.75, -1.05, eo(g));
    Bs.at(-0.5, 0, -2.95).set({ mood: 'laugh', armR: [lerp(92, 70, g), 0], armL: [130, 20], look: [0.5, 0], bob: 8 * Math.sin(t * 20) });
    shoot(O.scene, [Bs], V3(0.25, 1.4, 0.45), V3(0.3, 0.95, 1.0), V3(0.18, 1.35, -3), V3(0.2, 1.75, -3), k, LK.room, { fov: lerp(48, 58, k), t, shake: hit(t, c6 + 0.1, 0.13, 0.6), roll: lerp(0, -0.09, k) }); blit();
    ctx.save(); const gr = ctx.createRadialGradient(540, 700, 300, 540, 900, 1150); gr.addColorStop(0, 'rgba(227,36,47,0)'); gr.addColorStop(1, 'rgba(227,20,40,0.72)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore();
    const n = Math.round(60 * eo(clamp((t - c6) / (tPct - c6 + 0.05)))), pop = 1 + 0.16 * Math.max(0, 1 - Math.abs(t - tPct - 0.08) / 0.12);
    rays(540, 470, (lt - 0.05) / 0.5, 'rgba(255,220,60,0.95)', 30); txt(`+${n}%`, 540, 450, 300, YEL, { rot: -0.05, sc: lerp(0.5, 1, eob(clamp(lt / 0.2))) * pop, stroke: 0.14 }); flash(t, c6 + 0.08, 0.1, 0.7);
  } });
  cue(c6 + 0.08, 'slam', { gain: 1.1 }); cue(c6 + 0.05, 'stamp'); cue(c6 + 0.1, 'zip', { gain: 0.9 }); cue(tPct + 0.05, 'ding');

  const mobShot = (t, z, mood) => mob.forEach((p, i) => { p.at(p.o[0], 0, z + p.o[1]); 
    p.set({ mood: i % 4 === 3 ? 'shock' : mood, legs: 'run', phase: t * 13 + i * 1.7, armR: [150 + Math.sin(t * 15 + i) * 14, 5], armL: [70 + Math.sin(t * 13 + i) * 30, -40], talk: talk(t + i) }); const b = p.sign; b.position.set(p.group.position.x + 0.42, 1.75 + Math.sin(t * 15 + i) * 0.07, p.group.position.z - 0.12); b.rotation.z = Math.sin(t * 15 + i) * 0.12 - 0.08; b.scale.setScalar(i % 2 === 0 || i === 3 ? 1 : 0.0001); });
  add({ id: 'S07', at: c7, note: 'the crowd charges down the street', draw(lt, d, t, blit) {
    const k = clamp(lt / d), z = lerp(-6.6, -4.4, k); mobShot(t, z, 'angry');
    sEnv.forEach((e, i) => { const a = (t - c7) + rnd(i) * 0.5; e.position.set((rnd(i * 3) - 0.5) * 5, 1.5 + 4.6 * a - 5 * a * a, z + a * 4 - rnd(i * 5) * 3); e.rotation.set(a * 9, a * 7, i); });
    shoot(ST.scene, mob, V3(0.9, 0.9, 1.0), V3(-0.3, 1.0, -0.6), V3(0, 1.75, -7), V3(0, 1.65, -5.5), k, LK.day, { fov: 54, t, shake: 0.028, roll: 0.05 }); blit();
  } });
  cue(c7, 'whoosh'); for (let i = 0; i < 7; i++) cue(c7 + i * 0.17, 'thud', { gain: 0.55, pan: i % 2 ? 0.4 : -0.4 });
  add({ id: 'S08', at: c7b, note: 'punch in on two furious faces', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / 0.22)); mobShot(t, -4.2, 'angry'); sEnv.forEach((e, i) => { const a = lt + 0.1 + rnd(i) * 0.4; e.position.set((rnd(i * 3) - 0.5) * 4, 2.6 - a * 1.6 + rnd(i) * 1, -4 + a * 3); e.rotation.set(a * 9, a * 7, i); });
    shoot(ST.scene, mob, V3(-0.2, 1.25, -0.8), V3(0, 1.3, -1.95), V3(0, 1.45, -4.3), null, k, LK.day, { fov: 52, t, shake: hit(t, c7b, 0.1, 0.5) + 0.012, roll: -0.06 }); blit(); rays(540, 900, lt / 0.5, 'rgba(255,60,60,0.85)', 30, 520);
  } });
  cue(c7b, 'slam', { gain: 0.9 });

  const wS = Wd('sorry', 5);
  add({ id: 'S09', at: c8, note: 'boss apologises on camera, sweating', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); bossRoom(false, false); dk.visible = true; Bs.at(0, 0, -3.4).set({ mood: 'shock', tears: t > wS ? 1 : 0, sweat: 1, armL: [lerp(30, 62, clamp((t - wS) / 0.2)), -115], armR: [lerp(30, 62, clamp((t - wS) / 0.2)), -115], talk: talk(t), look: [0, 0] });
    shoot(O.scene, [Bs], V3(0, 1.45, -0.3), V3(0, 1.45, -1.45), V3(0, 1.2, -3.4), null, k, LK.room, { fov: 46, t }); blit(); dk.visible = false;
    ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 12; ctx.lineCap = 'round'; [[70, 330, 1, 1], [1010, 330, -1, 1], [70, 1210, 1, -1], [1010, 1210, -1, -1]].forEach(([x, y, a, b]) => { ctx.beginPath(); ctx.moveTo(x + a * 110, y); ctx.lineTo(x, y); ctx.lineTo(x, y + b * 110); ctx.stroke(); }); ctx.restore();
    if ((t * 2.2) % 1 < 0.6) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(130, 415, 24, 0, 7); ctx.fill(); } txt('REC', 230, 417, 64);
  } });
  cue(c8, 'whoosh', { gain: 0.7 }); cue(wS, 'boing', { gain: 0.7 });


  add({ id: 'S10', at: c9, note: 'one board splits into STREAM and DVDs', draw(lt, d, t, blit) {
    const w = Wd('split', 6) + 0.02, k = clamp(lt / d), s = eob(clamp((t - w) / 0.22)); bossRoom(false, false); hL.visible = hR.visible = true;
    hL.position.set(-0.75 - 0.28 * s, 2.15 + 0.03 * Math.sin(t * 8), -4.1); hR.position.set(0.75 + 0.28 * s, 2.15 - 0.12 * s, -4.1); hL.rotation.z = 0.1 * s; hR.rotation.z = -0.14 * s;
    Bs.at(0, 0, -3.0).set({ mood: t > w ? 'proud' : 'smug', armL: [lerp(30, 118, s), 10], armR: [lerp(30, 118, s), 10], bob: s * 10 });
    shoot(O.scene, [Bs], V3(0.5, 1.2, 2.6), V3(-0.15, 1.3, 1.7), V3(0, 1.65, -3.6), null, eio(k), LK.room, { fov: 56, t, shake: hit(t, w, 0.1), roll: 0.03 }); blit(); rays(540, 700, (t - w) / 0.4, 'rgba(255,255,255,0.9)'); flash(t, w, 0.1, 0.6);
  } });
  cue(c9, 'whoosh', { gain: 0.7 }); cue(Wd('split', 6), 'slam', { gain: 0.9 });
  const c11 = L(7) - 0.05, c12 = L(8) - 0.05, c13 = L(9) - 0.05, c14 = L(10) - 0.05, c15 = L(11) - 0.05, c16 = L(12) - 0.05, c17 = L(13) - 0.05, c17b = Wd('streaming', 13) - 0.05, c18 = L(14) - 0.05, c19 = L(15) - 0.05, c20 = L(16) - 0.05;
  add({ id: 'S11', at: c11, note: 'boss tugs a covered sign', draw(lt, d, t, blit) {
    const k = clamp(lt / d); bossRoom(false, true); Bs.at(-1.2, 0, -3.6).set({ mood: 'proud', talk: talk(t) * 0.4, armR: [105 + Math.sin(t * 24) * 8 * k, 0], armL: [30, -60], look: [0.6, 0] }); sheet.rotation.z = Math.sin(t * 24) * 0.02 * k;
    shoot(O.scene, [Bs], V3(-1.3, 1.4, 2.0), V3(-0.4, 1.35, 0.5), V3(-0.6, 1.6, -4), V3(-0.35, 1.75, -4), eio(k), LK.room, { fov: 56, t, shake: 0.012 * k }); blit(); sheet.rotation.z = 0;
    const q = clamp((lt - 0.35) / 0.2); if (q > 0) txt('?', 735, 660, 400, YEL, { rot: Math.sin(t * 7) * 0.08, sc: lerp(0.2, 1, eob(q)), stroke: 0.11 });
  } });
  cue(c11, 'whoosh', { gain: 0.6 }); cue(c11 + 0.35, 'boing', { gain: 0.6 }); cue(c11 + 0.9, 'heartbeat');
  add({ id: 'S12', at: c12, note: 'QWIKSTER sign drops, confetti', draw(lt, d, t, blit) {
    bossRoom(false, false); const f = eob(clamp(lt / 0.22)); qs.visible = true; qs.position.set(0, lerp(5.2, 3.15, f), -3.9); qs.rotation.z = 0.12 * Math.exp(-lt * 4) * Math.sin(lt * 22); confetti(O.scene, t, c12 + 0.05, -3.2);
    Bs.at(0, 0, -3.1).set({ mood: 'laugh', armL: [145, 10], armR: [145, 10], bob: Math.abs(Math.sin(t * 9)) * 26 });
    shoot(O.scene, [Bs], V3(0, 1.0, 1.0), V3(0, 1.15, 0.6), V3(0, 1.85, -3.6), null, eo(clamp(lt / d)), LK.room, { fov: 60, t, shake: hit(t, c12 + 0.12, 0.12), roll: -0.03 }); blit(); rays(540, 620, (lt - 0.1) / 0.45, 'rgba(255,220,60,0.95)', 30); flash(t, c12 + 0.1, 0.1, 0.7);
  } });
  cue(c12 + 0.1, 'slam', { gain: 1 }); cue(c12 + 0.18, 'sparkle', { dur: 0.7 });
  add({ id: 'S13', at: c13, note: 'deadpan family stare', draw(lt, d, t, blit) {
    burst(t, 1e9); mb.visible = false; yMom.at(-0.62, 0, -0.9).set({ mood: 'neutral', blink: lt > 0.35 && lt < 0.47 ? 1 : 0, armL: [10, 0], armR: [10, 0] }); yDad.at(0.62, 0, -1.0).set({ mood: 'tired', blink: lt > 0.75 && lt < 0.87 ? 1 : 0, armL: [10, 0], armR: [10, 0], look: [-0.6, 0] }); yKid.at(0.02, 0, -0.35).set({ mood: 'neutral', blink: lt > 0.5 && lt < 0.6 ? 1 : 0, armL: [10, 0], armR: [10, 0] });
    shoot(Y.scene, yp, V3(0, 1.35, 2.5), V3(0, 1.4, 1.6), V3(0, 0.95, -0.9), null, clamp(lt / d), LK.day, { fov: 50, t }); blit(); mb.visible = true;
  } });
  cue(c13 + 0.05, 'chirp', { dur: 0.9, gain: 0.7 });
  const win = (x, y, w, h, col, title, k, rot) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = eob(clamp(k)); ctx.scale(s, s); ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 16, w, h, 26); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.save(); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, 74); ['#fff', '#fff', '#fff'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-w / 2 + 40 + i * 36, -h / 2 + 38, 11, 0, 7); ctx.fill(); }); ctx.restore(); ctx.fillStyle = col; ctx.font = `900 ${title.length > 8 ? 62 : 70}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, 0, 40); ctx.restore(); };
  const wB = Wd('two', 10), wBl = Wd('bills', 10) - 0.2;
  add({ id: 'S14', at: c14, note: 'two websites, two bills pile on dad', draw(lt, d, t, blit) {
    const k = clamp(lt / d); glow.intensity = 14; scr.material.color.setScalar(0.5); rMom.group.visible = rKid.group.visible = false; rDad.at(0, 0, -2.0).set({ mood: t > wBl ? 'dizzy' : 'worried', sweat: 1, armL: [120, 30], armR: [120, 30], lean: Math.sin(t * 9) * 4 });
    shoot(R.scene, [rDad], V3(0, 1.3, 1.4), V3(0, 1.35, 0.6), V3(0, 1.75, -2), null, eio(k), LK.room, { fov: 54, t, shake: hit(t, wBl, 0.06), roll: 0.04 * Math.sin(t * 5) }); blit(); rMom.group.visible = rKid.group.visible = true;
    win(290, 330, 440, 290, RED, 'NETFLIX', (t - wB) / 0.18, -0.06); win(790, 400, 440, 290, '#2F80ED', 'QWIKSTER', (t - wB - 0.2) / 0.18, 0.06);
    [[250, 640, -0.12, 0], [830, 700, 0.1, 0.15]].forEach(([x, y, a, o]) => { const q = clamp((t - wBl - o) / 0.14); if (q > 0) slab('BILL', x, y, 100, YEL, INK, { rot: a, sc: lerp(2, 1, eo(q)) }); });
  } });
  cue(c14, 'whoosh', { gain: 0.6 }); cue(wB, 'pop'); cue(wB + 0.2, 'pop'); cue(wBl, 'stamp'); cue(wBl + 0.15, 'stamp');
  const w8 = Wd('eight', 11), wq = Wd('quit', 11);
  add({ id: 'S15', at: c15, note: 'crowd storms off, counter drops', draw(lt, d, t, blit) {
    const k = clamp(lt / d); mob.forEach((p, i) => { p.sign.scale.setScalar(0.0001); const s = i % 2 ? 1 : -1, x = s * (0.35 + (i >> 1) * 0.28 + Math.max(0, lt - 0.12 - (9 - i) * 0.09) * (1.5 + (i % 3) * 0.35)); p.at(x, 0, -2.6 + p.o[1]); p.set({ mood: 'angry', legs: 'walk', phase: t * 10 + i * 1.7, lean: s * 6, armL: [25, 0], armR: [i % 3 === 0 ? 150 : 25, 5], look: [s * 0.9, 0] }); });
    sEnv.forEach((e, i) => { const a = (t - c15 - rnd(i) * 1.1); e.visible = a > 0; e.position.set((rnd(i * 3) - 0.5) * 3.6, Math.max(0.05, 2.4 + 2 * a - 5 * a * a), -2.6 - rnd(i * 5) * 3); e.rotation.set(a < 0.95 ? a * 9 : -1.5, a < 0.95 ? a * 7 : 0, i); });
    shoot(ST.scene, mob, V3(0, 1.3, 1.2), V3(0, 2.3, 1.4), V3(0, 1.5, -5), V3(0, 1.3, -5), eio(k), LK.day, { fov: 54, t }); blit(); sEnv.forEach((e) => (e.visible = true));
    const q = eo(clamp((t - w8) / (wq - w8))); if (t > w8 - 0.05) txt('-' + Math.round(q * 800).toLocaleString('en-US') + (q > 0 ? ',000' : ''), 540, 430, 170, '#FF4D57', { rot: -0.04, sc: 1 + 0.12 * Math.max(0, 1 - Math.abs(t - wq) / 0.12), stroke: 0.16 }); if (t > w8 - 0.05) slab('SUBSCRIBERS', 540, 590, 62, '#fff', INK, { rot: -0.04 });
  } });
  cue(c15, 'whoosh'); cue(w8, 'slide', { dur: 1.1 }); cue(wq, 'thud');
  const wd = Wd('dead', 12);
  add({ id: 'S16', at: c16, note: 'the sign swings on one hook, then crashes', draw(lt, d, t, blit) {
    bossRoom(false, false); qs.visible = true; const sw = eo(clamp((lt - 0.25) / 0.3)), f = clamp((t - wd + 0.16) / 0.18); qs.position.set(0.35, lerp(3.15, 1.15, f * f), -3.9); qs.rotation.z = -(0.35 * sw + 0.09 * Math.sin(lt * 9) * sw * (1 - f)) - f * 0.1;
    Bs.at(-1.05, 0, -3.3).set({ mood: t > wd ? 'dizzy' : 'shock', sweat: 1, armL: [lerp(20, 130, f), -40], armR: [lerp(20, 130, f), -40], look: [0.8, -0.6] });
    shoot(O.scene, [Bs], V3(-0.3, 1.3, 1.9), V3(0, 1.3, 1.2), V3(-0.1, 1.75, -3.7), V3(-0.1, 1.4, -3.7), eio(clamp(lt / d)), LK.room, { fov: 58, t, shake: hit(t, wd + 0.02, 0.16, 0.5), roll: 0.05 }); blit(); rays(620, 1050, (t - wd) / 0.4, 'rgba(255,255,255,0.8)', 26, 480);
    if (t < wd) slab('3 WEEKS LATER', 540, 300, 84, YEL, INK, { rot: -0.03, sc: lerp(0.4, 1, eob(clamp(lt / 0.18))) }); else { const q = clamp((t - wd) / 0.14); txt('DEAD', 540, 380, 250, '#FF4D57', { rot: -0.1, sc: lerp(2, 1, eo(q)) }); }
  } });
  cue(c16, 'whoosh', { gain: 0.6 }); cue(c16 + 0.3, 'boing'); cue(wd, 'slam', { gain: 1.2 }); cue(wd + 0.06, 'thud');
  add({ id: 'S17', at: c17, note: 'dark room, boss has the idea', draw(lt, d, t, blit) {
    const k = clamp(lt / d), on = clamp((t - Wd('right', 13)) / 0.12); bossRoom(false, true); sheet.visible = false; Bs.at(0, 0, -3.0).set({ mood: on ? 'smug' : 'worried', look: [0, on ? -0.8 : 0.5], armR: [lerp(20, 140, eo(on)), 10], armL: [30, -60] });
    shoot(O.scene, [Bs], V3(0.5, 1.5, 0.6), V3(0, 1.45, -0.9), V3(0, 1.6, -3), null, eio(k), { ...LK.room, exposure: lerp(0.55, 1.05, on) }, { fov: 50, t }); blit();
    if (on > 0) { txt('!', 770, 520, 330, YEL, { rot: 0.14, sc: eob(on), stroke: 0.12 }); rays(540, 760, (t - Wd('right', 13)) / 0.5, 'rgba(255,230,120,0.9)'); }
  } });
  cue(c17, 'whoosh', { gain: 0.5 }); cue(Wd('right', 13), 'ding', { gain: 1 });
  add({ id: 'S17b', at: c17b, note: 'push into the glowing TV, family cheering', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); glow.intensity = 30; scr.material.color.setScalar(1); rMom.at(-1.0, 0.12, -2.95).set({ mood: 'happy', legs: 'sit', armL: [40, -30], armR: [120, 10] }); rDad.at(1.0, 0.12, -2.95).set({ mood: 'laugh', legs: 'sit', armL: [140, 10], armR: [40, -30] }); rKid.at(0, 0.3, -2.8).set({ mood: 'laugh', legs: 'jump', armL: [150, 0], armR: [150, 0], bob: Math.abs(Math.sin(t * 9)) * 40 });
    shoot(R.scene, [rMom, rDad, rKid], V3(0.9, 1.7, 1.9), V3(-0.4, 1.7, 0.4), V3(0, 1.8, -5), V3(0, 2.0, -5), k, LK.room, { fov: 54, t, focus: 4.4 }); blit(); flash(t, c17b, 0.12, 0.6);
  } });
  cue(c17b, 'whoosh'); cue(c17b + 0.1, 'sparkle', { dur: 0.6 });
  const wo = Wd('own', 14);
  add({ id: 'S18', at: c18, note: 'on set: actors, boss directing, ACTION', draw(lt, d, t, blit) {
    const k = clamp(lt / d); bossRoom(false, true); [aA, aB].forEach((p) => (p.group.visible = true)); sheet.position.x = 0; sheet.scale.set(1.15, 1, 1);
    aA.at(-0.55, 0, -3.7).set({ mood: 'proud', armR: [120, 20], armL: [60, -70], talk: talk(t) }); aB.at(0.6, 0, -3.7).set({ mood: 'shock', armL: [130, -40], armR: [130, -40] }); Bs.at(-0.62, 0, -2.0).set({ mood: 'happy', armR: [105, 10], armL: [40, -60], look: [0.9, 0] });
    shoot(O.scene, [Bs, aA, aB], V3(1.4, 1.6, 1.7), V3(0.4, 1.4, 1.0), V3(-0.1, 1.5, -3.6), null, eio(k), LK.room, { fov: 56, t }); blit(); sheet.position.x = 0.25; sheet.scale.set(0.72, 1, 1);
    const q = clamp((t - wo + 0.05) / 0.16); if (q > 0) { ctx.save(); ctx.translate(540, 430); ctx.rotate(-0.05); const s = lerp(1.9, 1, eo(q)); ctx.scale(s, s); ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-310, -60, 620, 230, 20); ctx.fill(); ctx.save(); ctx.translate(-310, -66); ctx.rotate(-0.32 * (1 - eo(clamp((t - wo - 0.2) / 0.09)))); ctx.beginPath(); ctx.rect(0, -70, 620, 66); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip(); ctx.fillStyle = INK; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(i * 100, 0); ctx.lineTo(i * 100 + 50, 0); ctx.lineTo(i * 100 + 90, -72); ctx.lineTo(i * 100 + 40, -72); ctx.fill(); } ctx.restore(); ctx.fillStyle = YEL; ctx.font = '900 104px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ORIGINAL', 0, 58, 580); ctx.restore(); }
  } });
  cue(c18, 'whoosh', { gain: 0.7 }); cue(wo + 0.27, 'tock', { gain: 1.4 }); cue(wo + 0.27, 'stamp', { gain: 0.7 });
  const wp = Wd('passed', 15);
  add({ id: 'S19', at: c19, note: 'two towers race: Netflix passes HBO', draw(lt, d, t, blit) {
    const a = eio(clamp((t - c19) / (wp - c19 + 0.1))), g = eob(clamp((t - wp) / 0.3)), hN = lerp(0.6, 2.2, a) + 0.75 * g, hH = lerp(1.7, 2.3, a); tN.scale.y = hN; tH.scale.y = hH; const won = t > wp;
    cBoss.at(-0.8, hN, -3).set({ mood: won ? 'laugh' : 'worried', armL: [won ? 150 : 40, 5], armR: [won ? 150 : 40, 5], bob: won ? Math.abs(Math.sin(t * 10)) * 26 : 0, sweat: won ? 0 : 1 }); cRival.at(0.8, hH, -3).set({ mood: won ? 'shock' : 'smug', armL: [30, won ? 60 : -60], armR: [30, won ? 60 : -60], look: [-0.8, 0] }); confetti(RACE.scene, t, wp + 0.05, -2.4, 6.2, 4);
    shoot(RACE.scene, [cBoss, cRival], V3(1.1, 1.0, 3.6), V3(-0.2, 1.2, 4.2), V3(0, 2.2, -3), V3(0, 2.75, -3), eio(clamp(lt / d)), LK.day, { fov: 50, t, shake: hit(t, wp, 0.1), roll: -0.03 }); blit(); rays(420, 640, (t - wp) / 0.45, 'rgba(255,230,90,0.95)');
    slab('NETFLIX', 290, 1110, 72, RED, '#fff'); slab('HBO', 790, 1110, 72, '#3A3F6B', '#fff'); if (won) { const q = eob(clamp((t - wp) / 0.18)); txt('29.2M', 290, 1220, 100, YEL, { sc: q }); txt('28.7M', 790, 1220, 84, '#fff', { sc: q }); txt('US SUBSCRIBERS', 540, 1475, 52, '#fff', { sc: q }); }
  } });
  cue(c19, 'whoosh'); cue(c19 + 0.1, 'slide', { dur: 1.1 }); cue(wp, 'slam', { gain: 0.8 }); cue(wp + 0.05, 'sparkle', { dur: 0.9 }); cue(wp + 0.1, 'ding');
  const yq = new THREE.Group(); { const b = WD.signBoard('QWIKSTER', { w: 1.7, h: 0.6, bg: '#FFFFFF', fg: RED, font: 'Inter' }); yq.add(b); box(0.09, 1.0, 0.09, mat({ color: '#B07A48' }), 0, -0.6, -0.05, yq); } Y.scene.add(yq); yq.visible = false;
  const wt = Wd('terrible', 16);
  add({ id: 'S20', at: c20, note: 'back in the yard: the sign tips over; loops to frame 0', draw(lt, d, t, blit) {
    noConf(); const f = clamp((t - wt) / 0.35); burst(t - T.dur, 0); mb.lid.rotation.x = 1.9; yq.visible = true; yq.scale.setScalar(0.78); yq.position.set(-0.5, lerp(0.95, 0.3, f * f), 0.45); yq.rotation.set(-1.15 * f * f, 0.1, 0.12 + 0.1 * f);
    yMom.at(-0.95, 0, -0.9).set({ mood: 'laugh', armL: [140, 15], armR: [135, 15], bob: Math.abs(Math.sin(t * 9)) * 20 }); yDad.at(1.0, 0, -1.1).set({ mood: 'happy', armL: [120, 20], armR: [140, 10] }); yKid.at(0.48, 0, 0.35).set({ mood: 'laugh', legs: 'jump', armL: [150, 5], armR: [150, 5], bob: Math.abs(Math.sin(t * 8)) * 40 });
    shoot(Y.scene, yp, V3(0.2, 1.25, 4.3), V3(-1.0, 1.0, 5.0), V3(-0.05, 1.35, -0.4), V3(0, 1.6, -0.4), eio(clamp(lt / d)), LK.day, { fov: 52, t, shake: hit(t, wt + 0.3, 0.05), roll: -0.05 }); blit(); yq.visible = false;
    if (t < wt) slab('RIGHT IDEA', 540, 300, 104, '#16C172', '#fff', { rot: -0.04, sc: eob(clamp(lt / 0.16)) }); else slab('TERRIBLE NAME', 540, 300, 104, RED, '#fff', { rot: 0.03, sc: lerp(1.5, 1, eo(clamp((t - wt) / 0.14))) });
    slab('AGREE OR DISAGREE?', 540, 445, 54, YEL, INK, { sc: eob(clamp((lt - 0.2) / 0.2)) }); txt('FOLLOW for tomorrow\'s story', 540, 535, 44, '#fff', { al: clamp((lt - 0.35) / 0.2) });
  } });
  cue(c20, 'whoosh', { gain: 0.7 }); cue(c20 + 0.05, 'ding', { gain: 0.8 }); cue(wt, 'stamp'); cue(wt + 0.33, 'thud');

  return { shots: S, cues: CUES };
}
