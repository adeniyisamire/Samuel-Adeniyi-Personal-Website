// ACEN in 3D: the classroom unit, from its CAD model, and the wiring as a table-top diagram.
import { label } from './view3d.js';

const SAYS = { panel: 'Solar panel. Charges the battery', tilt: 'Tilt mount. Sets the panel from 10 to 50 degrees', post: 'Post. Holds the panel up', hatch: 'Battery cover', lid: 'Clear lid, so you can see the electronics', deck: 'Deck. The street the buildings stand on', tray: 'Tray for the ESP32, relays and power meters', battery: 'Battery. 12 volts, about 0.09 kWh', homes: 'Homes. A real outlet', library: 'Library. A real outlet', school: 'School. A real outlet', base: 'Base. Holds the battery and electronics' };
const LIFT = { panel: 190, tilt: 178, post: 95, homes: 88, library: 88, school: 88, deck: 42, hatch: 78, lid: 78, battery: 34, tray: 40, base: 0 };

export async function unit(w) {
  const { T, scene, box, s, look } = w, K = 1 / 13.5;   // the model counts in 1/13.5 mm
  const data = await (await fetch(new URL('./acen-unit.json', import.meta.url))).json();
  const all = new T.Group(); all.rotation.x = -Math.PI / 2; all.scale.setScalar(K); all.position.set(-2971 * K, 0, 1620 * K); scene.add(all);
  const run = a => { let v = 0; return a.map(x => v += x); }, groups = [];
  data.forEach(q => {
    const pos = new Float32Array(q.points.length), sum = [0, 0, 0]; q.points.forEach((v, i) => pos[i] = sum[i % 3] += v);
    let geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(run(q.corners)); geo = geo.toNonIndexed(); geo.computeVertexNormals();
    q.copies.forEach(c => {
      const g = new T.Group(), mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: c.color, roughness: .7, side: T.DoubleSide, ...(q.name === 'lid' && { transparent: true, opacity: .32, depthWrite: false }) }));
      mesh.applyMatrix4(new T.Matrix4().fromArray(c.matrix)); g.add(mesh); g.userData.id = q.name; all.add(g); groups.push([g, LIFT[q.name] / K]);
    });
  });
  Object.assign(s, { a: -.5, b: .42, d: 830, fit: 1.25, min: -.1 }); look.set(0, 92, 0);
  const slide = document.getElementById('apart'), info = document.getElementById('unit-info'), rest = info.textContent;
  let now = 0;
  const to = () => +slide.value / 100;
  w.tick = dt => { if (Math.abs(now - to()) < .002) return false; now += (to() - now) * Math.min(1, dt * 9); groups.forEach(([g, l]) => g.position.z = l * now); look.y = 92 + now * 92; w.far = 1 + now * .5; return true; };
  if (w.calm) slide.addEventListener('input', w.redraw);
  w.pick = id => info.textContent = id ? SAYS[id] + '.' : rest;
}

export async function wiring(w) {
  const { T, scene, box, s, look, calm } = w, m = (color, o) => new T.MeshStandardMaterial({ color, roughness: .6, ...o });
  try { await document.fonts.load('600 16px Inter'); } catch {}
  const pt = (x, y) => [(x - 430) / 4, (y - 208) / 3.2];
  const table = new T.Mesh(new T.BoxGeometry(232, 3, 128), m('#0d1a38')); table.position.y = -1.6; scene.add(table); const pale = m('#e6ecff');
  const node = (id, x, y, bw, bd, h, color, t, sub, ink = '#fff', dim = '#b9c6e6') => {
    const g = new T.Group(), [px, pz] = pt(x, y), side = m(color); g.position.set(px, h / 2, pz);
    const top = new T.MeshStandardMaterial({ map: label(T, [[t, bd / 2 - 2.4, 5, ink], [sub, bd / 2 + 3.4, 3.3, dim, 500]], bw, bd, { px: 16, bg: color }), roughness: .6 });
    g.add(new T.Mesh(new T.BoxGeometry(bw, h, bd), [side, side, top, side, side, side])); g.userData.id = id; scene.add(g); return { g, side, top };
  };
  const N = {
    adapter: node('adapter', 95, 80, 38, 21, 9, '#20335f', '12 V adapter', 'from the wall'), charger: node('charger', 95, 208, 38, 21, 9, '#20335f', 'Charger', 'switched by a relay'), solar: node('solar', 95, 335, 38, 21, 5, '#20335f', 'Solar panel', 'tilts 10° to 50°'),
    esp: node('esp', 325, 208, 38, 25, 12, '#1c3fd7', 'ESP32', 'makes the calls', '#fff', '#dbe3ff'), battery: node('battery', 325, 335, 38, 21, 16, '#8a6414', 'Battery', '0.09 kWh, 12 V', '#fff', '#ffe9b8'),
    relays: node('relays', 550, 208, 34, 100, 11, '#2a3f73', 'Relays', 'pick the source'), homes: node('homes', 770, 80, 34, 21, 12, '#1f5a43', 'Homes', 'outlet', '#fff', '#c8ecd9'), library: node('library', 770, 208, 34, 21, 12, '#1f5a43', 'Library', 'outlet', '#fff', '#c8ecd9'), school: node('school', 770, 335, 34, 21, 12, '#1f5a43', 'School', 'outlet', '#fff', '#c8ecd9')
  };
  const wire = (pts, color, r = .7) => { const v = pts.map(p => new T.Vector3(pt(...p)[0], 3, pt(...p)[1])), path = new T.CurvePath(); for (let i = 1; i < v.length; i++) path.add(new T.LineCurve3(v[i - 1], v[i])); v.forEach((a, i) => { if (!i) return; const b = v[i - 1], q = new T.Mesh(new T.CylinderGeometry(r, r, a.distanceTo(b), 10), color ? m(color) : pale); q.position.copy(a).add(b).multiplyScalar(.5); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), a.clone().sub(b).normalize()); scene.add(q); const j = new T.Mesh(new T.SphereGeometry(r, 10, 8), q.material); j.position.copy(a); scene.add(j); }); return path; };
  const W = { wall: wire([[170, 80], [480, 80]]), esp: wire([[170, 80], [325, 80], [325, 165]]), charge: wire([[170, 208], [210, 208], [210, 315], [250, 315]]), sun: wire([[170, 335], [250, 335]]), batt: wire([[400, 335], [480, 335]]), homes: wire([[620, 80], [700, 80]]), library: wire([[620, 208], [700, 208]]), school: wire([[620, 335], [700, 335]]), order: wire([[400, 208], [480, 208]], '#5b8def', .5) };
  [[325, 122], [210, 335], [440, 335], [660, 80], [660, 208], [660, 335]].forEach(p => { const g = new T.Group(), q = new T.Mesh(new T.CylinderGeometry(3, 3, 5, 24), m('#e8b84a', { metalness: .3 })); q.position.set(pt(...p)[0], 3, pt(...p)[1]); g.add(q); g.userData.id = 'meter'; scene.add(g); });
  const ball = new T.SphereGeometry(1.35, 12, 10), gold = new T.MeshBasicMaterial({ color: '#ffd057' }), blue = new T.MeshBasicMaterial({ color: '#9dbcff' }), beads = [];
  Object.entries(W).forEach(([k, path]) => { const n = Math.max(2, Math.round(path.getLength() / 11)); for (let i = 0; i < n; i++) { const b = new T.Mesh(ball, k === 'order' ? blue : gold); scene.add(b); beads.push({ b, k, path, t: i / n, v: 13 / path.getLength() }); } });
  const outs = ['homes', 'library', 'school'], MODE = {
    wall: { on: ['wall', 'esp', 'charge', 'sun', 'order', ...outs], say: 'Running on the wall. The adapter feeds the outlets while the charger and the sun fill the battery.' },
    battery: { on: ['esp', 'sun', 'batt', 'order', ...outs], say: 'Running on the battery. The ESP32 has moved the outlets off the wall, so the wall supplies only the ESP32.' },
    crash: { on: ['wall', 'sun', ...outs], say: 'The ESP32 has crashed. Its relays fall back by themselves: outlets on the wall, charger off.' }
  };
  let mode = 'wall';
  const info = document.getElementById('wire-info'), btns = [...document.querySelectorAll('[data-wire]')];
  const set = k => { mode = k; info.textContent = MODE[k].say; btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.wire === k)); beads.forEach(b => b.b.visible = MODE[k].on.includes(b.k)); const off = k === 'crash'; N.esp.side.color.set(off ? '#3a3f4c' : '#1c3fd7'); N.esp.top.color.set(off ? '#555' : '#fff'); w.redraw(); };
  btns.forEach(b => b.addEventListener('click', () => set(b.dataset.wire)));
  const place = dt => beads.forEach(b => { b.t = (b.t + dt * b.v) % 1; b.path.getPointAt(b.t, b.b.position); });
  place(0); set(mode);
  w.skin(on => { table.material.color.set(on ? '#dfe5e8' : '#0d1a38'); pale.color.set(on ? '#66758f' : '#e6ecff'); });
  w.tick = dt => { if (calm) return false; place(dt); return true; };
  Object.assign(s, { a: -.12, b: 1, d: 262, fit: 1.72, sway: .2, min: .15 }); look.set(0, 0, 4);
}

// The wall reader: its printed shell, unpacked from 16-bit positions, plus the screen and sensors.
export async function reader(w) {
  const { T, scene, s, look } = w, parts = (await import('./acen-reader.js')).default;
  try { await document.fonts.load('600 16px Inter'); } catch {}
  const all = new T.Group(); all.rotation.x = -Math.PI / 2; scene.add(all);
  const bytes = b => Uint16Array.from(new Uint16Array(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer));
  parts.forEach(p => {
    const v = bytes(p.v), pos = new Float32Array(v.length); for (let i = 0; i < v.length; i++) pos[i] = p.o[i % 3] + v[i] / 65535 * p.s[i % 3];
    let g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex([...bytes(p.i)]); g = g.toNonIndexed(); g.computeVertexNormals();
    all.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: p.c, roughness: .75, side: T.DoubleSide })));
  });
  const put = (geo, mat, x, y, z) => { const q = new T.Mesh(geo, mat); q.position.set(x, z, -y); scene.add(q); return q; };
  put(new T.PlaneGeometry(74, 34), new T.MeshBasicMaterial({ map: label(T, [['Air on since 5:02', 10, 7, '#12161f'], ['Lights off, 71°F', 19.5, 5.6, '#12161f', 500], ['School closed today', 27.5, 5.6, '#12161f', 500]], 74, 34, { px: 12, bg: '#e9ebe4' }) }), 0, -26, 58);
  put(new T.SphereGeometry(4, 24, 16), new T.MeshStandardMaterial({ color: '#7fb4ff', emissive: '#2d63e0', emissiveIntensity: .5 }), 0, -25, 104);
  put(new T.BoxGeometry(24, 13, 2), new T.MeshStandardMaterial({ color: '#5a3f9e' }), 42, -24, 25);
  Object.assign(s, { a: -.35, b: .16, d: 330, fit: 1.15, min: -.5, max: 1.3 }); look.set(0, 68, 14);
}
