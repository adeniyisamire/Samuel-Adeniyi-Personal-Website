// The home page desk. Everything standing on it is a project: tap one and the camera moves in. The arm, the orca toy, the ACEN unit and the AERIS board are the real models, made lighter.
import { load } from './scene-prints.js';
import { room, smooth } from './room.js';
import { board } from './scene-board.js';
export async function desk(w) {
  const { T, box, calm, s, look } = w, d = await load(T, 'desk.json'), kit = room(w, { back: 560, size: 620, wide: 2700, deep: 1900, z: 330, wall: '#d3dae8' }), { R, m, add } = kit, rad = Math.PI / 180;
  kit.show(true);
  const O = {}, thing = (id, x, z, turn = 0, k = 1) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = turn; g.scale.setScalar(k); g.userData.id = id; R.add(g); return O[id] = g; };
  const up = g => { const q = new T.Group(); q.rotation.x = -Math.PI / 2; g.add(q); return q; };
  const pic = f => { const t = new T.TextureLoader().load(new URL('../img/' + f, import.meta.url).href, w.redraw); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

  // robotic arm
  const arm = up(thing('arm', -545, -130, .35, 1.15)), J = d.joints, mk = () => { const g = new T.Group(); g.matrixAutoUpdate = false; return g; }, G = { base: new T.Group(), cord: new T.Group(), turn: mk(), shoulder: mk(), elbow: mk(), wrist: mk(), grip: mk(), grip2: mk(), hold: new T.Group(), pen: new T.Group() };
  arm.add(G.base, G.turn, G.cord); G.turn.add(G.shoulder); G.shoulder.add(G.elbow); G.elbow.add(G.wrist); G.wrist.add(G.hold); G.hold.add(G.grip, G.grip2); G.cord.visible = false;
  const A = new T.Matrix4(), B = new T.Matrix4(), ax = new T.Vector3(), bend = (k, deg) => { const j = J[k], g = G[k]; ax.set(...j.x); g.matrix.makeTranslation(...j.o).multiply(A.makeRotationAxis(ax, (deg - j.at) * rad)).multiply(B.makeTranslation(-j.o[0], -j.o[1], -j.o[2])); g.matrixWorldNeedsUpdate = true; };
  const pose = q => { bend('turn', q[0]); bend('shoulder', q[1]); bend('elbow', q[2]); bend('wrist', q[3]); bend('grip', q[4]); bend('grip2', -q[4]); };
  // orca toy
  const toy = up(thing('orca', -290, 170, .3, 1.1)), P = {}; for (const k of ['box', 'turn', 'head', 'middle', 'fin', 'tail']) toy.add(P[k] = new T.Group()); P.turn.position.set(...d.axis);
  const swim = a => { P.turn.rotation.x = -a * Math.PI * 2; for (const k in d.lifts) { const u = a * 180, i = Math.floor(u) % 180, L = d.lifts[k]; P[k].position.z = L[i] + (L[(i + 1) % 180] - L[i]) * (u - Math.floor(u)); } };
  // ACEN unit
  const unit = up(thing('acen', 455, -190, -.22, .86));
  d.mesh.forEach((q, i) => { const o = d.parts[i].o, g = d.parts[i].g; if (o === 'arm') { const [a, set] = g.split('|'); if (set !== 'pen') (a === 'wrist' && set ? G.hold : G[a] || G.base).add(q); } else if (o === 'orca') { if (g === 'turn') q.position.set(...d.axis.map(v => -v)); P[g].add(q); } else { if (g === 'lid') { q.material = q.material.clone(); Object.assign(q.material, { transparent: true, opacity: .32, depthWrite: false }); q.castShadow = false; } unit.add(q); } });
  // AERIS board, on four short posts
  const aeris = thing('aeris', 330, 160, -.2, 1.6), lift = new T.Group(); lift.position.y = 9; aeris.add(lift); await board({ ...w, scene: lift, s: {}, look: { set() {} }, box: { dataset: {} }, calm: true }); lift.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; });
  [[-46, -43], [46, -43], [-46, 43], [46, 43]].forEach(([x, z]) => add(new T.CylinderGeometry(2.6, 2.6, 7.5, 16), m('#d5dae4', { metalness: .6, roughness: .35 }), x, 3.7, z, aeris));

  // laptop with Sunledger open
  { const g = thing('sunledger', 0, -150, 0, 1.18), l = kit.laptop(0, 0, 0, 1.9, pic('sunledger-share.webp')); g.add(l); }
  // the paper
  { const g = thing('grid', -25, 225, .1), sheet = (x, z, r, y, map) => { const q = add(new T.BoxGeometry(200, 1, 268), map ? [m('#fff'), m('#fff'), m('#fff', { map, roughness: .95 }), m('#fff'), m('#fff'), m('#fff')] : m('#f6f5f0', { roughness: .95 }), x, y, z, g); q.rotation.y = r; };
    const fig = new Image(); fig.src = new URL('../img/grid-result.webp', import.meta.url).href; await fig.decode().catch(() => {});
    const page = kit.paint(800, 1072, (c, W, H) => { c.fillStyle = '#fdfcf8'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a2036'; c.font = '600 37px Georgia,serif'; c.textAlign = 'center'; ['Single-Phase Photovoltaic Connections', 'and Volt-VAR Control'].forEach((t, i) => c.fillText(t, W / 2, 96 + i * 48)); c.font = '27px Georgia,serif'; c.fillText('Samuel Adeniyi', W / 2, 204); if (fig.naturalWidth) c.drawImage(fig, 60, 400, 680, 680 * fig.naturalHeight / fig.naturalWidth); c.fillStyle = '#c4c8d2'; const line = (y, n, x = 60, l = 680) => { for (let i = 0; i < n; i++) c.fillRect(x, y + i * 21, i === n - 1 ? l * .6 : l, 7); }; line(250, 6); line(744, 13, 60, 325); line(744, 13, 415, 325); });
    sheet(7, 5, -.05, .5); sheet(-3, 2, .03, 1.5); sheet(0, 0, 0, 2.6, page); }
  // a small panel lighting a bulb
  { const g = thing('solar', -680, 235, .3, 1.15), cells = kit.paint(480, 320, (c, W, H) => { c.fillStyle = '#10265e'; c.fillRect(0, 0, W, H); for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { c.fillStyle = '#1d3f93'; c.fillRect(x * 80 + 4, y * 80 + 4, 72, 72); c.fillStyle = '#7f9ad8'; [20, 40, 60].forEach(k => c.fillRect(x * 80 + k, y * 80 + 4, 1.6, 72)); } }), p = new T.Group(); p.position.set(-20, 62, -10); p.rotation.x = .75; g.add(p);
    const side = m('#cfd5df', { metalness: .5, roughness: .4 }); add(new T.BoxGeometry(176, 6, 122), [side, side, m('#fff', { map: cells, roughness: .25, envMap: w.env }), side, side, side], 0, 0, 0, p); [-62, 62].forEach(x => { const q = add(new T.CylinderGeometry(3, 3, 78, 12), side, x - 20, 38, -34, g); q.rotation.x = -.2; }); add(new T.BoxGeometry(150, 6, 60), side, -20, 3, -20, g);
    add(new T.CylinderGeometry(20, 23, 16, 32), m('#f1f3f7'), 104, 8, 34, g); add(new T.CylinderGeometry(11, 11, 16, 24), m('#b9a06a', { metalness: .7, roughness: .35 }), 104, 23, 34, g); const glow = add(new T.SphereGeometry(19, 32, 24), new T.MeshStandardMaterial({ color: '#fff3cf', emissive: '#ffcf6b', emissiveIntensity: 1.25 }), 104, 46, 34, g); glow.castShadow = false; const pt = new T.PointLight('#ffc765', 26000, 260); pt.position.set(104, 60, 34); g.add(pt);
    add(new T.TubeGeometry(new T.CatmullRomCurve3([[52, 6, -14], [82, 3, -20], [112, 3, 0], [106, 5, 14]].map(a => new T.Vector3(...a))), 40, 2, 8), m('#23262e'), 0, 0, 0, g); }
  // glasses with a code reflected in one lens
  { const g = thing('solus', 165, 455, -.05, 1.25), rim = m('#1b1d24', { roughness: .3 }), code = kit.paint(256, 200, (c, W, H) => { c.fillStyle = '#0a1420'; c.fillRect(0, 0, W, H); c.fillStyle = '#5dfc9c'; c.font = '700 74px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('7942', W / 2, 126); });
    [-34, 34].forEach(x => { const r = add(new T.TorusGeometry(26, 2.6, 14, 56), rim, x, 25, 0, g); r.scale.set(1.1, .88, 1); const l = add(new T.CircleGeometry(25, 48), x > 0 ? new T.MeshBasicMaterial({ map: code, side: T.DoubleSide }) : m('#9fb6d6', { transparent: true, opacity: .3, roughness: .1, side: T.DoubleSide }), x, 25, 0, g); l.scale.set(1.1, .88, 1); l.castShadow = false; });
    const br = add(new T.TorusGeometry(8, 2.2, 10, 24, Math.PI), rim, 0, 27, 0, g); br.scale.y = .7; [-62, 62].forEach(x => { const t = add(new T.BoxGeometry(3, 5, 118), rim, x, 26, -59, g); t.rotation.x = .1; const e = add(new T.BoxGeometry(3, 5, 34), rim, x, 13, -128, g); e.rotation.x = -.9; }); }
  // tablet with the game
  { const g = thing('horizon', 660, 185, -.45, 1.12), p = new T.Group(); p.position.set(0, 4, 20); p.rotation.x = -.32; g.add(p); const b = kit.slab(236, 158, 8, 3); b.rotateX(Math.PI / 2); b.translate(0, 79, 0); add(b, m('#20242f', { roughness: .4 }), 0, 0, -8, p); const f = add(new T.PlaneGeometry(220, 124), new T.MeshBasicMaterial({ map: pic('horizon-ring.webp'), toneMapped: false }), 0, 79, .6, p); f.castShadow = false; const st = add(new T.BoxGeometry(90, 120, 4), m('#3a4152'), 0, 52, -52, g); st.rotation.x = .42; }
  kit.plant(-318, -330, 1.3); kit.lamp(870, -330, Math.PI - .6);

  // a tap on any piece counts as a tap on the whole object
  for (const k in O) O[k].traverse(q => { if (q !== O[k]) q.userData = {}; });

  // ---------- moving in and out
  const ALL = { look: [10, 70, 60], a: .04, b: .46, d: 1640, fit: 2.02 }, V = { arm: [[0, 150, 20], .12, .3, 760], orca: [[0, 95, 0], .55, .26, 520], acen: [[0, 120, 0], -.62, .36, 800], aeris: [[0, 12, 0], -.1, .85, 390], sunledger: [[0, 118, -40], 0, .2, 640], grid: [[0, 0, 0], .12, 1.12, 620], solar: [[10, 48, 0], .55, .38, 480], solus: [[0, 26, -20], .3, .24, 330], horizon: [[0, 74, 10], -.38, .22, 480] };
  const ring = new T.Mesh(new T.RingGeometry(.972, 1, 96), new T.MeshBasicMaterial({ color: '#2f6bff', transparent: true, opacity: 0, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 1.2; R.add(ring);
  const size = {}; for (const k in O) { const b = new T.Box3().setFromObject(O[k]); size[k] = { r: Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2 + 8, x: (b.max.x + b.min.x) / 2, z: (b.max.z + b.min.z) / 2, y: b.max.y }; }
  let from = null, to = null, u = 1, t = 0, at = '', over = '', sx = 0, sy = 0;
  const now = () => ({ look: look.toArray(), a: s.a, b: s.b, d: s.d, fit: s.fit });
  const view = k => { if (!V[k]) return ALL; const [l, a, b, dist] = V[k], g = O[k].position; return { look: [g.x + l[0], l[1], g.z + l[2]], a, b, d: dist, fit: 1.75 }; };
  const put = v => { look.set(...v.look); Object.assign(s, { a: v.a, b: v.b, d: v.d, fit: v.fit }); if (w.home) Object.assign(w.home, { a: v.a, b: v.b, d: v.d }); };
  const go = (k, quick) => { at = V[k] ? k : ''; s.spin = false; from = now(); to = view(at); from.a = to.a + Math.atan2(Math.sin(from.a - to.a), Math.cos(from.a - to.a)); u = calm || quick ? 1 : 0; if (u) put(to); w.redraw(); };
  Object.assign(s, { min: .05, max: 1.4, sway: .12 }); go(box.dataset.at || '', true); s.spin = !calm && !at;
  box.addEventListener('go', e => go(e.detail));
  const tag = document.createElement('b'); tag.className = 'dk-tag'; tag.hidden = true; box.append(tag);
  const v3 = new T.Vector3();
  w.after = () => { const k = over && over !== at ? over : ''; tag.hidden = !k; if (!k) return; const z = size[k]; v3.set(z.x, z.y + 14, z.z).project(w.cam); tag.textContent = document.querySelector(`.dk[data-o="${k}"]`)?.dataset.n || ''; tag.style.transform = `translate(-50%,-100%) translate(${(v3.x + 1) / 2 * box.clientWidth}px,${(1 - v3.y) / 2 * box.clientHeight}px)`; };
  w.pick = id => { id = O[id] ? id : ''; if (id !== over) { over = id; box.classList.toggle('hot', !!id && id !== at); w.redraw(); } };
  box.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; }); box.addEventListener('pointerleave', () => w.pick(''));
  box.addEventListener('click', e => { if (e.target.closest('.v3bar') || Math.hypot(e.clientX - sx, e.clientY - sy) > 7 || !over) return; box.dispatchEvent(new CustomEvent('picked', { detail: over, bubbles: true })); });
  pose([64, -4, 82, 34, 24]); swim(0);
  w.tick = dt => {
    let busy = false;
    if (u < 1) { u = Math.min(1, u + dt / 1.15); const e = smooth(u), f = (a, b) => a + (b - a) * e, arc = Math.sin(Math.PI * e) * (at && from.d < 1100 ? 260 : 0); put({ look: from.look.map((v, i) => f(v, to.look[i])), a: f(from.a, to.a), b: f(from.b, to.b), d: f(from.d, to.d) + arc, fit: f(from.fit, to.fit) }); busy = true; }
    const k = at || over, z = size[k], mt = ring.material; if (z) { ring.position.x = z.x; ring.position.z = z.z; ring.scale.setScalar(z.r); } const want = z ? .85 : 0; if (Math.abs(mt.opacity - want) > .01) { mt.opacity += (want - mt.opacity) * Math.min(1, dt * 9); busy = true; }
    if (!calm && (at === 'arm' || at === 'orca')) { t += dt; if (at === 'arm') pose([64 + Math.sin(t * .8) * 26, -4 + Math.sin(t * .55) * 9, 82 + Math.sin(t * .7) * 10, 34 + Math.sin(t * .9) * 12, 13 + Math.sin(t * 1.6) * 11]); else swim(t / 4 % 1); busy = true; }
    return busy;
  };
}
