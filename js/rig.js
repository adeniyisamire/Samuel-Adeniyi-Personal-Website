// AERIS bench rig, simulated. The airflow is invented; Rule below is the rig's real detection rule
// (same settings and state machine as firmware/aeris_rig/aeris_rule.h).
class Rule {
  constructor() { this.cfg = { window: 10, s1v: 4.5, s1x: 4.2, fshear: 10, hsigma: 0.35, nin: 3, nout: 2 }; this.buf = []; this.hraw = []; this.s1 = false; this.state = 'CRUISE'; this.cin = 0; this.cout = 0; }
  push(v, shearOk, shear) {
    const c = this.cfg, fl = { valid: false, s1: false, f: false, h: false, flag: false, mean: 0, sd: 0, shear: 0 };
    this.buf.push([v, shearOk, shear]);
    if (this.buf.length > c.window) this.buf.shift();
    if (this.buf.length < c.window) return fl;
    const n = this.buf.length, mean = this.buf.reduce((a, b) => a + b[0], 0) / n;
    const sd = Math.sqrt(this.buf.reduce((a, b) => a + (b[0] - mean) ** 2, 0) / (n - 1));
    const sh = this.buf.filter(b => b[1]).map(b => b[2]);
    if (!this.s1 && mean >= c.s1v) this.s1 = true; else if (this.s1 && mean < c.s1x) this.s1 = false;
    fl.valid = true; fl.mean = mean; fl.sd = sd; fl.shear = sh.length ? sh.reduce((a, b) => a + b, 0) / sh.length : 0;
    fl.s1 = this.s1; fl.f = !sh.length || Math.abs(fl.shear) <= c.fshear;
    this.hraw = [...this.hraw, sd >= c.hsigma].slice(-3);
    fl.h = this.hraw.filter(Boolean).length >= 2; fl.flag = fl.s1 && fl.f && !fl.h;
    return fl;
  }
  step(flag, s1) {
    if (this.state === 'EXIT') { this.state = 'CRUISE'; this.cin = this.cout = 0; }
    else if (this.state === 'RIDE') { if (s1) this.cout = 0; else if (++this.cout >= this.cfg.nout) { this.state = 'EXIT'; this.cout = 0; } }
    else if (flag) { if (++this.cin >= this.cfg.nin) { this.state = 'RIDE'; this.cin = this.cout = 0; } else this.state = 'CANDIDATE'; }
    else { this.state = 'CRUISE'; this.cin = 0; }
    return this.state;
  }
}

// Made-up tunnel: slow air below, a turbulent band in the middle, fast smooth air above.
const TUNNEL_CM = 50, GAP = 10 / TUNNEL_CM, LOW = 0.06, HIGH = 0.74;
const speed = y => 2.4 + 3.1 / (1 + Math.exp(-(y - 0.46) / 0.045));
const rough = y => 0.07 + 0.8 * Math.exp(-(((y - 0.46) / 0.11) ** 2));

function mountRig(root) {
  const cv = root.querySelector('canvas'), ctx = cv.getContext('2d'), mini = root.dataset.rig === 'mini';
  const $ = n => root.querySelector(`[data-r="${n}"]`), slider = $('height'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rule = new Rule(), noise = [0, 0], hist = [];
  let W = 0, H = 0, y1 = mini ? 0.68 : LOW + 0.06, auto = !calm, t0 = 0, last = 0, acc = 0, raf = 0, paused = calm, fl = { mean: 0, sd: 0, shear: 0 };
  const drops = Array.from({ length: mini ? 90 : 190 }, () => ({ x: Math.random(), y: Math.random(), p: Math.random() * 6.28, d: 0 }));
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());

  function size() { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(0); }
  function tick() {
    const v = [y1, y1 + GAP].map((y, i) => { noise[i] = 0.45 * noise[i] + 0.89 * gauss(); return Math.max(0, speed(y) + rough(y) * noise[i]); });
    fl = rule.push(v[0], true, (v[1] - v[0]) / 0.10);
    rule.step(fl.flag, fl.s1);
    hist.push([v[0], rule.state]); if (hist.length > 100) hist.shift();
    if (!mini) panel();
  }
  const Y = y => H - 18 - y * (H - 36);
  function draw(dt) {
    if (!W) return;   // the 3D view has taken over
    ctx.fillStyle = '#1c3fd7'; ctx.fillRect(0, 0, W, H);
    const x0 = W * 0.13, x1 = W;
    // air
    ctx.lineCap = 'round';
    for (const p of drops) {
      const u = speed(p.y), r = rough(p.y);
      p.x += u * dt * 0.05; p.p += dt * (4 + p.d); p.d = p.d || 2 + Math.random() * 5;
      if (p.x > 1.05) { p.x = -0.05; p.y = Math.random(); }
      const wob = q => Math.sin(p.p + q * 9) * r * 11, len = u * W * 0.0085, x = x0 + p.x * (x1 - x0);
      ctx.strokeStyle = `rgba(255,255,255,${0.22 + u * 0.09})`; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let s = 0; s <= 4; s++) { const q = s / 4, xx = Math.max(x0, x - len * q); ctx[s ? 'lineTo' : 'moveTo'](xx, Y(p.y) + (r > 0.15 ? wob(q) : 0)); }
      ctx.stroke();
    }
    // fan and screens
    ctx.fillStyle = '#0d1530'; ctx.fillRect(0, 0, x0 - 6, H);
    const cx = (x0 - 6) / 2, cy = H / 2, R = Math.min(H / 2 - 16, 400), a = (last / 1000) * 5;
    ctx.fillStyle = '#5f7cf5';
    for (let i = 0; i < 3; i++) { const h = Math.sin(a + i * 2.094) * R; ctx.beginPath(); ctx.ellipse(cx, cy + h / 2, Math.max(4, cx * 0.42 * Math.abs(Math.cos(a + i * 2.094)) + 3), Math.abs(h / 2), 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1;
    for (let k = 0; k < 3; k++) { ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(x0 + k * 5, Y(0.46)); ctx.lineTo(x0 + k * 5, H - 8); ctx.stroke(); }
    ctx.setLineDash([]);
    // probes on their rod
    const px = W * 0.72, rod = px + 58;
    ctx.strokeStyle = '#0d1530'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(rod, 8); ctx.lineTo(rod, H - 8); ctx.stroke();
    ctx.strokeStyle = '#ffd057'; ctx.lineWidth = 5;
    [y1, y1 + GAP].forEach(y => { ctx.beginPath(); ctx.moveTo(px, Y(y)); ctx.lineTo(rod, Y(y)); ctx.stroke(); });
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(rod, Y(y1) + 7); ctx.lineTo(rod, Y(y1 + GAP) - 7); ctx.stroke();
    if (!mini) {
      ctx.font = '500 14px Inter, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
      const lab = (t, y) => { const w = ctx.measureText(t).width; ctx.fillStyle = '#1c3fd7'; ctx.fillRect(x0 + 22, Y(y) - 11, w + 12, 21); ctx.fillStyle = '#fff'; ctx.fillText(t, x0 + 28, Y(y) + 5); };
      lab('Fast and smooth', 0.86); lab('Turbulent', 0.46); lab('Slow', 0.12);
    }
  }
  const NAMES = { CRUISE: ['Cruise', 'Nothing worth riding here.'], CANDIDATE: ['Candidate', 'All three tests pass. Waiting to be sure.'], RIDE: ['Ride', 'Strong, even and smooth. Stay in it.'], EXIT: ['Exit', 'The wind dropped. Leaving.'] };
  let shown = '';
  function panel() {
    const s = rule.state;
    if (s !== shown) { shown = s; $('state').textContent = NAMES[s][0]; $('why').textContent = NAMES[s][1]; root.querySelectorAll('[data-light]').forEach(l => l.classList.toggle('on', l.dataset.light === s)); }
    const row = (n, ok, v) => { $(n).textContent = v; $(n).closest('tr').dataset.ok = ok ? 1 : 0; };
    row('strong', fl.s1, fl.mean.toFixed(1) + ' m/s'); row('even', fl.f, Math.abs(fl.shear).toFixed(0) + ' per s'); row('smooth', fl.valid && !fl.h, fl.sd.toFixed(2) + ' m/s');
    const S = $('trace'), w = S.clientWidth, h = 96, y = v => h - 6 - (v / 7.5) * (h - 12);
    if (!w) return;
    S.setAttribute('viewBox', `0 0 ${w} ${h}`);
    S.innerHTML = `<line x1="0" x2="${w}" y1="${y(4.5)}" y2="${y(4.5)}" stroke="var(--ink)" stroke-dasharray="3 4" opacity=".5"/><text x="0" y="${y(4.5) - 6}" font-size="13" fill="var(--mute)">4.5 m/s, strong enough</text>` +
      `<path fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round" d="${hist.map((p, i) => (i ? 'L' : 'M') + ((i + 100 - hist.length) / 99 * w).toFixed(1) + ' ' + y(p[0]).toFixed(1)).join('')}"/>`;
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (auto) { t0 += dt; const c = (t0 % 22) / 22, e = c < 0.12 ? 0 : c < 0.42 ? (c - 0.12) / 0.3 : c < 0.72 ? 1 : c < 0.94 ? 1 - (c - 0.72) / 0.22 : 0; if (!mini) set(LOW + (HIGH - LOW) * e); else y1 = 0.62 + 0.1 * Math.sin(t0 * 0.5); }
    for (acc += dt; acc >= 0.1; acc -= 0.1) tick();
    draw(dt);
  }
  function set(y) { y1 = Math.max(LOW, Math.min(HIGH, y)); if (slider) { slider.value = Math.round(y1 * TUNNEL_CM); $('cm').textContent = slider.value + ' cm'; } }
  function take(y) { auto = false; set(y); if (paused) { for (let i = 0; i < 14; i++) tick(); draw(0); } }
  const start = () => { if (!raf && !paused) { last = 0; raf = requestAnimationFrame(frame); } }, stop = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop()).observe(root);
  new ResizeObserver(size).observe(cv);
  root.rig = { y: () => y1, state: () => rule.state, running: () => raf > 0 };
  if (mini) return;
  slider.addEventListener('input', () => take(slider.value / TUNNEL_CM));
  const from = e => take((H - 18 - (e.clientY - cv.getBoundingClientRect().top)) / (H - 36) - GAP / 2);
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); from(e); });
  cv.addEventListener('pointermove', e => { if (cv.hasPointerCapture(e.pointerId)) from(e); });
  const btn = $('pause'), label = () => btn.textContent = paused ? 'Play' : 'Pause';
  btn.addEventListener('click', () => { paused = !paused; label(); paused ? stop() : start(); });
  label(); set(y1); for (let i = 0; i < 14; i++) tick();
}
if (typeof document !== 'undefined') document.querySelectorAll('[data-rig]').forEach(mountRig);
if (typeof module !== 'undefined') module.exports = { Rule };
