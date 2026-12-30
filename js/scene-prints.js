import { room, modes, smooth } from './room.js';
// The models on the 3D prints page, loaded from the same shapes as the files people download. Millimetres, turned so that y is up.
export const bytes = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };
export async function load(T, file) {
  const d = await (await fetch(new URL('./prints/' + file, import.meta.url))).json(), mats = {};
  d.mesh = d.parts.map(q => {
    const g = new T.BufferGeometry(), p = bytes(q.p, Int16Array), f = new Float32Array(p.length);
    for (let i = 0; i < p.length; i++) f[i] = p[i] * d.k;
    g.setAttribute('position', new T.BufferAttribute(f, 3)); g.setAttribute('normal', new T.BufferAttribute(bytes(q.q, Int8Array), 3, true)); g.setIndex(new T.BufferAttribute(bytes(q.i, q.w ? Uint32Array : Uint16Array), 1));
    const m = new T.Mesh(g, mats[q.c] ||= new T.MeshStandardMaterial({ color: q.c, roughness: .58 })); m.name = q.id; m.userData = { id: q.id, n: q.n, g: q.g }; m.castShadow = m.receiveShadow = true; return m;
  });
  return d;
}
const stage = w => { const r = new w.T.Group(); r.rotation.x = -Math.PI / 2; w.scene.add(r); return r; };
const mix = (a, b, t) => a + (b - a) * t, mixes = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
// play button for a looping scene of `long` seconds
const player = (w, long, draw) => { const p = w.box.closest('[data-demo]'), play = p?.querySelector('[data-do=play]'), bar = p?.querySelector('input[type=range]'), o = { t: 0, run: !w.calm, on: true }; const show = () => { draw(o.t % long); if (bar) bar.value = Math.round(o.t % long / long * 1000); if (play) play.textContent = o.run ? 'Pause' : 'Play'; }; play?.addEventListener('click', () => { o.run = !o.run; show(); w.redraw(); }); bar?.addEventListener('input', () => { o.run = false; o.t = bar.value / 1000 * long; show(); w.redraw(); }); w.tick = dt => { if (!o.run || !o.on) return false; o.t += dt; show(); return true; }; o.show = show; o.p = p; return o; };

export async function pencap(w) {
  const { T } = w, d = await load(T, 'pen.json'), kit = room(w, { back: 330, size: 260, deep: 640, z: 20 }), { m, add, R } = kit, cap = new T.Group(); d.mesh.forEach(q => cap.add(q));
  const steel = m('#c3cbd8', { metalness: .8, roughness: .28, envMap: w.env }); [15.24, 19.05, 22.94].forEach(z => add(new T.CylinderGeometry(1.55, 1.55, 3.1, 32), steel, 0, -8.89 + 1.62, z, cap));
  // a four-color pen like the one I tested with
  const pen = new T.Group(); cap.add(pen); const tube = (r, a, b, c, r2 = r) => { const q = add(new T.CylinderGeometry(r, r2, b - a, 40), c, 0, 0, (a + b) / 2, pen); q.rotation.x = Math.PI / 2; return q; };
  tube(4.6, -6, 6.5, m('#e9ecfa')); tube(6.2, -36, -.4, m('#e9ecfa', { roughness: .35 })); tube(6.2, -98, -36, m('#2747c9', { roughness: .32 })); tube(6.2, -118, -98, m('#2747c9', { roughness: .32 }), 2.2); tube(1.3, -123, -118, m('#c4cad6', { metalness: .7, roughness: .3 }), .5);
  ['#1c2250', '#c22c3c', '#1f8f4e', '#15171e'].forEach((c, i) => { const a = Math.PI / 4 + i * Math.PI / 2; add(new T.BoxGeometry(2.6, 2.6, 13), m(c), Math.cos(a) * 6.2, Math.sin(a) * 6.2, -14, pen).rotation.z = a; });
  // the lid of an open laptop, seen from behind: the pen lifts away and sticks back on
  const lap = kit.laptop(0, -30, Math.PI, 1.86), lid = lap.lid, back = new T.Group(); lid.add(back); back.rotation.y = Math.PI; back.position.set(0, 0, -8.2); kit.mug(235, 40, '#e9ecf3'); kit.plant(-265, -90, .9); kit.book(-230, 95, '#1c3fd7', 120, 170, 20, .3);
  const ride = new T.Group(); back.add(ride); const swing = new T.Group(), turn = new T.Group(); ride.add(swing); swing.add(turn); turn.rotation.y = Math.PI; const solo = new T.Group(); w.scene.add(solo);
  const o = player(w, 7, t => { const u = smooth(t, 1.6, 2.5) - smooth(t, 4.6, 5.5), snap = t > 5.5 ? Math.exp(-(t - 5.5) * 9) * Math.sin((t - 5.5) * 40) * .9 : 0; ride.position.set(18 * u, 128 + 26 * u, 8.89 + 78 * u + Math.abs(snap)); swing.rotation.set(-.35 * u, Math.sin(t * 2.3) * .3 * u, .5 * u); });
  modes(w, { try: { s: { a: .5, b: .2, d: 640, fit: 1.1, min: .02, max: 1.3, sway: .3 }, look: [0, 104, 30] }, part: { s: { a: .5, b: .28, d: 66, fit: .8, min: -.5, max: 1.5, sway: .9 }, look: [0, 13, 0] } }, n => { const on = n === 'try'; kit.show(on); (on ? turn : solo).add(cap); cap.rotation.x = -Math.PI / 2; pen.visible = on; o.on = on; o.show(); });
}

export async function hexbox(w) {
  const { T } = w, d = await load(T, 'box.json'), kit = room(w, { back: 330, size: 240, deep: 640, z: 20 }), { m, add, R } = kit, root = stage(w), lid = new T.Group(), base = new T.Group(); root.add(base, lid); d.mesh.forEach(q => (q.name === 'lid' ? lid : base).add(q));
  const face = kit.paint(256, 256, (g, W) => { g.fillStyle = '#c9ced8'; g.fillRect(0, 0, W, W); g.strokeStyle = '#8b93a3'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); g.fillStyle = '#8b93a3'; g.font = '600 120px Inter,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('25', 128, 136); });
  const rim = m('#aab1be', { metalness: .8, roughness: .3, envMap: w.env }), top = m('#fff', { map: face, metalness: .55, roughness: .35, envMap: w.env });
  // each coin: where it waits on the desk, and where it lands in the box
  const C = [[[-66, 48, 0], [-10, 2, 6.4]], [[-52, 76, 0], [10, -6, 6.4]], [[-88, 74, 0], [1, 8, 8.2]]].map(([a, b], i) => { const q = new T.Mesh(new T.CylinderGeometry(12.1, 12.1, 1.75, 56), [rim, top, top]); q.castShadow = q.receiveShadow = true; q.userData = { a: [a[0], -a[1], .9], b }; const g = new T.Group(); q.rotation.x = Math.PI / 2; g.add(q); root.add(g); return { g, ...q.userData, at: 1.5 + i * .55, i }; });
  kit.mug(120, -90, '#2d63e0'); kit.book(-150, -110, '#0b1a38', 130, 180, 20, .2); kit.book(-146, -114, '#d8b45a', 116, 160, 16, .38, 20); kit.plant(30, -190, .85); { const k = kit.cup(205, -30); k.scale.setScalar(.95); }
  const o = player(w, 11, t => {
    const up = smooth(t, .4, 1) - smooth(t, 3.7, 4.3) + smooth(t, 6, 6.6) - smooth(t, 9.6, 10.2), side = smooth(t, .8, 1.5) - smooth(t, 3.2, 3.9) + smooth(t, 6.4, 7.1) - smooth(t, 9.1, 9.8), down = smooth(t, 1.2, 1.7) - smooth(t, 3, 3.4) + smooth(t, 6.8, 7.3) - smooth(t, 8.9, 9.3);
    lid.position.set(86 * side, -26 * side, 44 * up - 61 * down * side); lid.rotation.set(0, 0, 0);
    C.forEach(c => { const u = smooth(t, c.at, c.at + .55) - smooth(t, 7.2 + c.i * .5, 7.75 + c.i * .5), h = Math.sin(Math.PI * u) * 46, p = mixes(c.a, c.b, u); c.g.position.set(p[0], p[1], p[2] + h); c.g.rotation.x = Math.sin(Math.PI * u) * 1.2; c.g.rotation.z = c.i * 1.7 + u * 1.3; });
  });
  modes(w, { try: { s: { a: .3, b: .46, d: 430, fit: 1.2, min: .05, max: 1.4, sway: .3 }, look: [4, 34, -8] }, part: { s: { a: .5, b: .55, d: 190, fit: 1.15, min: .05, max: 1.5, sway: .5 }, look: [0, 28, 0] } }, n => { const on = n === 'try'; kit.show(on); C.forEach(c => c.g.visible = on); o.on = on; if (on) o.show(); else { lid.position.set(0, 0, 30); } });
}

export async function swim(w) {
  const { T } = w, d = await load(T, 'orca.json'), kit = room(w, { back: 380, size: 300, deep: 720, z: 30, wall: '#cfe0ea' }), root = stage(w), G = {};
  for (const k of ['box', 'turn', 'head', 'middle', 'fin', 'tail']) { G[k] = new T.Group(); root.add(G[k]); }
  G.turn.position.set(...d.axis); d.mesh.forEach(q => { if (q.userData.g === 'turn') q.position.set(...d.axis.map(v => -v)); G[q.userData.g].add(q); });
  kit.mug(-190, -70, '#e8b84a'); kit.plant(215, -170, 1); kit.book(-175, 90, '#1c3fd7', 120, 170, 18, .5); kit.cup(-250, -190);
  const p = w.box.closest('[data-demo]'), open = p?.querySelector('[data-do=open]'); let shut = true;
  const o = player(w, 5, t => { const a = t / 5; G.turn.rotation.x = -a * Math.PI * 2; for (const k in d.lifts) { const u = a * 180, i = Math.floor(u) % 180, L = d.lifts[k]; G[k].position.z = mix(L[i], L[(i + 1) % 180], u - Math.floor(u)); } });
  open?.addEventListener('click', () => { shut = !shut; G.box.visible = shut; open.textContent = shut ? 'Hide the box' : 'Show the box'; w.redraw(); });
  modes(w, { try: { s: { a: .5, b: .26, d: 660, fit: 1.1, min: .04, max: 1.35, sway: .32 }, look: [0, 98, 0] }, part: { s: { a: .42, b: .2, d: 440, fit: 1.05, min: -.2, max: 1.5, sway: .38 }, look: [0, 98, 0] } }, n => { kit.show(n === 'try'); o.show(); });
}
