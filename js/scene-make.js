// Two class projects in 3D: robot arms passing a block, and a box cut by my own CNC code.
import { label } from './view3d.js';
import * as path from './cnc-path.js';

const panel = w => { const p = w.box.closest('[data-demo]'); return { p, on: (a, f) => p.querySelectorAll(`[data-do="${a}"]`).forEach(b => b.addEventListener('click', () => { f(b); w.redraw(); })), play: p.querySelector('[data-do="play"]'), say: p.querySelector('output') }; };
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, mix = (a, b, t) => a + (b - a) * t;

export async function carve(w) {
  const { T, scene, s, look, calm } = w, ui = panel(w), bar = ui.p.querySelector('input');
  const wood = new T.MeshStandardMaterial({ color: '#d8b487', roughness: .85, side: T.DoubleSide }), smooth = new T.MeshStandardMaterial({ color: '#d8b487', roughness: .8, side: T.DoubleSide });
  const steel = new T.MeshStandardMaterial({ color: '#c3cde0', metalness: .6, roughness: .35 }), blue = new T.MeshStandardMaterial({ color: '#2d63d8', roughness: .5 });
  const N = 240, IN = 100, R = .1875;                       // grid cells across 3 in, scene units per inch, half of a 3/8 in cutter
  const read = a => { const p = []; let x = 0, y = 0, z = 0; for (let i = 0; i < a.length; i += 4) { x += a[i]; y += a[i + 1]; z += a[i + 2]; p.push([x / 1000, y / 1000, z / 1000, a[i + 3]]); } return p; };
  // Each side of the block is a height map. Moving the cutter lowers every cell it passes over.
  function side(points) {
    const len = [0]; for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]]; len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * (b[3] ? 1 : .25)); }
    const M = N + 5, W = N + 1, h = new Float32Array((N + 1) ** 2), pos = new Float32Array(M * M * 3), idx = [], nor = new Float32Array(M * M * 3), clamp = q => Math.max(0, Math.min(N, q - 2));
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const a = j * M + i, k = a * 3; pos[k] = (clamp(i) / N * 3 - 1.5) * IN; pos[k + 2] = (1.5 - clamp(j) / N * 3) * IN; pos[k + 1] = -78; if (i < 2 || i > N + 2) nor[k] = i < 2 ? -1 : 1; else if (j < 2 || j > N + 2) nor[k + 2] = j < 2 ? 1 : -1; if (i < M - 1 && j < M - 1) idx.push(a, a + 1, a + M, a + 1, a + M + 1, a + M); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(idx); const mesh = new T.Mesh(g, wood); mesh.frustumCulled = false;
    let at = -1, seg = 1, tip = points[0];
    const stamp = (x, y, z) => { if (z >= 0) return; const c = N / 3, r = R * c, x0 = Math.max(0, Math.ceil(x * c - r)), x1 = Math.min(N, Math.floor(x * c + r)); for (let i = x0; i <= x1; i++) { const q = Math.sqrt(Math.max(0, r * r - (i - x * c) ** 2)), y1 = Math.min(N, Math.floor(y * c + q)); for (let j = Math.max(0, Math.ceil(y * c - q)); j <= y1; j++) { const k = j * (N + 1) + i; if (h[k] > z) h[k] = z; } } };
    function to(d) {
      if (d < at || at < 0) { h.fill(0); at = 0; seg = 1; }
      while (seg < points.length) { const a = points[seg - 1], b = points[seg], L = len[seg] - len[seg - 1], f0 = L ? Math.max(0, (at - len[seg - 1]) / L) : 0, f1 = L ? Math.min(1, (d - len[seg - 1]) / L) : 1, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * (f1 - f0) / .012)); for (let i = 0; i <= n; i++) { const f = mix(f0, f1, i / n); tip = [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)]; stamp(...tip); } if (len[seg] > d) break; seg++; }
      at = d;
      // Heights, then shading. Beside a cut, the slope is read over a wider patch so curved walls look smooth.
      const at2 = (i, j) => h[Math.max(0, Math.min(N, j)) * W + Math.max(0, Math.min(N, i))];
      for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
        if ((i < 1 || i > N + 3) || (j < 1 || j > N + 3)) continue;
        const a = clamp(i), b = clamp(j), k = (j * M + i) * 3, y = h[b * W + a]; pos[k + 1] = y * IN;
        if (i < 2 || i > N + 2 || j < 2 || j > N + 2) continue;
        let flat = true; for (let q = -1; q < 2 && flat; q++) for (let e = -1; e < 2; e++) if (Math.abs(at2(a + q, b + e) - y) > .02) { flat = false; break; }
        if (flat) { nor[k] = nor[k + 2] = 0; nor[k + 1] = 1; continue; }
        let gx = 0, gy = 0; for (let q = -5; q <= 5; q++) for (let e = -5; e <= 5; e++) { const v = at2(a + q, b + e); gx += q * v; gy += e * v; }
        const L = Math.hypot(gx, gy) || 1; nor[k] = -gx / L; nor[k + 1] = .15; nor[k + 2] = gy / L;
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    }
    to(0); return { mesh, to, total: len.at(-1), tip: () => tip };
  }
  const sides = [side(read(path.base)), side(read(path.lid))], block = new T.Group(), cut = new T.Group(); scene.add(cut); cut.add(block);
  sides[0].mesh.position.y = 100; block.add(sides[0].mesh); const under = new T.Group(); under.rotation.x = Math.PI; sides[1].mesh.position.y = 100; under.add(sides[1].mesh); block.add(under);
  const core = new T.Mesh(new T.BoxGeometry(300, 44, 300), wood); block.add(core);
  const tool = new T.Group(), part = (r, y0, y1, m) => { const q = new T.Mesh(new T.CylinderGeometry(r, r, y1 - y0, 32), m); q.position.y = (y0 + y1) / 2; tool.add(q); }; part(18.75, 0, 120, steel); part(38, 120, 170, blue); part(56, 170, 200, blue); cut.add(tool);
  // The finished halves, from the sizes on my drawing. Every number is in inches.
  const hex = (flat, r, S = T.Shape) => { const c = flat / 2 / Math.cos(Math.PI / 6), v = [...Array(6)].map((_, i) => [c * Math.sin(i * Math.PI / 3), c * Math.cos(i * Math.PI / 3)]), t = r * Math.tan(Math.PI / 6), o = new S(); v.forEach((p, i) => { const go = (q, d) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(p[0] + (q[0] - p[0]) * d / L) * IN, (p[1] + (q[1] - p[1]) * d / L) * IN]; }, a = go(v[(i + 5) % 6], t), b = go(v[(i + 1) % 6], t); i ? o.lineTo(...a) : o.moveTo(...a); o.quadraticCurveTo(p[0] * IN, p[1] * IN, ...b); }); o.closePath(); return o; };
  const slab = (flat, r, hole, hr, y0, y1) => { const q = hex(flat, r); if (hole) q.holes.push(hex(hole, hr, T.Path)); const g = new T.ExtrudeGeometry(q, { depth: (y1 - y0) * IN, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, y0 * IN, 0); return new T.Mesh(g, smooth); };
  const done = new T.Group(), foot = new T.Group(), lid = new T.Group(); scene.add(done); done.add(foot, lid); done.visible = false;
  foot.add(slab(2.4, .2, 0, 0, 0, .25), slab(2.4, .2, 2.16, .25, .25, .75)); lid.add(slab(2.4, .2, 0, 0, .52, .77), slab(2.4, .2, 1.9, .25, .17, .52), slab(2.14, .38, 1.9, .25, 0, .17));

  let run = 0, t = 0, mode = 'cut', playing = !calm, flip = 0, open = 1, clock = 0, was = -1; const LONG = 16, mins = [4.5, 5.3];
  const show = () => {
    cut.visible = mode === 'cut'; done.visible = mode === 'done'; ui.p.querySelectorAll('[data-run]').forEach(b => b.setAttribute('aria-pressed', mode === 'done' ? b.dataset.run === 'done' : +b.dataset.run === run)); bar.disabled = mode === 'done'; ui.play.textContent = playing ? 'Pause' : 'Play';
    if (mode === 'cut') { sides[run].to(t * sides[run].total); const q = sides[run].tip(); tool.position.set((q[0] - 1.5) * IN, 100 + q[2] * IN, (1.5 - q[1]) * IN); bar.value = Math.round(t * 1000); ui.say.textContent = `${run ? 'Lid' : 'Base'}: about ${(t * mins[run]).toFixed(1)} of ${mins[run]} minutes of cutting`; }
    else ui.say.textContent = 'The lip is 2.14 inches wide. The opening is 2.16.';
  };
  const start = r => { if (r === 'done') { mode = 'done'; sides.forEach(q => q.to(q.total)); clock = 0; open = 1; } else { mode = 'cut'; if (+r === 1) sides[0].to(sides[0].total); else sides[1].to(0); if (run !== +r) flip = calm ? 0 : 1; run = +r; t = 0; } playing = !calm; if (calm && mode === 'cut') t = 1; show(); };
  ui.p.querySelectorAll('[data-run]').forEach(b => b.addEventListener('click', () => { start(b.dataset.run); w.redraw(); }));
  ui.on('play', () => { playing = !playing; if (playing && mode === 'cut' && t >= 1) t = 0; show(); });
  bar.addEventListener('input', () => { playing = false; t = bar.value / 1000; show(); w.redraw(); });
  w.tick = dt => {
    if (flip > 0) { flip = Math.max(0, flip - dt / .9); }
    const turn = (run ? Math.PI : 0) + (flip ? (run ? -1 : 1) * Math.PI * ease(flip) : 0); if (block.rotation.x !== turn) { block.rotation.x = turn; tool.visible = !flip; }
    tool.visible = !flip; tool.rotation.y += dt * 20;
    if (!playing) { if (mode === 'done') lid.position.y = 60 + 95 * open; return flip > 0 || was !== (was = turn); }
    if (mode === 'cut') { if (!flip) { t = Math.min(1, t + dt / LONG); if (t >= 1) { if (run === 0) start('1'); else start('done'); return true; } show(); } }
    else { clock += dt; open = ease(Math.min(1, Math.max(0, Math.abs((clock % 6) / 3 - 1) * 1.7 - .35))); lid.position.y = 60 + 95 * open; }
    return true;
  };
  lid.position.y = 155; if (calm) { start('done'); } else show();
  Object.assign(s, { a: .55, b: .72, d: 1080, fit: 1.2, sway: .3 }); look.set(0, 72, 0);
}

export async function arm(w) {
  const { T, scene, s, look, calm } = w, ui = panel(w), m = (color, o) => new T.MeshStandardMaterial({ color, roughness: .55, ...o });
  const black = m('#363c49', { roughness: .4, metalness: .25 }), dark = m('#1a1e28', { roughness: .3 }), alu = m('#d5dae4', { metalness: .55, roughness: .35 }), green = m('#1f8f4e'), white = m('#eef1f6'), red = m('#e0304a'), yellow = m('#f0c22c');
  const add = (to, geo, mat, x = 0, y = 0, z = 0) => { const q = new T.Mesh(geo, mat); q.position.set(x, y, z); to.add(q); return q; }, box = (a, b, c) => new T.BoxGeometry(a, b, c), rod = (r, h, n = 28) => new T.CylinderGeometry(r, r, h, n);
  const holes = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#aab2c0'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#1b2030'; g.fillRect(20, 20, 24, 24); const x = new T.CanvasTexture(c); x.wrapS = x.wrapT = T.RepeatWrapping; x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return x; })();
  const tube = (pts, r, mat, to = scene) => add(to, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 40, r, 8), mat);
  add(scene, box(680, 6, 400), m('#0c1226', { roughness: .8 }), 0, -9, 40);
  const UP = 146, FORE = 187, HAND = 96, SH = 78;          // rough arm sizes in millimetres
  function robot(x, face) {
    const root = new T.Group(); root.position.x = x; scene.add(root);
    const map = holes.clone(); map.repeat.set(15, 11); const deck = add(root, box(200, 7, 150), [alu, alu, new T.MeshStandardMaterial({ map, roughness: .5, metalness: .3 }), alu, alu, alu], -face * 18, -2, 0);
    add(root, box(150, 4, 96), dark, -face * 26, 4, 0); add(root, rod(45, 34, 40), dark, 0, 23, 0);
    const pcb = new T.Group(); pcb.position.set(-face * 72, 20, 0); root.add(pcb); add(pcb, box(46, 2.5, 72), green); [-24, -8, 8, 24].forEach(z => add(pcb, box(8, 9, 12), dark, 12, 5, z)); add(pcb, box(10, 3, 10), dark, -8, 3, 0); [-18, 18].forEach(z => [-30, 30].forEach(q => add(pcb, rod(2, 16, 10), alu, z, -8, q)));
    const led = add(pcb, new T.SphereGeometry(3, 14, 10), m('#4b8dff', { emissive: '#3f7dff', emissiveIntensity: .5 }), -16, 4, -26);
    const turret = new T.Group(); turret.position.y = 40; root.add(turret); add(turret, rod(40, 6, 40), black, 0, 3, 0); add(turret, box(54, 40, 40), dark, -4, 26, 0);
    const upper = new T.Group(); upper.position.y = SH - 40; turret.add(upper);
    [-25, 25].forEach(z => { add(upper, box(UP, 24, 3), black, UP / 2, 0, z); add(upper, rod(9, 5), alu, 0, 0, z).rotation.x = Math.PI / 2; }); add(upper, box(UP * .45, 3, 50), black, UP * .6, 11, 0); tube([[18, 16, 0], [UP * .55, 24, 0], [UP - 12, 18, 0]], 3.4, alu, upper);
    const fore = new T.Group(); fore.position.x = UP; upper.add(fore); add(fore, box(56, 34, 44), black, 6, 4, 0); [-25, 25].forEach(z => add(fore, rod(9, 5), alu, 0, 0, z).rotation.x = Math.PI / 2);
    const pipe = add(fore, rod(8, FORE - 60), alu, FORE / 2 + 4, 4, 0); pipe.rotation.z = Math.PI / 2; [[yellow, 0], [red, 2.1], [dark, 4.2]].forEach(([c, o]) => tube([...Array(26)].map((_, i) => [36 + i * 4.6, 4 + Math.cos(i * .75 + o) * 11, Math.sin(i * .75 + o) * 11]), 1.7, c, fore));
    const wrist = new T.Group(); wrist.position.x = FORE; fore.add(wrist); add(wrist, box(44, 30, 40), black, 4, 0, 0); add(wrist, box(26, 26, 32), dark, 34, 0, 0); add(wrist, rod(6, 46), alu, 0, 0, 0).rotation.x = Math.PI / 2; add(wrist, box(7, 24, 62), black, 50, 0, 0);
    const fing = [-1, 1].map(k => { const g = new T.Group(); wrist.add(g); add(g, box(44, 15, 4), black, 76, 0, 0); add(g, box(24, 15, 2), m('#4a5168'), 86, 0, -k * 2.6); return [g, k]; });
    const pose = { a: 0, r: 200, y: 100, g: 0 };
    const set = p => {
      Object.assign(pose, p); turret.rotation.y = -pose.a; const wy = pose.y + HAND - SH, d = Math.min(UP + FORE - 1, Math.hypot(pose.r, wy)), k = Math.acos((UP * UP + d * d - FORE * FORE) / (2 * UP * d)), e = Math.acos((UP * UP + FORE * FORE - d * d) / (2 * UP * FORE)), u = Math.atan2(wy, pose.r) + k, f = u - (Math.PI - e);
      upper.rotation.z = u; fore.rotation.z = f - u; wrist.rotation.z = -Math.PI / 2 - f; fing.forEach(([g, q]) => g.position.z = q * (17 + pose.g * 11)); return pose;
    };
    return { set, pose, led, at: () => [x + Math.cos(pose.a) * pose.r, pose.y, Math.sin(pose.a) * pose.r] };
  }
  const X = 185, swing = 29 * Math.PI / 180, meet = Math.atan2(95, X), reach = Math.hypot(95, X), one = robot(-X, 1), two = robot(X, -1);
  const HI = 118, LOW = 17, rest = { a: Math.PI / 2 + .55, r: 150, y: 150, g: 0 }, pick = meet + swing, end = Math.PI - meet - 50 * Math.PI / 180;
  const cube = add(scene, box(30, 30, 30), m('#ff8a3d', { roughness: .5 })), home = [-X + Math.cos(pick) * reach, 15, Math.sin(pick) * reach], mid = [0, 15, 95], out = [X + Math.cos(end) * reach, 15, Math.sin(end) * reach];
  [home, mid, out].forEach(p => { const q = add(scene, new T.RingGeometry(25, 28, 40), new T.MeshBasicMaterial({ color: '#9dbcff', transparent: true, opacity: .8, side: T.DoubleSide }), p[0], -5.2, p[2]); q.rotation.x = -Math.PI / 2; });
  // breadboard that joins the two controllers
  add(scene, box(120, 8, 40), white, 0, -2, -70); [-1, 1].forEach(k => add(scene, box(118, .6, 1.6), k > 0 ? red : m('#3b6fe0'), 0, 2.4, -70 + k * 16));
  const wire = k => [[k * (X + 60), 28, 12 * -1], [k * (X - 10), 34, -86], [k * 120, 12, -100], [k * 46, 14, -76], [k * 34, 3, -70]];
  [-1, 1].forEach(k => [[white, 0], [red, 5], [dark, 10]].forEach(([c, o]) => tube(wire(k).map(([x, y, z]) => [x, y + o * .3, z - o]), 2, c)));
  const line = new T.CatmullRomCurve3([...wire(-1), ...wire(1).reverse()].map(p => new T.Vector3(p[0], p[1] + 7, p[2]))), spark = add(scene, new T.SphereGeometry(8, 20, 14), new T.MeshBasicMaterial({ color: '#7fd0ff' })); spark.visible = false;
  try { await document.fonts.load('600 16px Inter'); } catch {}
  [['Arm 1', -X], ['Arm 2', X], ['Breadboard', 0]].forEach(([t, x]) => { const q = add(scene, new T.PlaneGeometry(110, 22), new T.MeshBasicMaterial({ map: label(T, [[t, 11, 14, '#c9d8ff']], 110, 22, { px: 6 }), transparent: true }), x, -5, x ? 98 : -106); q.rotation.x = -Math.PI / 2; });

  // step number, seconds, arm 1, arm 2, who holds the block. Steps 1 to 6 are the frames in my notebook.
  const P = (a, y, g) => ({ a, r: reach, y, g }), A = pick, M = meet, B = Math.PI - meet, TL = [
    [1, 1, P(A, HI, 0), rest], [2, 1.5, P(A, LOW, 1), rest], [3, .5, P(A, LOW, .08), rest], [3, 1.2, P(A, HI, .08), rest, 1], [4, 1.5, P(M, HI, .08), rest, 1], [5, 1.2, P(M, LOW, .08), rest, 1], [6, .5, P(M, LOW, .77), rest],
    [7, 1, P(M, HI, .77), rest], [7, 1.1, P(A, HI, 0), rest, 0, 1], [8, 1.5, P(A, HI, 0), P(B, HI, 1)], [8, 1.1, P(A, HI, 0), P(B, LOW, 1)], [8, .5, P(A, HI, 0), P(B, LOW, .08)], [8, 1, P(A, HI, 0), P(B, HI, .08), 2], [8, 1.3, P(A, HI, 0), P(end, HI, .08), 2], [8, 1.1, P(A, HI, 0), P(end, LOW, .08), 2], [8, .5, P(A, HI, 0), P(end, LOW, 1)], [8, 1.4, P(A, HI, 0), rest], [8, .8, P(A, HI, 0), rest, 0, 0, 1]];
  let i = 0, t = 0, playing = !calm; const items = [...ui.p.querySelectorAll('[data-step]')];
  const show = () => {
    const [n, , p1, p2, held, sig, fade] = TL[i], q = TL[(i + TL.length - 1) % TL.length], k = ease(t), go = (a, b) => ({ a: mix(a.a, b.a, k), r: mix(a.r, b.r, k), y: mix(a.y, b.y, k), g: mix(a.g, b.g, k) });
    one.set(go(q[2], p1)); two.set(go(q[3], p2));
    const where = held === 1 ? one.at() : held === 2 ? two.at() : i < 3 ? home : i < 12 ? mid : out; cube.position.set(where[0], held ? where[1] - 2 : 15 - 3, where[2]); cube.rotation.y = held === 2 ? -two.pose.a : i < 3 ? -A : i < 7 ? -one.pose.a : i < 12 ? -M : -end; if (i >= 7 && i < 12) cube.rotation.y = -M;
    cube.scale.setScalar(fade ? Math.max(.001, 1 - k) : 1); spark.visible = !!sig; if (sig) spark.position.copy(line.getPoint(k)); two.led.material.emissiveIntensity = n === 8 ? 3 : .5; one.led.material.emissiveIntensity = n < 8 ? 3 : .5;
    items.forEach(b => b.setAttribute('aria-current', +b.dataset.step === n ? 'step' : 'false')); ui.play.textContent = playing ? 'Pause' : 'Play';
  };
  const jump = n => { i = TL.findLastIndex(q => q[0] === n); if (n === 8) i = 13; t = 1; };
  ui.on('play', () => { playing = !playing; show(); }); items.forEach(b => b.addEventListener('click', () => { playing = false; jump(+b.dataset.step); show(); w.redraw(); }));
  w.tick = dt => { if (!playing) return false; t += dt / TL[i][1]; if (t >= 1) { i = (i + 1) % TL.length; t = 0; } show(); return true; };
  if (calm) jump(4); show();
  Object.assign(s, { a: .12, b: .5, d: 800, fit: 1.75, sway: .26, min: .05, max: 1.45 }); look.set(0, 72, 40);
}
