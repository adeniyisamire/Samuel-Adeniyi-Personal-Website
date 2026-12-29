// ACEN: how a battery holds a building's peak down, on a made-up school day.
{
  const svg = document.getElementById('day'), cap = document.getElementById('cap'), out = document.getElementById('capOut'), res = document.getElementById('dayRes');
  const load = Array.from({ length: 97 }, (_, i) => { const h = i / 4, up = 1 / (1 + Math.exp(-(h - 6.6) * 2.1)), down = 1 / (1 + Math.exp((h - 17.2) * 1.3)); return 150 + 300 * up * down + 95 * Math.exp(-(((h - 8.3) / 1.15) ** 2)) + 55 * Math.exp(-(((h - 13.2) / 1.5) ** 2)) + 9 * Math.sin(i * 1.7) + 6 * Math.sin(i * 0.73); });
  const top = Math.max(...load);
  // lowest level the battery can hold: limited by its energy and by its power (half its size, as in the 200 kWh / 100 kW design)
  const level = kwh => { let lo = 0, hi = top; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2, e = load.reduce((a, v) => a + Math.max(0, v - m) / 4, 0); (e <= kwh && top - m <= kwh / 2) ? hi = m : lo = m; } return hi; };
  function draw() {
    const W = svg.clientWidth, H = 300, L = 46, B = 28, T = 26, R = 4, kwh = +cap.value, lv = level(kwh);
    const X = i => L + (W - L - R) * i / 96, Y = v => H - B - (H - B - T) * v / 600;
    const line = f => load.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(f(v)).toFixed(1)).join('');
    const cut = line(v => v) + load.map((v, i) => 'L' + X(96 - i).toFixed(1) + ' ' + Y(Math.min(load[96 - i], lv)).toFixed(1)).join('') + 'Z';
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = [0, 200, 400, 600].map(v => `<line x1="${L}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('') +
      [0, 6, 12, 18].map(h => `<text x="${X(h * 4)}" y="${H - 6}">${['Midnight', '6 am', 'Noon', '6 pm'][h / 6]}</text>`).join('') + `<text x="0" y="12">kW</text>` +
      `<path d="${cut}" fill="#e8b84a"/><path d="${line(v => Math.min(v, lv))}" fill="none" stroke="var(--wire)" stroke-width="2.5" stroke-linejoin="round"/>` +
      (kwh ? `<text x="${X(37)}" y="${Y(top) - 8}" style="fill:var(--ink);font-weight:600">From the battery</text>` : '');
    out.textContent = kwh + ' kWh';
    const d = Math.round(top) - Math.round(lv);
    res.textContent = kwh ? `Peak drops from ${Math.round(top)} to ${Math.round(lv)} kW. At $17.47 for each kW of a winter month's highest demand, that is $${Math.round(d * 17.47).toLocaleString('en-US')} off that month's bill if every day holds.` : `No battery. The bill is set by the ${Math.round(top)} kW peak.`;
  }
  cap.addEventListener('input', draw);
  const seen = new ResizeObserver(draw); seen.observe(svg);
}
