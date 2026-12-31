// 3D viewer shared by every model on the site. Put data-3d="name" on a box that holds a flat picture:
// the picture stays if the browser can't draw 3D. Drag to turn, buttons or arrow keys work too.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCENES = { board: './scene-board.js', unit: './scene-acen.js', wiring: './scene-acen.js', reader: './scene-acen.js', tunnel: './scene-tunnel.js', carve: './scene-make.js', arm: './scene-make.js', orca: './scene-class.js', pen: './scene-class.js', elephant: './scene-class.js', calculator: './scene-class.js', robot: './scene-robot.js', pencap: './scene-prints.js', hexbox: './scene-prints.js', swim: './scene-prints.js', armbot: './scene-armbot.js', printer: './scene-printer.js' };

// Returns a function that shuts the model down again, for places that swap models.
export async function mount(box) {
  const T = await import('./three/three.module.min.js');
  const canvas = document.createElement('canvas');
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 1, 6000), look = new T.Vector3();
  scene.add(new T.HemisphereLight(0xffffff, 0x5a6a99, 2.1));
  const sun = new T.DirectionalLight(0xffffff, 2.3); sun.position.set(-.5, 1, .8); scene.add(sun);
  const s = { a: .5, b: .6, d: 400, fit: 1, min: .08, max: 1.5, spin: !calm };
  const world = { T, scene, cam, box, calm, gl, sun, s, look, dirty: true, tick: null, pick: null, redraw() { world.dirty = true; } };
  // colors that must change with the page's light or dark mode: called once now, and again on every switch
  const isLight = () => document.documentElement.dataset.mode === 'light', skins = [];
  world.skin = f => { skins.push(f); f(isLight()); };
  new MutationObserver(() => { skins.forEach(f => f(isLight())); world.dirty = true; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
  const make = (await import(SCENES[box.dataset['3d']]))[box.dataset['3d']];
  await make(world);
  const home = world.home = { a: s.a, b: s.b, d: s.d };

  canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', box.dataset.label);
  const bar = document.createElement('div'); bar.className = 'v3bar';
  bar.innerHTML = '<span>Drag to turn</span><button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button><button type="button">Reset</button>';
  box.append(canvas, bar); box.classList.add('live');
  const zoom = k => { s.d = Math.max(home.d * .45, Math.min(home.d * 1.7, s.d * k)); world.dirty = true; };
  const turn = (x, y) => { if (world.drag) { world.drag(x); return; } s.spin = false; s.a += x; s.b = Math.max(s.min, Math.min(s.max, s.b + y)); world.dirty = true; };
  const [zin, zout, reset] = bar.querySelectorAll('button');
  zin.onclick = () => zoom(.82); zout.onclick = () => zoom(1.22); reset.onclick = () => { Object.assign(s, home, { spin: !calm }); world.dirty = true; };
  canvas.addEventListener('keydown', e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (k) turn(...k); else if (e.key === '+' || e.key === '=') zoom(.85); else if (e.key === '-') zoom(1.18); else return; e.preventDefault(); });
  canvas.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoom(Math.exp(e.deltaY * .004)); } }, { passive: false });
  const held = new Map(); let gap = 0;
  canvas.addEventListener('pointerdown', e => { held.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); s.spin = false; gap = 0; });
  const drop = e => held.delete(e.pointerId); canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  const ray = new T.Raycaster(), at = new T.Vector2();
  const name = e => { if (world.pick) { const r = canvas.getBoundingClientRect(); at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(at, cam); const hit = ray.intersectObjects(scene.children, true).find(h => { let o = h.object; while (o && !o.userData.id) o = o.parent; h.id = o?.userData.id; return h.id; }); world.pick(hit?.id); } };
  canvas.addEventListener('pointerdown', name);
  canvas.addEventListener('pointermove', e => {
    const p = held.get(e.pointerId);
    if (p) {
      held.set(e.pointerId, [e.clientX, e.clientY]);
      if (held.size === 2) { const [q, r] = [...held.values()], g = Math.hypot(q[0] - r[0], q[1] - r[1]); if (gap) zoom(gap / g); gap = g; }
      else turn((p[0] - e.clientX) * .008, (e.clientY - p[1]) * .006);
    }
    name(e);
  });

  let raf = 0, last = 0;
  const size = () => { const w = box.clientWidth, h = canvas.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); world.dirty = true; };
  const frame = t => {
    if (world.off) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    if (s.spin) { s.a = home.a + Math.sin(t / 4200) * (s.sway || .38); world.dirty = true; }
    if (world.tick?.(dt, t)) world.dirty = true;
    if (!world.dirty) return;
    world.dirty = false;
    const d = s.d * Math.max(1, s.fit / cam.aspect) * (world.far || 1);
    cam.position.set(look.x + Math.sin(s.a) * Math.cos(s.b) * d, look.y + Math.sin(s.b) * d, look.z + Math.cos(s.a) * Math.cos(s.b) * d); cam.lookAt(look);
    gl.render(scene, cam); world.after?.();
  };
  new ResizeObserver(size).observe(canvas); size();
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !world.off) { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } } else { cancelAnimationFrame(raf); raf = 0; } }).observe(box);
  document.querySelector('.mode')?.addEventListener('click', world.redraw);
  return () => { cancelAnimationFrame(raf); raf = 0; world.off = true; gl.dispose(); gl.forceContextLoss(); };
}

const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); mount(e.target).catch(err => { console.warn('3D is not available, showing the flat picture.', err.message); e.target.querySelector(':scope > canvas[tabindex]')?.remove(); e.target.classList.remove('live'); e.target.dispatchEvent(new CustomEvent('failed')); }); } }), { rootMargin: '300px' });
document.querySelectorAll('[data-3d]').forEach(b => near.observe(b));

// Text drawn onto a small picture, for labels inside a model.
export function label(T, lines, w, h, o = {}) {
  const c = document.createElement('canvas'), k = o.px || 6; c.width = w * k; c.height = h * k;
  const g = c.getContext('2d'); if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(([t, y, size, color, weight = 600]) => { g.font = `${weight} ${size * k}px Inter, sans-serif`; g.fillStyle = color; g.fillText(t, c.width / 2, y * k); });
  const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return x;
}
