// The circuit background on the home page: traces routed at random, with pulses running along them.
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, light = () => document.documentElement.dataset.mode === 'light';
  const cv = document.getElementById('circuit'), ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, traces = [], pulses = [], nodes = [], raf = 0;
  const G = 44; // grid pitch in px
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function build() {
    const r = cv.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    traces = []; pulses = []; nodes = [];
    const cols = Math.ceil(W / G), rows = Math.ceil(H / G);
    const count = Math.round((cols * rows) / 34);
    for (let k = 0; k < count; k++) {
      let x = Math.floor(rnd(0, cols)) * G, y = Math.floor(rnd(0, rows)) * G;
      const pts = [[x, y]];
      let dir = Math.random() < 0.5 ? 'h' : 'v';
      const segs = Math.floor(rnd(3, 8));
      for (let s = 0; s < segs; s++) {
        const len = Math.floor(rnd(1, 5)) * G * (Math.random() < 0.5 ? 1 : -1);
        if (dir === 'h') x = Math.max(0, Math.min(W, x + len)); else y = Math.max(0, Math.min(H, y + len));
        pts.push([x, y]);
        dir = dir === 'h' ? 'v' : 'h';
      }
      traces.push(pts);
      pts.forEach((p, idx) => { if (idx === 0 || idx === pts.length - 1 || Math.random() < 0.3) nodes.push(p); });
      // Each trace gets 1–2 pulses at different speeds
      const n = Math.random() < 0.6 ? 1 : 2;
      for (let p = 0; p < n; p++) pulses.push({ t: rnd(0, 1), v: rnd(0.035, 0.09) * (Math.random() < 0.5 ? 1 : 0.6), tr: k, len: rnd(0.08, 0.2), hot: Math.random() < 0.25 });
    }
    // Pre-compute cumulative lengths
    traces.forEach(pts => {
      pts.cum = [0];
      for (let i = 1; i < pts.length; i++) pts.cum.push(pts.cum[i - 1] + Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]));
    });
  }
  function pointAt(pts, f) {
    const total = pts.cum[pts.cum.length - 1];
    const d = Math.max(0, Math.min(1, f)) * total;
    for (let i = 1; i < pts.length; i++) {
      if (d <= pts.cum[i]) {
        const seg = pts.cum[i] - pts.cum[i - 1];
        const u = seg ? (d - pts.cum[i - 1]) / seg : 0;
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
      }
    }
    return pts[pts.length - 1];
  }
  function drawPath(pts, from, to) {
    // draw a slice of a trace between fractions from..to (0..1, no wrap)
    const total = pts.cum[pts.cum.length - 1];
    const a = Math.max(0, from) * total, b = Math.min(1, to) * total;
    if (b <= a) return;
    ctx.beginPath();
    const p0 = pointAt(pts, a / total);
    ctx.moveTo(p0[0], p0[1]);
    for (let i = 1; i < pts.length; i++) {
      if (pts.cum[i] > a && pts.cum[i] < b) ctx.lineTo(pts[i][0], pts[i][1]);
    }
    const p1 = pointAt(pts, b / total);
    ctx.lineTo(p1[0], p1[1]);
    ctx.stroke();
  }
  let last = 0;
  function frame(t) {
    const dt = Math.min(64, t - (last || t)) / 16.7; last = t;
    ctx.clearRect(0, 0, W, H);
    // static traces
    ctx.lineWidth = 1; ctx.strokeStyle = light() ? 'rgba(31,79,208,.24)' : 'rgba(120,160,230,.13)';
    ctx.lineJoin = 'round';
    traces.forEach(pts => drawPath(pts, 0, 1));
    // nodes
    nodes.forEach(([x, y], i) => {
      const a = 0.25 + 0.15 * Math.sin(t * 0.002 + i);
      ctx.fillStyle = `rgba(90,162,255,${a})`;
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    });
    // pulses: bright blue, a few white-hot
    pulses.forEach(p => {
      p.t += p.v * 0.0035 * dt;
      const head = p.t % 1;
      const tail = head - p.len;
      const pts = traces[p.tr];
      ctx.lineWidth = p.hot ? 2 : 1.6;
      ctx.strokeStyle = light() ? (p.hot ? '#1236a8' : '#2d63e0') : p.hot ? 'rgba(255,255,255,.7)' : '#5b8def';
      ctx.shadowColor = '#5b8def'; ctx.shadowBlur = 6;
      if (tail >= 0) drawPath(pts, tail, head);
      else { drawPath(pts, 0, head); drawPath(pts, tail + 1, 1); }
      ctx.shadowBlur = 0;
    });
  }
  const loop = t => { frame(t); raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  let wide = 0;
  new ResizeObserver(() => { if (cv.clientWidth !== wide) { wide = cv.clientWidth; build(); if (reduce) frame(0); } }).observe(cv);
  if (reduce) document.querySelector('.mode').addEventListener('click', () => setTimeout(() => frame(0)));
  else new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop(); else if (!raf) raf = requestAnimationFrame(loop); }).observe(cv);
}
