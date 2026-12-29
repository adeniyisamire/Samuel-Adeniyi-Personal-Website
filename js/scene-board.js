// The AERIS circuit board in 3D. Every position comes from BOARD, which was read from the KiCad file. Heights are typical part sizes.
import { label } from './view3d.js';

function face(T, back) {
  const k = 20, c = document.createElement('canvas'); c.width = 100 * k; c.height = 95 * k;
  const g = c.getContext('2d'); g.scale(k, k); g.fillStyle = '#1c3fd7'; g.fillRect(0, 0, 100, 95); g.lineCap = 'round';
  g.strokeStyle = back ? '#5b78f3' : '#4766ea';
  (back ? BOARD.B : BOARD.F).forEach(t => { g.lineWidth = t[4]; g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[2], t[3]); g.stroke(); });
  const dot = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  BOARD.V.forEach(v => dot(v[0], v[1], .32, '#8fa3f7'));
  BOARD.P.forEach(p => { const a = -p.a * Math.PI / 180; p.p.forEach(q => { const x = p.x + q[0] * Math.cos(a) - q[1] * Math.sin(a), y = p.y + q[0] * Math.sin(a) + q[1] * Math.cos(a); if (p.r[0] === 'H') { dot(x, y, 2.3, '#e8b84a'); dot(x, y, 1.6, '#03050a'); } else { dot(x, y, q[2] / 2, '#e8b84a'); dot(x, y, .42, '#0a1a63'); } }); });
  if (!back) { g.fillStyle = '#fff'; g.font = '500 1.6px Inter, sans-serif'; const mid = new Set(['ZERO', 'CRUISE', 'CAND', 'RIDE', 'EXIT', 'FW', 'HW']); BOARD.T.forEach(([t, x, y]) => { g.textAlign = mid.has(t) ? 'center' : /rev C/.test(t) ? 'right' : 'left'; g.fillText(t, x, y + .5); }); }
  const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; if (back) { x.wrapS = T.RepeatWrapping; x.repeat.x = -1; } return x;
}

export async function board(w) {
  const { T, scene, box, s, look, calm } = w, m = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .55, ...o });
  try { await document.fonts.load('600 16px Inter'); } catch {}
  const all = new T.Group(); all.position.set(-50, 0, -47.5); scene.add(all);
  const edge = m('#17319f'), slab = new T.Mesh(new T.BoxGeometry(100, 1.6, 95), [edge, edge, new T.MeshStandardMaterial({ map: face(T), roughness: .5 }), new T.MeshStandardMaterial({ map: face(T, true), roughness: .5 }), edge, edge]);
  slab.position.set(50, -.8, 47.5); all.add(slab);
  const black = m('#17191f'), steel = m('#d5dae4', { metalness: .55, roughness: .35 }), gold = m('#e8b84a', { metalness: .5, roughness: .4 });
  const add = (g, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new T.Mesh(geo, mat); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); g.add(q); return q; };
  const B = (x, y, z) => new T.BoxGeometry(x, y, z), C = (r, h, n = 24) => new T.CylinderGeometry(r, r, h, n), q90 = Math.PI / 2;
  const parts = [];
  BOARD.P.forEach(p => {
    const k = p.r[0]; if (k === 'H') return;
    const g = new T.Group(); g.position.set(p.x, 0, p.y); g.rotation.y = p.a * Math.PI / 180;
    if (k === 'R') {
      add(g, C(.3, 7.62, 10), steel, 3.81, 1.25, 0, 0, 0, q90); [0, 7.62].forEach(x => add(g, C(.3, 1.4, 10), steel, x, .6, 0));
      add(g, C(1.15, 5.8), m('#dcc592'), 3.81, 1.25, 0, 0, 0, q90); BANDS[p.v].forEach((c, i) => add(g, C(1.2, .55), m(c), [1.95, 2.95, 3.95, 5.6][i], 1.25, 0, 0, 0, q90));
    } else if (p.r === 'C8') { add(g, C(2.5, 10), m('#20232d'), 1.25, 5.4, 0); add(g, C(2.2, .2), steel, 1.25, 10.5, 0); }
    else if (k === 'C') { const d = add(g, new T.SphereGeometry(2, 20, 14), m('#d9822b'), 2.5, 2.7, 0); d.scale.set(1.1, 1, .6); [0, 5].forEach(x => add(g, C(.25, 2.4, 8), steel, x, 1, 0, 0, 0, x ? .3 : -.3)); }
    else if (k === 'D') { const lm = m(LED[p.r], { transparent: true, opacity: .9, emissive: LED[p.r], emissiveIntensity: .45, roughness: .25 }); add(g, C(1.5, 3), lm, 1.27, 3, 0); add(g, new T.SphereGeometry(1.5, 20, 10, 0, 7, 0, q90), lm, 1.27, 4.5, 0); add(g, C(1.85, .7), lm, 1.27, 1.6, 0); }
    else if (p.r === 'U1') {
      add(g, B(28, 1.4, 54.4), black, 12.7, 9.6, 22.9); p.p.forEach(q => add(g, B(.65, 3.4, .65), gold, q[0], 10.6, q[1]));
      [0, 25.4].forEach(x => add(g, B(2.5, 8.6, 48.2), m('#22252e'), x, 4.4, 22.86));
      add(g, B(18, .9, 25.5), m('#23262f'), 12.7, 10.7, 8.4); add(g, B(15.8, 2.4, 17.6), [steel, steel, new T.MeshStandardMaterial({ map: label(T, [['ESP32', 8, 3, '#3a3f4c'], ['WROOM-32E', 12, 1.7, '#3a3f4c', 500]], 15.8, 17.6, { px: 24, bg: '#cdd2dc' }), roughness: .5 }), steel, steel, steel], 12.7, 12.3, 11.2);
      [[5.2, -3, 1, 4], [8, -1.3, 3.6, .6], [9.4, -3, .6, 4], [10.8, -3, 3, .6], [12.2, -3, .6, 4], [15, -1.3, 3.6, .6], [16.4, -3, .6, 4], [18, -3, 3, .6]].forEach(([x, z, a, b]) => add(g, B(a, .15, b), gold, x, 11.2, z + .6));
      add(g, B(8, 3, 6), steel, 12.7, 11.8, 47.6); add(g, B(6, 1, 6), m('#0b0c10'), 12.7, 10.8, 29); add(g, B(6, 1, 4), m('#0b0c10'), 12.7, 10.8, 37.4); [5.1, 20.3].forEach(x => { add(g, B(3.4, 1.8, 3.4), steel, x, 11.2, 45.3); add(g, C(.9, .7), black, x, 12.4, 45.3); });
    } else if (k === 'U') {
      const h = p.p[p.p.length / 2 - 1][1]; p.p.forEach(q => { add(g, B(.35, 3.4, 1.1), steel, q[0] + (q[0] ? -.1 : .1), 2, q[1]); });
      const txt = new T.MeshStandardMaterial({ map: label(T, [[p.v, 3.1, 2.3, '#c3cadb']], h + 3, 6.2, { px: 24, bg: '#17191f' }), roughness: .6 }); const chip = add(g, B(h + 3, 3.3, 6.2), [black, black, txt, black, black, black], 3.81, 3.1, h / 2, 0, q90, 0); chip.userData.k = 1;
    } else if (k === 'J') { add(g, B(2.54, 8.5, 10.16), black, 0, 4.3, 3.81); p.p.forEach(q => add(g, B(1, .1, 1), m('#3b4050'), 0, 8.6, q[1])); }
    else if (p.r === 'SW1') { add(g, B(6, 3.6, 6), m('#2a2e3a'), 3.25, 1.9, 2.25); add(g, B(6, .2, 6), steel, 3.25, 3.75, 2.25); add(g, C(1.75, 1.6), black, 3.25, 4.6, 2.25); }
    g.userData.id = p.r; const step = STEPS.findIndex(x => x.of(p)); all.add(g); parts.push({ g, step, y: 0, to: 0, wait: 0, ref: p });
  });
  Object.assign(s, { a: -.35, b: .92, d: 232, fit: 1.12, min: -1.4 }); look.set(0, 0, 1);

  // assembling: parts drop into place, step by step
  const HIGH = 70, last = STEPS.length - 1;
  const go = (step, quick) => { parts.forEach((p, i) => { const on = p.step <= step; if (on && p.to) p.wait = quick ? 0 : (i % 9) * .045; p.to = on ? 0 : HIGH; if (quick) p.y = p.to; }); w.redraw(); };
  go(0, true);
  w.tick = dt => { let busy = false; parts.forEach(p => { if (p.wait > 0) { p.wait -= dt; busy = true; return; } if (Math.abs(p.y - p.to) > .02) { p.y += (p.to - p.y) * Math.min(1, dt * 7); busy = true; } else p.y = p.to; p.g.position.y = p.y; p.g.visible = p.y < HIGH - 6; }); return busy; };
  if (box.dataset.steps === undefined) { if (calm) go(last, true); else for (let i = 1; i <= last; i++) setTimeout(() => go(i), 500 + i * 420); return; }
  go(+box.dataset.steps, true);
  box.addEventListener('step', e => go(e.detail));
  const info = document.getElementById('part-info'), rest = info.textContent;
  w.pick = id => { const p = id && BOARD.P.find(q => q.r === id); info.textContent = p ? partText(p) : rest; };
}
