// The AERIS wind tunnel in 3D. Speeds, rule and probe height all come from rig.js.
import { label } from './view3d.js';

export async function tunnel(w) {
  const { T, scene, box, s, look } = w, rig = box.closest('[data-rig]').rig, m = (color, o) => new T.MeshStandardMaterial({ color, roughness: .6, ...o });
  try { await document.fonts.load('600 16px Inter'); } catch {}
  const L = 150, H = 50, D = 50, add = (geo, mat, x, y, z, to = scene) => { const q = new T.Mesh(geo, mat); q.position.set(x, y, z); to.add(q); return q; };
  const base = add(new T.BoxGeometry(L + 34, 2, D + 12), m('#14264f'), 6, -1, 0), nets = [], signs = [];
  const glass = add(new T.BoxGeometry(L, H, D), new T.MeshBasicMaterial({ color: '#5b8def', transparent: true, opacity: .07, depthWrite: false, side: T.DoubleSide }), 14, H / 2, 0);
  const frame = new T.LineSegments(new T.EdgesGeometry(glass.geometry), new T.LineBasicMaterial({ color: '#5b8def' })); frame.position.copy(glass.position); scene.add(frame);
  // box fan, its lower half covered with screen
  const fx = -68, dark = m('#0a1430'), fan = new T.Group(); fan.position.set(fx, H / 2, 0); scene.add(fan);
  [[0, H / 2, D, 3], [0, -H / 2, D, 3]].forEach(([x, y, d, t]) => add(new T.BoxGeometry(12, t, d + 3), dark, fx, H / 2 + y, 0)); [-1, 1].forEach(k => add(new T.BoxGeometry(12, H, 3), dark, fx, H / 2, k * D / 2));
  for (let i = 0; i < 3; i++) { const a = new T.Group(); a.rotation.x = i * 2.094; const b = add(new T.SphereGeometry(1, 20, 14), m('#8fa9ff'), 0, 11.5, 0, a); b.scale.set(1, 11, 5.5); b.rotation.y = .6; fan.add(a); }
  const hub = add(new T.CylinderGeometry(3.4, 3.4, 5, 24), m('#fff'), 0, 0, 0, fan); hub.rotation.z = Math.PI / 2;
  const net = []; for (let z = -D / 2; z <= D / 2; z += 2) net.push(0, 0, z, 0, 23, z); for (let y = 0; y <= 23; y += 2) net.push(0, y, -D / 2, 0, y, D / 2);
  [0, 2.5].forEach(o => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(net, 3)); const q = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#c9d6ff', transparent: true, opacity: .55 })); q.position.x = -60 + o; scene.add(q); nets.push(q.material); });
  // probes on a sliding rod
  const px = 48; add(new T.CylinderGeometry(1, 1, H, 16), m('#aeb9d6', { metalness: .5 }), px + 14, H / 2, 0);
  const gold = m('#ffd057', { metalness: .3 }), arm = new T.Group(); scene.add(arm);
  [0, 10].forEach(y => { const q = add(new T.CylinderGeometry(.75, .75, 16, 14), gold, px + 6, y, 0, arm); q.rotation.z = Math.PI / 2; const tip = add(new T.ConeGeometry(.75, 2.4, 14), gold, px - 3.2, y, 0, arm); tip.rotation.z = Math.PI / 2; add(new T.BoxGeometry(4, 3.4, 4), gold, px + 14, y, 0, arm); });
  add(new T.CylinderGeometry(.6, .6, 10, 10), gold, px + 17, 5, 0, arm);
  const lamp = m('#8fa3f7', { emissive: '#8fa3f7', emissiveIntensity: 1.4 }); add(new T.SphereGeometry(2.6, 20, 16), lamp, px + 14, H + 3.4, 0);
  // air: each streak is a short wavy line
  const N = 300, SEG = 5, drops = Array.from({ length: N }, () => ({ x: Math.random(), y: .03 + Math.random() * .94, z: Math.random() - .5, p: Math.random() * 6.28, d: 2 + Math.random() * 5 }));
  const pos = new Float32Array(N * SEG * 6), col = new Float32Array(N * SEG * 6), air = new T.BufferGeometry(); air.setAttribute('position', new T.BufferAttribute(pos, 3)); air.setAttribute('color', new T.BufferAttribute(col, 3));
  const lines = new T.LineSegments(air, new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .95 })); lines.frustumCulled = false; scene.add(lines);
  const slow = new T.Color('#3f63d8'), quick = new T.Color('#e4ecff'), wild = new T.Color('#ffb95a'), c = new T.Color();
  function flow(dt) {
    let k = 0;
    for (const p of drops) {
      const u = speed(p.y), r = rough(p.y); p.x += u * dt * .075; p.p += dt * (4 + p.d); if (p.x > 1.02) { p.x = 0; p.y = .03 + Math.random() * .94; p.z = Math.random() - .5; }
      const len = u * .017, at = (q, o) => { const x = Math.max(0, Math.min(1, p.x - len * q)), g = r > .15 ? r * 2.3 : 0; pos[o] = -58 + x * 146; pos[o + 1] = p.y * H + Math.sin(p.p + q * 7) * g; pos[o + 2] = p.z * (D - 6) + Math.cos(p.p * 1.3 + q * 6) * g; };
      c.copy(slow).lerp(quick, Math.min(1, (u - 2.4) / 3)).lerp(wild, Math.min(1, r * 1.15));
      for (let i = 0; i < SEG; i++) { at(i / SEG, k); at((i + 1) / SEG, k + 3); for (let j = 0; j < 6; j += 3) { col[k + j] = c.r; col[k + j + 1] = c.g; col[k + j + 2] = c.b; } k += 6; }
    }
    air.attributes.position.needsUpdate = air.attributes.color.needsUpdate = true;
  }
  [['Fast and smooth', 43, '#e4ecff', '#142f86'], ['Turbulent', 23, '#ffb95a', '#a34a00'], ['Slow', 6, '#9db4ff', '#4a63b8']].forEach(([t, y, ...ink]) => { const maps = ink.map(k => label(T, [[t, 4, 4.4, k]], 38, 8, { px: 16 })), q = new T.Sprite(new T.SpriteMaterial({ map: maps[0], depthTest: false, transparent: true })); q.scale.set(38, 8, 1); q.position.set(108, y, 0); scene.add(q); signs.push([q.material, maps]); });
  w.skin(on => { slow.set(on ? '#8ea6ee' : '#3f63d8'); quick.set(on ? '#17379c' : '#e4ecff'); wild.set(on ? '#d9690a' : '#ffb95a'); base.material.color.set(on ? '#c3cde0' : '#14264f'); glass.material.opacity = on ? .1 : .07; frame.material.color.set(on ? '#3c62c4' : '#5b8def'); nets.forEach(q => q.color.set(on ? '#54688f' : '#c9d6ff')); signs.forEach(([q, m]) => { q.map = m[+on]; }); flow(0); });
  const LIGHT = { CRUISE: '#8fa3f7', CANDIDATE: '#ffb21a', RIDE: '#17d06a', EXIT: '#ff4a3d' };
  let y = -1, st = '';
  flow(.01); for (let i = 0; i < 60; i++) flow(.05);
  w.tick = dt => {
    let change = false;
    if (rig.y() !== y) { y = rig.y(); arm.position.y = y * H; change = true; }
    if (rig.state() !== st) { st = rig.state(); lamp.color.set(LIGHT[st]); lamp.emissive.set(LIGHT[st]); change = true; }
    if (rig.running()) { flow(dt); fan.rotation.x += dt * 9; change = true; }
    return change;
  };
  Object.assign(s, { a: -.42, b: .3, d: 262, fit: 1.55, sway: .16, min: .02, max: 1.4 }); look.set(16, 22, 0);
}
