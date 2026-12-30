// The desktop robotic arm, from the same CAD model as its print files, moving through joint angles worked out for its real reach and limits.
import { load } from './scene-prints.js';
import { room, modes } from './room.js';
export async function armbot(w) {
  const { T, box, calm } = w, d = await load(T, 'arm.json'), kit = room(w, { back: 560, size: 430, z: 40, deep: 900 }), { R, m, add } = kit, rad = Math.PI / 180;
  const root = new T.Group(); root.rotation.x = -Math.PI / 2; w.scene.add(root);
  // one group per joint, each turning about its own axis from the pose the model was saved in
  const J = d.joints, mk = () => { const g = new T.Group(); g.matrixAutoUpdate = false; return g; }, G = { base: new T.Group(), turn: mk(), shoulder: mk(), elbow: mk(), wrist: mk(), grip: mk(), grip2: mk(), pen: new T.Group(), hold: new T.Group(), cord: new T.Group() };
  root.add(G.base, G.turn, G.cord); G.turn.add(G.shoulder); G.shoulder.add(G.elbow); G.elbow.add(G.wrist); G.wrist.add(G.hold, G.pen); G.hold.add(G.grip, G.grip2);
  d.mesh.forEach(q => { const [g, set] = q.userData.g.split('|'); (g === 'wrist' && set === 'gripper' ? G.hold : G[g] || G.base).add(q); });
  const A = new T.Matrix4(), B = new T.Matrix4(), ax = new T.Vector3(), bend = (k, deg) => { const j = J[k], g = G[k]; ax.set(...j.x); g.matrix.makeTranslation(...j.o).multiply(A.makeRotationAxis(ax, (deg - j.at) * rad)).multiply(B.makeTranslation(-j.o[0], -j.o[1], -j.o[2])); g.matrixWorldNeedsUpdate = true; };
  const pose = q => { bend('turn', q[0]); bend('shoulder', q[1]); bend('elbow', q[2]); bend('wrist', q[3]); bend('grip', q[4]); bend('grip2', -q[4]); };
  // the spare hand lies on the board
  const spare = new T.Group(); root.add(spare); { const P = new T.Matrix4().fromArray(d.park); G.pen.children.forEach(q => { const c = q.clone(); c.applyMatrix4(P); spare.add(c); }); }

  // ---------- the desk
  const ply = kit.wood('#d9b888', '#8a5a2c'); ply.wrapS = ply.wrapT = T.RepeatWrapping; ply.repeat.set(1 / 450, 1 / 450);
  const board = add(kit.slab(450, 450, 18, 1.5), [m('#fff', { map: ply, roughness: .7 }), m('#c9a473')], 0, 0, 0), lap = kit.laptop(-395, -215, .5, 1.95, kit.code()), wire = (pts, r, c, to = R) => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 70, r, 10), m(c, { roughness: .7 }), 0, 0, 0, to);
  kit.lamp(365, -300, Math.PI - .5); kit.mug(330, 60, '#2d63e0'); kit.plant(140, -400, 1.05); kit.cup(300, -150); kit.book(-420, 130, '#1c3fd7', 160, 220, 22, .25); kit.book(-416, 126, '#d8b45a', 140, 200, 18, .42, 22);
  // power comes in through the switch at the board's back right corner, out of the arm's reach
  wire([[26, 38, -78], [34, 30, -110], [80, 21, -150], [150, 21, -150], [200, 27, -152]], 2.6, '#23262e'); wire([[204, 27, -222], [208, 20, -260], [250, 4, -330], [330, 4, -420], [420, 4, -520]], 2.6, '#23262e'); wire([[-14, 36, -78], [-60, 24, -110], [-150, 21, -150], [-230, 6, -170], [-270, 10, -150]], 2.2, '#3a3f4a');
  const pickSet = new T.Group(), writeSet = new T.Group(); R.add(pickSet, writeSet);
  const mat = (t, r, c) => { const q = add(kit.slab(46, 46, 1.6, .7), m(c, { roughness: .9 }), Math.sin(t * rad) * r, 18, Math.cos(t * rad) * r, pickSet); q.rotation.y = t * rad; return q; };
  mat(38, 160, '#24345c'); mat(62, 160, '#24345c'); mat(-38, 160, '#e8b84a'); mat(-62, 160, '#e8b84a');
  const blocks = ['#d8564a', '#2f9e6e'].map(c => { const q = new T.Mesh(kit.slab(22, 22, 22, 2), m(c, { roughness: .5 })); q.castShadow = q.receiveShadow = true; q.geometry.translate(0, -11, 0); q.geometry.rotateX(Math.PI / 2); return q; });
  // paper and ink
  const pad = add(kit.slab(168, 92, 3, .8), m('#fbfaf5', { roughness: .95 }), 0, 18, 180, writeSet); for (let i = 0; i < 3; i++) add(new T.PlaneGeometry(156, .5), new T.MeshBasicMaterial({ color: '#a9bbe0' }), 0, 21.15, 150 + i * 28.6, writeSet).rotation.x = -Math.PI / 2;
  const N = d.ink.length, seg = 7, inkG = new T.BufferGeometry(), inkP = new Float32Array(N * 18), upto = new Int32Array(d.write.length + 1); let shaky = false;
  const wob = i => shaky ? [Math.sin(i * .31) * .9 + Math.sin(i * .117 + 1) * 1.1 + Math.sin(i * .83) * .35, Math.cos(i * .27 + 2) * .9 + Math.sin(i * .091) * 1.2 + Math.cos(i * .71) * .35] : [0, 0];
  const draw = () => { inkP.fill(0); upto.fill(0); let last = null, n = 0; d.ink.forEach((p, i) => { if (!p) { last = null; return; } const [a, b] = wob(i), c = [p[1] + a, -(p[2] + b), p[0]]; if (last) { let dx = c[0] - last[0], dz = c[1] - last[1], l = Math.hypot(dx, dz) || 1, h = .75, nx = -dz / l * h, nz = dx / l * h, ex = dx / l * .5, ez = dz / l * .5; const v = [[last[0] - ex + nx, last[1] - ez + nz], [last[0] - ex - nx, last[1] - ez - nz], [c[0] + ex + nx, c[1] + ez + nz], [c[0] + ex - nx, c[1] + ez - nz]]; [0, 2, 1, 1, 2, 3].forEach((k, j) => inkP.set([v[k][0], 0, v[k][1]], n * 18 + j * 3)); n++; } last = c; upto[Math.min(p[0], upto.length - 1)] = n; }); for (let i = 1; i < upto.length; i++) upto[i] = Math.max(upto[i], upto[i - 1]); inkG.attributes.position.needsUpdate = true; };
  inkG.setAttribute('position', new T.BufferAttribute(inkP, 3)); draw(); const ink = new T.Mesh(inkG, new T.MeshBasicMaterial({ color: '#1b2f86', side: T.DoubleSide })); ink.frustumCulled = false; ink.position.y = 21.35; writeSet.add(ink);

  // ---------- playing it
  const p = box.closest('[data-demo]'), play = p?.querySelector('[data-do=play]'), bar = p?.querySelector('input[type=range]'), shake = p?.querySelector('[data-do=shake]'), say = p?.querySelector('output');
  const SAY = { pick: 'Moving two blocks to the yellow mats and back, at the 30° a second its safety rules allow.', write: 'Writing with the pen hand. These are perfect motors, which real ones aren’t.', shaky: 'About what I expect from these motors: 2 to 3 mm of wobble. That’s why the letters are an inch tall.', part: 'The arm on its own, with the gripper on. The real CAD model.' };
  let t = 0, run = !calm, mode = 'pick', count = -1; const at = [[...'ab'], 0]; at.length = 0;
  const lay = (b, s) => { root.add(b); const q = d.spots[s]; b.position.set(q[0], q[1], 11); b.rotation.set(0, 0, q[2] * rad); };
  const START = ['a', 'b'], END = [['a', 'c'], ['b', 'd'], ['d', 'b'], ['c', 'a']];
  const settle = f => { let where = [...START], held = -1, trip = 0; for (const [n, k, on] of d.events) { if (n > f) break; if (on) held = k; else { held = -1; where[k] = END[trip][1]; trip++; } } blocks.forEach((b, k) => { if (k === held) { if (b.parent !== G.hold) { const e = d.events.filter(v => v[0] <= f && v[1] === k && v[2]).pop(); pose(d.pick[e[0]]); lay(b, where[k]); root.updateMatrixWorld(true); G.hold.attach(b); } } else lay(b, where[k]); }); };
  const show = () => { const k = mode === 'write' ? 'write' : 'pick', Q = d[k], f = mode === 'part' ? 0 : t * d.fps % (Q.length - 1), i = Math.floor(f), u = f - i; if (k === 'pick' && mode !== 'part') settle(i); pose(mode === 'part' ? [28, 5, 75, 30, 22] : Q[i].map((v, j) => v + (Q[i + 1][j] - v) * u)); inkG.setDrawRange(0, upto[i] * 6); if (bar) bar.value = Math.round(f / Q.length * 1000); if (play) play.textContent = run ? 'Pause' : 'Play'; };
  const words = () => { if (say) say.textContent = SAY[mode === 'write' && shaky ? 'shaky' : mode]; if (shake) { shake.hidden = mode !== 'write'; shake.textContent = shaky ? 'Show perfect motors' : 'Show real wobble'; } const c = p?.querySelector('.cnc label'); if (c) c.hidden = mode === 'part'; if (play) play.hidden = mode === 'part'; };
  play?.addEventListener('click', () => { run = !run; show(); w.redraw(); });
  bar?.addEventListener('input', () => { run = false; t = bar.value / 1000 * d[mode === 'write' ? 'write' : 'pick'].length / d.fps; show(); w.redraw(); });
  shake?.addEventListener('click', () => { shaky = !shaky; draw(); words(); show(); w.redraw(); });
  const desk = { a: .5, b: .36, d: 1120, fit: 1.12, min: .06, max: 1.35, sway: .3 };
  modes(w, { pick: { s: { ...desk, a: .62 }, look: [0, 120, 20] }, write: { s: { ...desk, a: .3, b: .5, d: 900 }, look: [0, 92, 70] }, part: { s: { a: .6, b: .22, d: 760, fit: 1.05, sway: .7 }, look: [0, 118, 20] } }, n => {
    mode = n; t = n === 'write' && calm ? (d.write.length - 40) / d.fps : n === 'pick' && calm ? 5.4 : 0; kit.show(n !== 'part'); root.position.y = n === 'part' ? 0 : 18; pickSet.visible = n === 'pick'; blocks.forEach(b => b.visible = n === 'pick'); writeSet.visible = n === 'write'; G.hold.visible = n !== 'write'; G.pen.visible = n === 'write'; spare.visible = n === 'pick'; G.cord.visible = n !== 'part'; words(); show();
  });
  w.tick = dt => { if (!run || mode === 'part') return false; t += dt; show(); return true; };
}
