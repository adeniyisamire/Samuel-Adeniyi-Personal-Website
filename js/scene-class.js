// Four design class projects in 3D, built from the measurements in my drawings and part charts.
import { label } from './view3d.js';

const panel = w => { const p = w.box.closest('[data-demo]'); return { p, on: (a, f) => p.querySelectorAll(`[data-do="${a}"]`).forEach(b => b.addEventListener('click', () => { f(b); w.redraw(); })), play: p.querySelector('[data-do="play"]'), bar: p.querySelector('input[type=range]'), say: p.querySelector('output') }; };
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, mix = (a, b, t) => a + (b - a) * t, toward = (a, b, dt, k = 6) => Math.abs(b - a) < .0008 ? b : a + (b - a) * (1 - Math.exp(-dt * k));
const kit = T => {
  const m = (color, o) => new T.MeshStandardMaterial({ color, roughness: .55, ...o }), add = (to, geo, mat, x = 0, y = 0, z = 0, id) => { const q = new T.Mesh(geo, mat); q.position.set(x, y, z); if (id) q.userData.id = id; to.add(q); return q; };
  const round = (a, b, r, S = T.Shape, x = 0, y = 0) => { const q = new S(), l = x - a / 2, t = y - b / 2; q.moveTo(l + r, t); q.lineTo(l + a - r, t); q.quadraticCurveTo(l + a, t, l + a, t + r); q.lineTo(l + a, t + b - r); q.quadraticCurveTo(l + a, t + b, l + a - r, t + b); q.lineTo(l + r, t + b); q.quadraticCurveTo(l, t + b, l, t + b - r); q.lineTo(l, t + r); q.quadraticCurveTo(l, t, l + r, t); return q; };
  const push = (shape, depth, o) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 14, ...o }), tube = (pts, r, n = 40, k = 10) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, k);
  return { m, add, round, push, tube, box: (a, b, c) => new T.BoxGeometry(a, b, c), rod: (r, h, n = 36, r2 = r) => new T.CylinderGeometry(r2, r, h, n) };
};

// ---------- orca automaton. One unit is an inch in the numbers below, then everything is scaled up.
// My egg-shaped cam: distance from the axle every 3 degrees, traced from the drawing. The other half mirrors it.
const EGG = [.799, .804, .808, .815, .821, .828, .833, .84, .847, .854, .862, .869, .878, .885, .891, .898, .904, .912, .918, .925, .93, .937, .945, .953, .961, .965, .971, .976, .984, .99, .998, 1.008, 1.019, 1.029, 1.038, 1.047, 1.057, 1.069, 1.082, 1.096, 1.11, 1.124, 1.139, 1.155, 1.175, 1.197, 1.221, 1.246, 1.272, 1.299, 1.33, 1.362, 1.395, 1.43, 1.466, 1.502, 1.534, 1.562, 1.584, 1.599, 1.606];
const egg = a => { let d = a * 180 / Math.PI % 360; if (d < 0) d += 360; if (d > 180) d = 360 - d; const i = Math.min(59, Math.floor(d / 3)); return mix(EGG[i], EGG[i + 1], d / 3 - i); };
// Snail cam 2: half a circle of radius 1, then a curve of radius 0.75 that ends half an inch lower.
const snail = a => { const y = Math.sin(a), x = Math.cos(a); return x <= 1e-9 ? 1 : -.25 * y + Math.sqrt(.0625 * y * y + .5); };
export function lift(shape, n = 240) {
  const N = 720, pts = [...Array(N)].map((_, i) => { const a = i / N * Math.PI * 2, r = shape(a); return [r * Math.cos(a), r * Math.sin(a)]; }), R = .16;
  if (shape === snail) for (let i = 0; i <= 50; i++) pts.push([0, .5 + i / 100]);
  return [...Array(n)].map((_, k) => { const q = k / n * Math.PI * 2, c = Math.cos(q), s = Math.sin(q); let h = 0; for (const [a, b] of pts) { const z = b * s - a * c; if (Math.abs(z) < R) h = Math.max(h, b * c + a * s + Math.sqrt(R * R - z * z) - R); } return h; });
}
export { egg, snail };

export async function orca(w) {
  const { T, scene, s, look, calm } = w, ui = panel(w), { m, add, push, box, rod } = kit(T), root = new T.Group(); root.scale.setScalar(60); scene.add(root);
  const wood = m('#d9b88c', { roughness: .8 }), blue = m('#2747c9', { roughness: .4 }), pink = m('#d43a86', { roughness: .5 }), dark = m('#20242e'), wall = m('#8fb4e6', { transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false }), edge = new T.LineBasicMaterial({ color: '#7f9fdc', transparent: true, opacity: .8 });
  w.skin(on => { edge.color.set(on ? '#3f64b8' : '#7f9fdc'); wall.color.set(on ? '#6f9be0' : '#8fb4e6'); });
  [[5, .25, 4, 0, .125, 0], [5, .25, 4, 0, 4.375, 0], [.25, 4, 4, -2.375, 2.25, 0], [.25, 4, 4, 2.375, 2.25, 0], [4.5, 4, .25, 0, 2.25, -1.875]].forEach(([a, b, c, x, y, z]) => { const g = box(a, b, c); add(root, g, wall, x, y, z); const l = new T.LineSegments(new T.EdgesGeometry(g), edge); l.position.set(x, y, z); root.add(l); });
  const Y = 2.27, axle = new T.Group(); axle.position.y = Y; root.add(axle); add(axle, rod(.125, 5.75), wood).rotation.z = Math.PI / 2;
  const hub = add(axle, rod(.32, .3), blue, 2.95, 0, 0); hub.rotation.z = Math.PI / 2; add(axle, box(.22, 1.35, .34), blue, 3.05, .55, 0); add(axle, rod(.16, .9), blue, 3.5, 1.1, 0).rotation.z = Math.PI / 2;
  const cam = (shape, mat) => { const q = new T.Shape(), n = 180; for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + 1e-6 + i / n * (Math.PI * 2 - 2e-6), r = shape(a); q[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } const g = push(q, .25); g.rotateY(Math.PI / 2); g.translate(-.125, 0, 0); return new T.Mesh(g, mat); };
  try { await document.fonts.load('600 16px Inter'); } catch {}
  const tag = new T.MeshBasicMaterial({ map: label(T, [['SA', 10, 15, '#fff']], 24, 20, { px: 8 }), transparent: true });
  // name, place along the axle, cam, lift table, turn of this cam on the axle
  const EL = lift(egg), SL = lift(snail), PART = [['Head', -1.5, egg, EL, 0, wood], ['Body', -.5, snail, SL, .12, wood], ['Back fin', .5, snail, SL, .3, pink], ['Tail', 1.5, egg, EL, .5, pink]];
  // the whale: black on top, pale underneath
  const top = new T.Color('#2b3242'), belly = new T.Color('#f4ecd8'), skin = m('#ffffff', { vertexColors: true, roughness: .5, side: T.DoubleSide }), pale = m('#f4ecd8'), body = m('#2b3242', { roughness: .5, side: T.DoubleSide });
  const PROF = [[-2, .04], [-1.95, .16], [-1.85, .26], [-1.7, .35], [-1.3, .5], [-.9, .62], [-.3, .72], [.2, .755], [.7, .755], [1.25, .72], [2, .52], [2.7, .3], [2.95, .24]], rad = x => { let i = 1; while (i < PROF.length - 1 && PROF[i][0] < x) i++; const [a, b] = [PROF[i - 1], PROF[i]]; return mix(a[1], b[1], Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])))); };
  function hull(x0, x1) {
    const n = 60, k = 150, pos = [], col = [], idx = [], ring = (x, f) => { for (let j = 0; j <= k; j++) { const a = j / k * Math.PI * 2, r = rad(x) * f, y = Math.sin(a), z = Math.cos(a), c = y < -.3 - .25 * Math.sin((x + 2) * 1.6) ? belly : top; pos.push(x, y * r, z * r * .92); col.push(c.r, c.g, c.b); } };
    ring(x0, 0); for (let i = 0; i <= n; i++) ring(mix(x0, x1, i / n), 1); ring(x1, 0); for (let i = 0; i < n + 2; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); const f = g.toNonIndexed(); f.computeVertexNormals(); g.computeVertexNormals(); return new T.Mesh(g, skin);
  }
  const fin = (pts, d) => { const q = new T.Shape(); q.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 2) q.quadraticCurveTo(...pts[i], ...pts[i + 1]); return push(q, d); };
  const move = PART.map(([name, x, shape, H, off, mat], i) => {
    const c = cam(shape, mat); c.position.x = x; c.rotation.x = off * Math.PI * 2; axle.add(c); if (shape === egg) { const t = add(c, new T.PlaneGeometry(.6, .5), tag, .13, 0, .85); t.rotation.y = Math.PI / 2; }
    const f = new T.Group(); f.position.x = x; root.add(f); const roll = add(f, rod(.16, .5), dark, 0, .16, 0); roll.rotation.z = Math.PI / 2; add(f, box(.5, .24, .34), dark, 0, .29, 0); const up = shape === egg ? 3.4 : 3.85; add(f, box(.2, up - .2, .2), wood, 0, up / 2 + .2, 0);
    add(root, rod(.42, 1, 40, .32), blue, x, 5, 0);
    const o = new T.Group(); o.position.y = up; f.add(o); const at = q => q - x;
    const h = [[-2, -.92], [-.86, .16], [.24, 1.25], [1.29, 2.95]][i], g = hull(...h); g.position.x = -x; o.add(g);
    if (i === 0) [-1, 1].forEach(k => { const e = add(o, new T.SphereGeometry(.17, 24, 16), pale, at(-1.32), .2, k * .4); e.scale.set(1.35, .62, .35); e.rotation.x = -k * .42; add(o, new T.SphereGeometry(.045, 14, 10), dark, at(-1.6), .1, k * .355); });
    if (i === 1) [-1, 1].forEach(k => { const g2 = fin([[0, 0], [.1, -.55], [.62, -.85], [.72, -.3], [.55, 0], [.2, .06], [0, 0]], .07), q = add(o, g2, body, at(-.75), -.22, k * .58); q.rotation.x = -k * .6; });
    if (i === 2) { const q = add(o, fin([[-.2, 0], [.3, .55], [.62, 1.25], [.55, .5], [.62, 0], [.2, -.15], [-.2, 0]], .08), body, at(.5), .68, -.04); q.castShadow = false; }
    if (i === 3) { const q = add(o, fin([[-.1, 0], [.35, .2], [.75, .85], [.72, .3], [.62, 0], [.72, -.3], [.75, -.85], [.35, -.2], [-.1, 0]], .07), body, at(2.85), .035, 0); q.rotation.x = Math.PI / 2; }
    return { f, H, off, name };
  });
  const h = (q, a) => { const n = q.H.length, u = ((a + q.off) % 1 + 1) % 1 * n, i = Math.floor(u); return mix(q.H[i % n], q.H[(i + 1) % n], u - i); };
  // one small graph per cam, drawn from the same numbers that move the model
  const chart = ui.p.querySelector('[data-trace]'), dots = move.map(q => {
    const lo = Math.min(...q.H), hi = Math.max(...q.H), y = v => 34 - (v - lo) / (hi - lo) * 28, d = [...Array(181)].map((_, i) => `${i ? 'L' : 'M'}${(i / 180 * 200).toFixed(1)} ${y(h(q, i / 180)).toFixed(1)}`).join(''), e = document.createElement('div');
    e.innerHTML = `<b>${q.name}</b><span>${(hi - lo).toFixed(1)} in</span><svg viewBox="-4 0 208 40" aria-hidden="true"><path d="${d}"/><circle r="4"/></svg>`; chart.append(e); const c = e.querySelector('circle'); return a => { c.setAttribute('cx', a * 200); c.setAttribute('cy', y(h(q, a))); };
  });
  let a = .08, playing = !calm;
  const show = () => { axle.rotation.x = a * Math.PI * 2; move.forEach((q, i) => { q.f.position.y = Y + h(q, a); dots[i](a); }); ui.play.textContent = playing ? 'Pause' : 'Play'; ui.bar.value = Math.round(a * 1000); };
  ui.on('play', () => { playing = !playing; show(); }); ui.bar.addEventListener('input', () => { playing = false; a = ui.bar.value / 1000; show(); w.redraw(); });
  w.tick = dt => { if (!playing) return false; a = (a + dt / 7) % 1; show(); return true; };
  show(); Object.assign(s, { a: .3, b: .2, d: 1190, fit: 1.05, sway: .3, min: -.05 }); look.set(25, 248, 0);
}

// ---------- magnetic pen cover
export async function pen(w) {
  const { T, scene, s, look, calm } = w, ui = panel(w), { m, add, round, push, tube, box, rod } = kit(T), root = new T.Group(), I = 150; scene.add(root);
  const pla = m('#f3eedf', { roughness: .62, side: T.DoubleSide }), inner = m('#d8d0ba', { roughness: .8, side: T.DoubleSide }), cutm = m('#5b8def', { roughness: .7, side: T.DoubleSide }), steel = m('#b9c3d6', { metalness: .7, roughness: .3 }), pit = m('#7e7866', { side: T.DoubleSide });
  const HX = .2265, HZ = .1635, HOLES = [.6, .75, .903], RH = .065;
  // distance from the middle to a circle, and to a rounded rectangle, in direction a
  const rr = (a, hx, hz, r) => { const c = Math.abs(Math.cos(a)), q = Math.abs(Math.sin(a)); let d = Math.min(hx / (c || 1e-9), hz / (q || 1e-9)); if (d * c > hx - r && d * q > hz - r) { const X = hx - r, Z = hz - r, b = c * X + q * Z; d = b + Math.sqrt(Math.max(0, b * b - X * X - Z * Z + r * r)); } return d; };
  const F = .06, edge = (a, y) => y <= .1 ? .26 : y <= .473 ? mix(.26, rr(a, HX, HZ, .1), (y - .1) / .373) : y <= 1.027 - F ? rr(a, HX, HZ, .1) : (() => { const i = F - Math.sqrt(Math.max(0, F * F - (y - 1.027 + F) ** 2)); return rr(a, HX - i, HZ - i, .1 - i); })();
  const FX = .11, fa = Math.atan2(HZ, FX), ang = [...Array(145)].map((_, i) => i / 144 * Math.PI * 2).concat([fa, Math.PI - fa]).sort((p, q) => p - q), ys = [0, .1, .1001, .2, .3, .4, .473, .4731, .5, .7, .966, ...[...Array(9)].map((_, i) => .967 + F * Math.sin((i) / 8 * Math.PI / 2)), 1.027];
  function skin(from, to, front) {
    const A = ang.filter(a => a >= from - 1e-6 && a <= to + 1e-6), pos = [], idx = [], n = A.length; ys.forEach(y => A.forEach(a => { const r = edge(a, y); pos.push(r * Math.cos(a), y, r * Math.sin(a)); }));
    for (let i = 0; i < ys.length - 1; i++) for (let j = 0; j < n - 1; j++) { if (front && ys[i] >= .499 && ys[i + 1] <= .967 && A[j] >= fa - 1e-6 && A[j + 1] <= Math.PI - fa + 1e-6) continue; const a = i * n + j, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const c = pos.length / 3, last = (ys.length - 1) * n; pos.push(0, 1.027, 0); for (let j = 0; j < n - 1; j++) idx.push(last + j, c, last + j + 1);
    let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return new T.Mesh(g, pla);
  }
  const cover = new T.Group(); cover.scale.setScalar(I); root.add(cover); const whole = new T.Group(), half = new T.Group(), loop = new T.Group(); cover.add(whole, half, loop);
  whole.add(skin(0, Math.PI * 2, true)); half.add(skin(Math.PI / 2, Math.PI * 1.5, false)); half.visible = false;
  { const q = round(FX * 2, .466, .001, T.Shape, 0, .733); HOLES.forEach(y => { const p = new T.Path(); p.absarc(0, y, RH, 0, Math.PI * 2, true); q.holes.push(p); }); const g = new T.ShapeGeometry(q, 30), f = new T.Mesh(g, pla); f.position.z = HZ; whole.add(f); HOLES.forEach(y => { const t = add(whole, new T.CylinderGeometry(RH, RH, .13, 36, 1, true), inner, 0, y, HZ - .065); t.rotation.x = Math.PI / 2; add(whole, new T.CircleGeometry(RH, 36), pit, 0, y, HZ - .13); }); }
  add(loop, tube([...Array(19)].map((_, i) => { const a = Math.PI / 2 + i / 18 * Math.PI; return [-HX + .02 + .215 * Math.cos(a), .68 + .215 * Math.sin(a), 0]; }), .045, 60, 16), pla);
  // the bore, its thread, and the solid part of the cut face
  const bore = (to, from, len) => { [[.195, 0, .323], [.115, .323, .453]].forEach(([r, a, b]) => add(to, new T.CylinderGeometry(r, r, b - a, 48, 1, true, from, len), inner, 0, (a + b) / 2, 0)); const c = add(to, new T.RingGeometry(.115, .195, 48, 1, len > 4 ? 0 : Math.PI / 2, len), inner, 0, .323, 0); c.rotation.x = Math.PI / 2; if (len > 4) { const r = add(to, new T.RingGeometry(.195, .26, 60), pla, 0, .0005, 0); r.rotation.x = Math.PI / 2; const d = add(to, new T.CircleGeometry(.115, 40), pit, 0, .453, 0); d.rotation.x = Math.PI / 2; } };
  bore(whole, 0, Math.PI * 2); bore(half, Math.PI, Math.PI); [0, 1, 2, 3, 4].forEach(i => { const t = add(whole, new T.TorusGeometry(.19, .01, 8, 48), inner, 0, .12 + i * .042, 0); t.rotation.x = Math.PI / 2; const u = add(half, new T.TorusGeometry(.19, .01, 8, 32, Math.PI), inner, 0, .12 + i * .042, 0); u.rotation.set(Math.PI / 2, 0, Math.PI / 2); });
  { const q = new T.Shape(), Z = HZ, P = [[-.26, 0], [-.26, .1], [-Z, .473], [-Z, 1.027 - F]]; P.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](...p)); q.quadraticCurveTo(-Z, 1.027, -Z + F, 1.027); q.lineTo(Z - F, 1.027); q.quadraticCurveTo(Z, 1.027, Z, 1.027 - F); [...HOLES].reverse().forEach(y => { q.lineTo(Z, y + RH); q.lineTo(Z - .13, y + RH); q.lineTo(Z - .13, y - RH); q.lineTo(Z, y - RH); }); [[Z, .473], [.26, .1], [.26, 0], [.195, 0], [.195, .323], [.115, .323], [.115, .453], [-.115, .453], [-.115, .323], [-.195, .323], [-.195, 0]].forEach(p => q.lineTo(...p)); const f = add(half, new T.ShapeGeometry(q, 16), cutm); f.rotation.y = -Math.PI / 2; }
  try { await document.fonts.load('600 16px Inter'); } catch {}
  const sa = add(whole, new T.PlaneGeometry(.3, .18), new T.MeshBasicMaterial({ map: label(T, [['SA', 9, 15, '#8d8570']], 30, 18, { px: 10 }), transparent: true }), HX + .002, .72, 0); sa.rotation.set(0, Math.PI / 2, 0); sa.rotation.order = 'YXZ'; sa.rotation.z = Math.PI / 2;
  const mags = new T.Group(); cover.add(mags); HOLES.forEach(y => { const q = add(mags, rod(.06, .1), steel, 0, y, HZ - .062); q.rotation.x = Math.PI / 2; });
  // a four-color pen like the one I tested with
  const stick = new T.Group(); stick.scale.setScalar(I); root.add(stick); const white = m('#e9ecfa', { roughness: .4 }), blue = m('#2747c9', { roughness: .35 }), slot = m('#1c2250');
  add(stick, rod(.335, 1.55, 48), white, 0, -.94 - .775, 0); add(stick, rod(.335, .94, 48, .26), white, 0, -.47, 0); add(stick, rod(.185, .28, 40), white, 0, .13, 0); add(stick, rod(.3, .5, 48, .345), blue, 0, -2.74, 0); add(stick, rod(.05, .5, 40, .3), white, 0, -3.24, 0); add(stick, rod(.015, .12, 12, .03), slot, 0, -3.53, 0);
  [['#1c2250', 0], ['#c22c3c', 1], ['#1f8f4e', 2], ['#15171e', 3]].forEach(([c, i]) => { const g = new T.Group(); g.rotation.y = Math.PI / 4 + i * Math.PI / 2; stick.add(g); const q = add(g, push(round(.13, .7, .064), .02), slot, 0, -.5, .285); q.rotation.x = -.08; const b = add(g, new T.SphereGeometry(.055, 18, 12), m(c, { roughness: .3 }), 0, -.72, .33); b.scale.y = 1.7; });
  const lid = new T.Group(); scene.add(lid); add(lid, push(round(900, 620, 26), 10, { bevelEnabled: true, bevelSize: 3, bevelThickness: 3, bevelSegments: 3 }), m('#aeb6c4', { metalness: .55, roughness: .42 }), 0, 0, -16); lid.visible = false;
  const VIEW = { 1: { mag: 1, pen: 1, y: -.51, turn: -.35, tilt: 0, far: 1 }, 2: { mag: 0, pen: 1, y: -.51, turn: -.2, tilt: 0, far: 1.05 }, 3: { mag: 0, pen: 1, y: -.51, turn: -1.15, tilt: 0, far: 1 }, 4: { mag: 0, pen: 0, y: 1.28, turn: -.3, tilt: 0, far: 3.7 }, 5: { mag: 0, pen: 0, y: 1.28, turn: Math.PI, tilt: 1.15, far: 3.2 } };
  const SAY = { 1: 'The cover is 1.03 inches tall and half an inch wide at the base.', 2: 'Three holes, each 0.13 inches wide and 0.13 deep, hold the magnets.', 3: 'Cut in half: solid at the top, with a threaded hole for the pen at the bottom.', 4: 'The threads let it screw onto the end of a pen.', 5: 'The magnets grip the lid, so the pen travels with the laptop.' };
  let step = 1, now = { ...VIEW[1], mag: 1, pen: 1 }, wait = 0, playing = !calm; const items = [...ui.p.querySelectorAll('[data-step]')];
  const show = () => { mags.visible = now.mag < .98; mags.position.z = now.mag * .7; stick.visible = now.pen < .98; stick.position.y = -now.pen * 420; stick.rotation.y = -now.pen * 9; root.rotation.set(0, now.turn, 0); root.position.y = 0; const g = now.y * I; root.children.forEach(c => { c.position.y = (c === stick ? -now.pen * 420 : 0) + g; }); root.rotation.order = 'ZYX'; root.rotation.z = now.tilt; w.far = now.far; const on = step === 5; lid.visible = on && now.turn > 2.2; lid.position.z = -HZ * I - 5; };
  const go = n => { step = n; whole.visible = n !== 3; half.visible = n === 3; loop.visible = true; items.forEach(b => b.setAttribute('aria-current', +b.dataset.step === n ? 'step' : 'false')); ui.say.textContent = SAY[n]; if (n === 2) now.mag = calm ? 0 : 1; if (n === 4) now.pen = calm ? 0 : 1; if (calm) now = { ...VIEW[n] }; wait = 0; show(); };
  items.forEach(b => b.addEventListener('click', () => { playing = false; s.spin = !calm; go(+b.dataset.step); w.redraw(); }));
  w.tick = dt => { let busy = false; const V = VIEW[step]; for (const k in V) { const v = toward(now[k], V[k], dt, k === 'pen' ? 3 : 4.5); if (v !== now[k]) { now[k] = v; busy = true; } } if (busy) show(); if (playing && (wait += dt) > 5) { go(step % 5 + 1); busy = true; } return busy; };
  go(1); if (calm) show(); Object.assign(s, { a: 0, b: .22, d: 380, fit: 1.15, sway: .42 }); look.set(0, 0, 0);
}

// ---------- wind-up elephant. Sizes are millimetres from our part chart; the curves are drawn by eye.
export async function elephant(w) {
  const { T, scene, s, look, calm } = w, ui = panel(w), { m, add, push, tube, box, rod } = kit(T), root = new T.Group(); root.scale.setScalar(4); scene.add(root);
  const NAME = { knob: ['Knob', 'part of the motor'], motor: ['Motor', '30 × 15 × 10 mm, plastic and metal'], spring: ['Coil spring', 'inside the motor'], wheel: ['Wheel, 4 of them', '20 mm across, 10 mm thick, plastic'], left: ['Body, left half', '50 × 50 mm, plastic'], right: ['Body, right half', '50 × 50 mm, plastic'], back: ['Back of the head', '85 × 50 mm with the ears, plastic'], face: ['Face', '50 × 45 mm, plastic'], trunk: ['Trunk', '25 × 16 mm, plastic'], tail: ['Tail', '23 × 15 mm, plastic'], plate: ['Motor plate', '30 × 30 mm, plastic'], dowel: ['Dowel', '50 mm long, 1 mm wide, metal'], holder: ['Head holder', '11 × 15 mm, plastic'], screw: ['Small screw, 7 of them', '6 × 1 mm, metal'], wide: ['Wide screw', '5 × 5 mm, metal'] };
  const skin = () => m('#a33fe0', { roughness: .32, side: T.DoubleSide, transparent: true }), red = m('#ea2f24', { roughness: .35 }), pink = m('#ff7fc0', { roughness: .5 }), hot = m('#e0379b', { roughness: .45 }), black = m('#23262f', { roughness: .5 }), metal = m('#c4ccda', { metalness: .65, roughness: .3 }), white = m('#f4f4f6', { roughness: .4 }), lilac = m('#e9b9f4'), shell = [], parts = [];
  // every part: where it sits, and where it goes when the toy is taken apart
  const part = (id, at, to) => { const g = new T.Group(); g.userData.id = id; g.position.set(...at); root.add(g); parts.push({ g, at, to, id }); return g; }, own = () => { const q = skin(); shell.push(q); return q; };
  const left = part('left', [6, 34, 0], [18, 40, 62]), right = part('right', [6, 34, 0], [18, 40, -62]);
  [[left, 0], [right, Math.PI]].forEach(([g, a]) => { const q = add(g, new T.SphereGeometry(25, 48, 32, a, Math.PI), own()); q.scale.set(1.06, 1, .88); });
  [[-1, left], [1, right]].forEach(([k, g]) => [[-12, -14], [14, -14]].forEach(([x, y]) => { const q = add(g, new T.SphereGeometry(11.5, 28, 18), own(), x, y, -k * 13.5); q.scale.z = .62; }));
  const wheels = [[-12, 26], [14, 26], [-12, -26], [14, -26]].map(([x, z], i) => { const g = part('wheel', [x + 6, 10, z], [x * 1.9 + 6, 10, z * 3.7]), q = add(g, rod(10, 9, 40), red); q.rotation.x = Math.PI / 2; const c = add(g, new T.SphereGeometry(10, 30, 16, 0, Math.PI * 2, 0, Math.PI / 2), red, 0, 0, Math.sign(z) * 4.4); c.rotation.x = Math.sign(z) * Math.PI / 2; c.scale.y = .42; for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + .4; add(g, new T.SphereGeometry(1.5, 12, 8), m('#a81a12'), Math.cos(a) * 6, Math.sin(a) * 6, Math.sign(z) * 7); } return g; });
  const motor = part('motor', [7, 14, 0], [7, -22, 0]); add(motor, box(30, 10, 15), black); [-13, 13].forEach(x => { add(motor, rod(.9, 46, 12), metal, x, -4, 0).rotation.x = Math.PI / 2; }); [-6, 6].forEach(x => { const g = add(motor, rod(4.4, 2.4, 14), white, x, 5, 3); g.rotation.x = Math.PI / 2; });
  const spring = part('spring', [7, 22.5, 0], [34, -18, 0]), coil = add(spring, tube([...Array(90)].map((_, i) => { const a = i / 89 * Math.PI * 8, r = 1.4 + i / 89 * 5.4; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }), .45, 220, 6), metal);
  const knob = part('knob', [7, 12, 15], [7, -18, 74]); add(knob, rod(.9, 22, 12), metal, 0, 0, 8).rotation.x = Math.PI / 2; const k1 = add(knob, rod(3.6, 9, 8), white, 0, 0, 21); k1.rotation.x = Math.PI / 2; add(knob, box(1.2, 5, 1), m('#c3c7d2'), 0, 0, 25.8);
  const plate = part('plate', [7, 25, 0], [7, 74, 0]), ps = new T.Shape(); ps.moveTo(-15, -11); [[-15, 11], [-7, 15], [7, 15], [15, 11], [15, -11], [8, -15], [5, -6], [-5, -6], [-8, -15]].forEach(p => ps.lineTo(...p)); { const h = new T.Path(); h.absarc(0, 5, 4, 0, 7, true); ps.holes.push(h); const g = push(ps, 1.6); g.rotateX(-Math.PI / 2); add(plate, g, pink); }
  const dowel = part('dowel', [6, 31, 0], [6, 88, 0]); add(dowel, rod(.6, 50, 12), metal).rotation.z = Math.PI / 2;
  const head = part('back', [-20, 47, 0], [-48, 58, 0]), face = part('face', [-20, 47, 0], [-80, 54, 0]), trunk = part('trunk', [-20, 47, 0], [-104, 50, 0]), holder = part('holder', [-15, 44, 0], [-26, 84, 0]);
  { const q = add(head, new T.SphereGeometry(23, 40, 26, -Math.PI / 2, Math.PI), own(), -1, 0, 0); q.scale.set(.5, 1.04, 1); q.rotation.y = 0; add(head, new T.CircleGeometry(22.6, 40), own(), -1, 0, 0).rotation.y = -Math.PI / 2; [-1, 1].forEach(k => { const ear = new T.Group(); ear.position.set(-2, 5, k * 26); ear.rotation.y = -k * .28; head.add(ear); const e = add(ear, new T.SphereGeometry(20, 44, 24, 0, Math.PI * 2, 0, Math.PI / 2), own()); e.rotation.z = -Math.PI / 2; e.scale.set(1.12, .38, .84); const rim = add(ear, new T.TorusGeometry(20, 1.5, 12, 70), own()); rim.rotation.y = Math.PI / 2; rim.scale.set(.84, 1.12, 1); }); }
  { const q = add(face, new T.SphereGeometry(23, 44, 28, Math.PI / 2, Math.PI), own(), -1, 0, 0); q.rotation.y = Math.PI; q.scale.set(1.02, 1.08, .98); [-1, 1].forEach(k => { const e = add(face, new T.SphereGeometry(4.4, 24, 16), m('#14141c', { roughness: .2 }), -19.2, 5.5, k * 10.5); e.scale.set(.42, 1.25, .8); e.rotation.y = -k * .5; add(face, new T.SphereGeometry(1.25, 12, 8), white, -21.2, 7.6, k * 10); const c = add(face, new T.SphereGeometry(4, 20, 12), lilac, -17.6, -8.5, k * 13.4); c.scale.set(.32, .8, .9); c.rotation.y = -k * .62; }); q.material.side = T.DoubleSide; }
  add(trunk, tube([[-20, -3, 0], [-27, -6, 0], [-33, -5, 0], [-37, 1, 0]], 4.8, 40, 18), own()); add(trunk, new T.SphereGeometry(4.9, 20, 14), own(), -37, 1, 0); { const c = add(trunk, new T.SphereGeometry(6.4, 24, 16), own(), -20, -3, 0); c.scale.x = .8; }
  add(holder, rod(3.4, 11, 24), hot); add(holder, box(9, 3, 4), hot, 5, 3, 0);
  const tail = part('tail', [31, 40, 0], [62, 52, 0]); add(tail, tube([[-2, -4, 0], [5, -4, 0], [10, 1, 0], [9, 8, 0], [3, 9, 0]], 2.1, 50, 14), own()); add(tail, new T.SphereGeometry(4, 20, 14), own(), 1.5, 8.6, 0);
  [...Array(7)].forEach((_, i) => { const g = part('screw', [6 + (i - 3) * 3, 28, i % 2 ? 6 : -6], [70 + (i % 4) * 7, 8, -14 + Math.floor(i / 4) * 12]); add(g, rod(.6, 5, 10), metal); add(g, rod(1.5, 1, 14), metal, 0, 2.8, 0); }); { const g = part('wide', [-8, 30, 0], [70, 8, 14]); add(g, rod(1.1, 4, 12), metal); add(g, rod(2.6, 1, 18), metal, 0, 2.4, 0); }
  const road = new T.Group(); root.add(road); [...Array(13)].forEach((_, i) => { const q = add(road, new T.PlaneGeometry(9, 1.2), new T.MeshBasicMaterial({ color: '#9dbcff', transparent: true, opacity: .5, side: T.DoubleSide }), -120 + i * 20, .1, 52); q.rotation.x = -Math.PI / 2; });
  const hotIds = { 1: ['knob'], 2: ['spring'], 3: ['motor'], 4: ['wheel'], 5: ['back', 'face', 'trunk'], 6: ['tail'] }, SAY = { 0: 'Point at or tap a part to see what it is.', 1: 'You turn the knob.', 2: 'The coil spring inside the motor winds up and stores the energy.', 3: 'Let go, and the spring turns the motor’s gears.', 4: 'The motor turns the wheels, and the toy rolls forward.', 5: 'The same turning tilts the head from side to side.', 6: 'And it wags the tail.' };
  let step = 0, e = 0, t = 0, ghost = 1, run = calm ? 0 : 1, playing = !calm; const items = [...ui.p.querySelectorAll('[data-step]')];
  const glow = () => parts.forEach(p => { const on = step && hotIds[step].includes(p.id); p.g.traverse(o => { if (o.isMesh) { if (!o.userData.own) { o.material = o.material.clone(); o.userData.own = 1; if (o.material.transparent && o.material.color.getHexString() === 'a33fe0') o.userData.skin = 1; } o.material.emissive?.set(on ? '#5b8def' : '#000'); if (o.material.emissive) o.material.emissiveIntensity = on ? .55 : 0; } }); p.on = on; });
  const show = () => {
    const k = ease(e); parts.forEach(p => p.g.position.set(mix(p.at[0], p.to[0], k), mix(p.at[1], p.to[1], k), mix(p.at[2], p.to[2], k)));
    const on = n => step === 0 ? run : step === n ? 1 : 0, tilt = Math.sin(t * 7) * on(5), wag = Math.sin(t * 7 + 1) * on(6); [head, face, trunk].forEach(g => { g.rotation.set(tilt * .2, tilt * .1, 0); }); tail.rotation.set(0, wag * .5, 0);
    wheels.forEach(g => { g.rotation.z = step === 0 || step === 4 ? t * 5 : 0; }); knob.rotation.z = step === 1 ? -t * 3 : step === 0 ? t * 4 : 0; coil.rotation.z = step === 2 ? -t * 1.5 : 0; coil.scale.setScalar(step === 2 ? .82 + .18 * Math.cos(t * 1.5) : 1); road.children.forEach((q, i) => { q.position.x = -120 + ((i * 20 + (step === 0 || step === 4 ? t * 50 : 0)) % 260); }); road.visible = k < .02;
    parts.forEach(p => p.g.traverse(o => { if (o.userData.skin) { o.material.opacity = p.on ? 1 : ghost; o.material.depthWrite = o.material.opacity > .9; } })); w.far = 1 + k * .62; look.set(-k * 130, 126 + k * 14, 0); ui.play.textContent = playing ? 'Pause' : 'Play'; ui.bar.value = Math.round(e * 1000);
  };
  const go = n => { step = n; items.forEach(b => b.setAttribute('aria-current', +b.dataset.step === n ? 'step' : 'false')); ui.say.textContent = SAY[n]; glow(); show(); };
  items.forEach(b => b.addEventListener('click', () => { const n = +b.dataset.step; playing = !calm; go(n === step ? 0 : n); if (calm) { ghost = step && step !== 5 && step !== 6 ? .16 : 1; show(); } w.redraw(); }));
  ui.on('play', () => { playing = !playing; show(); }); ui.bar.addEventListener('input', () => { e = ui.bar.value / 1000; if (step) go(0); show(); w.redraw(); });
  w.pick = id => { if (id) ui.say.textContent = `${NAME[id][0]}: ${NAME[id][1]}`; };
  w.tick = dt => { const g = step && step < 5 && step !== 4 ? .16 : step === 4 ? .3 : 1, was = ghost; ghost = toward(ghost, g, dt, 5); if (!playing) { if (was !== ghost) { show(); return true; } return false; } if (e > .02) { if (was !== ghost) show(); return was !== ghost; } t += dt; show(); return true; };
  go(0); Object.assign(s, { a: -.72, b: .28, d: 800, fit: 1.2, sway: .34 });
}

// ---------- calculator. Sizes are inches from our part chart. The keys work.
export async function calculator(w) {
  const { T, scene, s, look } = w, ui = panel(w), { m, add, round, push, tube, box, rod } = kit(T), root = new T.Group(); root.scale.setScalar(100); root.rotation.x = .0; scene.add(root);
  const NAME = { front: 'Front plate: 3.9 × 2.2 in, plastic', back: 'Back plate: 3.9 × 2.2 in, plastic', membrane: 'Keyboard membrane: 2.2 × 2 in. It keeps the keys and the circuit board apart until you press.', key: 'Keys: 24 of them, about 0.3 × 0.2 in, plastic', screen: 'Screen: 1.7 × 1 in, LCD, joined to the board by a ribbon', board: 'Circuit board: 2.1 × 2 in, with copper paths', battery: 'Battery: 0.4 in across. Starts the calculator.', wire: 'Wires: 4, about 2 in long. They carry power between the parts.', solar: 'Solar panel: 1 × 0.4 in. It helps power the calculator.' };
  const grey = m('#b9bec9', { roughness: .4, metalness: .2 }), dim = m('#878d9a', { roughness: .5 }), ink = m('#262a35', { roughness: .35 }), red = m('#b3264c', { roughness: .4 }), soft = m('#cfc8bd', { roughness: .9 }), green = m('#7d8f2c', { roughness: .6 }), copper = m('#d99a5b', { metalness: .5, roughness: .4 }), shiny = m('#d3d9e4', { metalness: .8, roughness: .2 });
  const flat = g => { g.rotateX(-Math.PI / 2); return g; }, layer = (id, y, up) => { const g = new T.Group(); g.userData.id = id; g.position.y = y; root.add(g); return { g, y, up }; };
  // keys: label, column centre, row centre, width, height
  const K = []; ['MRC', 'M−', 'M+', '√', '±'].forEach((t, i) => K.push([t, -.8 + i * .4, .42, .3, .2])); [['C', 'MU', '%', '÷'], ['7', '8', '9', '×'], ['4', '5', '6', '−'], ['1', '2', '3', '+'], ['0', '.', '=']].forEach((r, j) => r.forEach((t, i) => K.push(t === '+' ? [t, .78, -1.42, .38, .66] : [t, -.78 + i * .52, .06 - j * .37, .38, .28])));
  const L = { back: layer('back', 0, -1.15), battery: layer('battery', .12, -.72), wire: layer('wire', .14, -.72), board: layer('board', .16, -.3), membrane: layer('membrane', .2, .12), key: layer('key', .22, .5), screen: layer('screen', .2, .5), solar: layer('solar', .2, .5), front: layer('front', .24, 1.02) };
  add(L.back.g, flat(push(round(2.2, 3.9, .16), .1)), grey); add(L.back.g, flat(push(round(2, 3.7, .12), .02)), dim, 0, .1, 0);
  { const q = round(2.2, 3.9, .16); K.forEach(([, x, y, a, b]) => q.holes.push(round(a + .03, b + .03, .06, T.Path, x, y))); q.holes.push(round(1.56, .72, .05, T.Path, 0, 1.05), round(.94, .3, .03, T.Path, .5, 1.68)); add(L.front.g, flat(push(q, .12)), grey); }
  add(L.board.g, flat(push(round(2, 2.1, .04), .03)), green, 0, 0, .75); for (let i = 0; i < 22; i++) { const v = i % 2, q = add(L.board.g, box(v ? .5 : .025, .006, v ? .025 : .42), copper, -.85 + (i * .37) % 1.7, .036, -.1 + (i * .53) % 1.75); q.userData.id = 'board'; } add(L.board.g, rod(.16, .05, 30), ink, -.1, .05, .35); [[-.7, .2], [.6, .5], [.5, 1.4], [-.5, 1.3]].forEach(([x, z]) => add(L.board.g, box(.14, .05, .09), shiny, x, .05, z));
  add(L.membrane.g, flat(push(round(2, 2.2, .06), .025)), soft, 0, 0, .78); K.forEach(([, x, y]) => add(L.membrane.g, rod(.1, .03, 20, .075), soft, x, .035, y === -1.42 ? 1.42 : -y));
  add(L.battery.g, rod(.2, .08, 40), shiny, .55, .02, -1.35); [['#d3303a', -.05], ['#1b1d25', .02], ['#d3303a', .09], ['#1b1d25', .16]].forEach(([c, o], i) => add(L.wire.g, tube([[.5 + o, .02, -1.5], [.1 + o, .05, -1.62 + i * .03], [-.5 + o, .02, -1.4], [-.72 + o * .6, .03, -.8], [-.66 + o, .02, -.35]], .017, 40, 8), m(c)));
  add(L.solar.g, box(1, .05, .4), m('#3b1f1a', { roughness: .2 }), .5, 0, -1.68); [-.25, 0, .25].forEach(x => add(L.solar.g, box(.012, .052, .4), copper, .5 + x, .001, -1.68));
  const face = document.createElement('canvas'); face.width = 680; face.height = 320; const pen = face.getContext('2d'), tex = new T.CanvasTexture(face); tex.colorSpace = T.SRGBColorSpace;
  add(L.screen.g, box(1.7, .06, 1), m('#8d9484', { roughness: .3 }), 0, 0, -1.05); { const q = add(L.screen.g, new T.PlaneGeometry(1.56, .72), new T.MeshBasicMaterial({ map: tex }), 0, .032, -1.05); q.rotation.x = -Math.PI / 2; } { const q = add(L.screen.g, box(1.2, .012, .26), white(), 0, -.02, -.45); q.userData.id = 'screen'; }
  function white() { return m('#eef0f4', { roughness: .8 }); }
  try { await document.fonts.load('600 16px Inter'); await document.fonts.load('16px "IBM Plex Mono"'); } catch {}
  const keys = K.map(([t, x, y, a, b]) => { const g = new T.Group(); g.position.set(x, 0, -y); L.key.g.add(g); g.userData.id = 'key:' + t; add(g, flat(push(round(a, b, .055), .15, { bevelEnabled: true, bevelSize: .012, bevelThickness: .02, bevelSegments: 3, bevelOffset: -.012 })), t === 'C' ? red : ink); const q = add(g, new T.PlaneGeometry(.3, .2), new T.MeshBasicMaterial({ map: label(T, [[t, 10.5, t.length > 2 ? 8 : t.length > 1 ? 10 : 15, '#fff']], 30, 20, { px: 8 }), transparent: true }), 0, .172, 0); q.rotation.x = -Math.PI / 2; return { g, t, down: 0 }; });
  // a small working calculator
  let shown = '0', first = null, op = null, fresh = true, mem = 0; const put = v => { const big = Math.trunc(Math.abs(v)).toString().length; shown = !Number.isFinite(v) || Math.abs(v) >= 1e8 ? 'Error' : String(+v.toFixed(Math.min(7, 8 - big))); if (shown.includes('e')) shown = '0'; }, sum = () => { const b = +shown; if (op) put(op === '+' ? first + b : op === '−' ? first - b : op === '×' ? first * b : first / b); };
  const press = t => {
    if (shown === 'Error' && t !== 'C') return; if (/^\d$/.test(t)) { shown = fresh ? t : shown.replace('-', '').replace('.', '').length < 8 ? (shown === '0' ? t : shown + t) : shown; fresh = false; } else if (t === '.') { if (fresh) shown = '0'; if (!shown.includes('.')) shown += '.'; fresh = false; }
    else if ('+−×÷'.includes(t)) { if (op && !fresh) sum(); first = +shown; op = t; fresh = true; } else if (t === '=') { sum(); op = null; fresh = true; } else if (t === 'C') { shown = '0'; op = null; first = null; fresh = true; } else if (t === '√') { put(Math.sqrt(+shown)); fresh = true; } else if (t === '%') { put(op && '+−'.includes(op) ? first * +shown / 100 : +shown / 100); fresh = true; } else if (t === '±') { if (+shown) shown = shown[0] === '-' ? shown.slice(1) : '-' + shown; } else if (t === 'M+') { mem += +shown; fresh = true; } else if (t === 'M−') { mem -= +shown; fresh = true; } else if (t === 'MRC') { put(mem); fresh = true; }
    draw();
  };
  const draw = () => { pen.fillStyle = '#a9b39c'; pen.fillRect(0, 0, 680, 320); pen.fillStyle = '#1d231b'; pen.font = '150px "IBM Plex Mono", monospace'; pen.textAlign = 'right'; pen.textBaseline = 'middle'; pen.fillText(shown, 650, 175, 620); if (mem) { pen.font = '48px "IBM Plex Mono", monospace'; pen.textAlign = 'left'; pen.fillText('M', 24, 44); } tex.needsUpdate = true; };
  let e = 0, over = null;
  const show = () => { const k = ease(e); Object.values(L).forEach(q => { q.g.position.y = q.y + q.up * 1.25 * k; }); w.far = 1 + k * .42; look.y = 10 + k * 8; if (s.spin) s.b = mix(.82, .42, k); ui.bar.value = Math.round(e * 1000); };
  w.pick = id => { over = id; if (id) ui.say.textContent = NAME[id.split(':')[0]]; };
  let sx = 0, sy = 0; w.box.addEventListener('pointerdown', q => { sx = q.clientX; sy = q.clientY; }); w.box.addEventListener('pointerup', q => { if (q.target.tagName !== 'CANVAS' || !over?.startsWith('key:') || Math.hypot(q.clientX - sx, q.clientY - sy) > 6) return; const k = keys.find(x => x.t === over.slice(4)); k.down = 1; press(k.t); w.redraw(); });
  ui.bar.addEventListener('input', () => { e = ui.bar.value / 1000; show(); w.redraw(); });
  w.tick = dt => { let busy = false; keys.forEach(k => { if (k.down > 0) { k.down = Math.max(0, k.down - dt * 5); k.g.position.y = -.05 * Math.sin(k.down * Math.PI); busy = true; } }); return busy; };
  draw(); show(); Object.assign(s, { a: .38, b: .82, d: 770, fit: 1.05, sway: .24, min: .1 }); look.set(0, 10, 0);
}
