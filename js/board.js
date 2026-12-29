// Draws the AERIS board into an <svg> and, if asked, assembles it part by part.
const PART_INFO = {
  '74HC11': 'AND gates. Combines the three tests into one flag', '74HC08': 'AND gates', '74HC32': 'OR gates',
  '74HC04': 'Inverters', '74HC74': 'Flip-flops. Remember the current state', '74HC161': 'Counter. Counts readings in a row',
  'BME280': 'Plug for the temperature, pressure and humidity sensor', 'SDP810_1': 'Plug for airspeed probe 1',
  'SDP810_2': 'Plug for airspeed probe 2', 'VL53L0X': 'Plug for the height sensor', 'ZERO': 'Button that zeroes the sensors',
  'ESP32-DevKitC-32E': 'The main computer. Reads the sensors ten times a second'
};
const BANDS = { '220': ['#c62a2a', '#c62a2a', '#7a4a21', '#c9a227'], '1k': ['#7a4a21', '#16171c', '#c62a2a', '#c9a227'], '4.7k': ['#e8c51c', '#7b3fb5', '#c62a2a', '#c9a227'], '10k': ['#7a4a21', '#16171c', '#e07b1a', '#c9a227'] };
const LED = { D1: '#dfe7ff', D5: '#dfe7ff', D2: '#ffc23d', D6: '#ffc23d', D3: '#3ddc84', D7: '#3ddc84', D4: '#ff5a4f', D8: '#ff5a4f', D9: '#3ddc84' };
const STEPS = [
  { id: 'board', name: 'Bare board', of: () => false },
  { id: 'r', name: 'Resistors', of: p => p.r[0] === 'R' },
  { id: 'c', name: 'Capacitors', of: p => p.r[0] === 'C' },
  { id: 'u', name: 'Logic chips', of: p => p.r[0] === 'U' && p.r !== 'U1' },
  { id: 'd', name: 'Lights', of: p => p.r[0] === 'D' },
  { id: 'j', name: 'Sensor plugs and button', of: p => p.r[0] === 'J' || p.r === 'SW1' },
  { id: 'e', name: 'ESP32 computer', of: p => p.r === 'U1' }
];

function partShape(p) {
  const k = p.r[0];
  if (k === 'R') return `<path d="M0 0H7.62" stroke="#c9ced8" stroke-width=".6"/><rect x=".9" y="-1.25" width="5.84" height="2.5" rx=".9" fill="#dcc592"/>` +
    BANDS[p.v].map((c, i) => `<rect x="${[1.7, 2.7, 3.7, 5.3][i]}" y="-1.25" width=".55" height="2.5" fill="${c}"/>`).join('');
  if (p.r === 'C8') return `<circle cx="1" r="2.5" fill="#1a1c24"/><path d="M2.6 -1.9A2.5 2.5 0 0 1 2.6 1.9Z" fill="#c9ced8"/>`;
  if (k === 'C') return `<rect y="-1.25" width="5" height="2.5" rx="1.25" fill="#d9822b"/>`;
  if (k === 'D') return `<circle cx="1.27" r="1.75" fill="${LED[p.r]}"/><circle cx=".85" cy="-.5" r=".5" fill="#fff" opacity=".75"/>`;
  if (p.r === 'U1') {
    const pins = p.p.map(q => `<rect x="${q[0] - .5}" y="${q[1] - .5}" width="1" height="1" fill="#e8b84a"/>`).join('');
    return `<rect x="-1.3" y="-4.3" width="28" height="54.4" rx=".8" fill="#14161d"/>${pins}
      <rect x="3.7" y="-4.3" width="18" height="25.5" fill="#23262f"/><path d="M5.2 1V-3H8V.2H10.8V-3H13.6V.2H16.4V-3H19.8" fill="none" stroke="#e8b84a" stroke-width=".6"/>
      <rect x="4.8" y="2.4" width="15.8" height="17.6" rx=".5" fill="#cdd2dc"/><text x="12.7" y="10.6" font-size="2.1" text-anchor="middle" fill="#3a3f4c">ESP32</text><text x="12.7" y="13.4" font-size="1.4" text-anchor="middle" fill="#3a3f4c">WROOM-32E</text>
      <rect x="8.7" y="44.6" width="8" height="6" rx=".6" fill="#cdd2dc"/><rect x="3.4" y="43.6" width="3.4" height="3.4" rx=".4" fill="#cdd2dc"/><rect x="18.6" y="43.6" width="3.4" height="3.4" rx=".4" fill="#cdd2dc"/>
      <rect x="9.7" y="26" width="6" height="6" fill="#0b0c10"/><rect x="9.7" y="35.4" width="6" height="4" fill="#0b0c10"/>`;
  }
  if (k === 'U') {
    const h = p.p[p.p.length / 2 - 1][1];
    return p.p.map(q => `<rect x="${q[0] - .7}" y="${q[1] - .5}" width="1.4" height="1" fill="#cdd2dc"/>`).join('') +
      `<rect x=".7" y="-1.5" width="6.22" height="${h + 3}" rx=".3" fill="#17191f"/><path d="M2.81 -1.5a1 1 0 0 0 2 0" fill="#3a3f4c"/>
       <text transform="translate(3.81 ${h / 2}) rotate(-90)" y=".7" font-size="2" text-anchor="middle" fill="#aeb5c6">${p.v}</text>`;
  }
  if (k === 'J') return `<rect x="-1.27" y="-1.27" width="2.54" height="10.16" fill="#17191f"/>` + p.p.map(q => `<rect x="-.4" y="${q[1] - .4}" width=".8" height=".8" fill="#e8b84a"/>`).join('');
  if (p.r === 'SW1') return `<rect x=".25" y="-.75" width="6" height="6" rx=".4" fill="#cdd2dc"/><circle cx="3.25" cy="2.25" r="1.75" fill="#17191f"/>`;
  return '';
}

function drawBoard(svg) {
  svg.setAttribute('viewBox', '-1 -1 102 97');
  const order = s => s.map((t, i) => [t, i]);
  const trace = (list, cls) => order(list).map(([t, i]) => `<path pathLength="1" style="--i:${i / list.length}" stroke-width="${t[4]}" d="M${t[0]} ${t[1]}L${t[2]} ${t[3]}"/>`).join('');
  const centred = new Set(['ZERO', 'CRUISE', 'CAND', 'RIDE', 'EXIT', 'FW', 'HW']);
  const hole = (q, r) => `<circle cx="${q[0]}" cy="${q[1]}" r="${r}"/>`;
  const place = p => `translate(${p.x} ${p.y}) rotate(${-p.a})`;
  let pads = '', holes = '', parts = '';
  BOARD.P.forEach(p => {
    if (p.r[0] === 'H') { holes += `<circle class="mount" cx="${p.x}" cy="${p.y}" r="1.7"/>`; return; }
    pads += `<g transform="${place(p)}">` + p.p.map(q => (q[3] ? `<rect x="${q[0] - q[2] / 2}" y="${q[1] - q[2] / 2}" width="${q[2]}" height="${q[2]}"/>` : hole(q, q[2] / 2)) + `<circle class="drill" cx="${q[0]}" cy="${q[1]}" r=".45"/>`).join('') + '</g>';
    const step = STEPS.findIndex(s => s.of(p));
    parts += `<g transform="${place(p)}"><g class="part" data-step="${step}" data-ref="${p.r}" data-val="${p.v}">${partShape(p)}</g></g>`;
  });
  const silk = BOARD.T.map(([t, x, y]) => `<text x="${x}" y="${y + .5}" text-anchor="${centred.has(t) ? 'middle' : /rev C/.test(t) ? 'end' : 'start'}">${t}</text>`).join('');
  svg.innerHTML = `<rect class="slab" width="100" height="95" rx="1.6"/>
    <g class="cu back">${trace(BOARD.B)}</g><g class="cu front">${trace(BOARD.F)}</g>
    <g class="vias">${BOARD.V.map(v => hole(v, .32)).join('')}</g><g class="pads">${pads}</g>${holes}<g class="silk">${silk}</g><g class="parts">${parts}</g>`;
  return svg;
}
function boardTo(svg, step) {
  svg.querySelectorAll('.part').forEach(g => g.classList.toggle('on', +g.dataset.step <= step));
  const box = svg.closest('[data-steps]'); if (box) { box.dataset.steps = step; box.dispatchEvent(new CustomEvent('step', { detail: step })); }   // the 3D copy follows along
}
function partText(p) { return `${p.r}, ${p.v.replace('_', ' #')}. ${PART_INFO[p.v] || ({ R: 'Resistor', C: 'Capacitor. Steadies the power', D: 'Light' })[p.r[0]]}.`; }

{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('svg[data-board]').forEach(svg => {
    drawBoard(svg);
    const all = STEPS.length - 1;
    const run = (on, gap, first) => { let s = 0; boardTo(svg, 0); on(0); const t = setInterval(() => { boardTo(svg, ++s); on(s); if (s >= all) clearInterval(t); }, gap); return t; };
    if (svg.dataset.board === 'hero') { if (calm) boardTo(svg, all); else { const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); svg.classList.add('route'); setTimeout(() => run(() => {}, 260), 1300); } }, { threshold: .35 }); seen.observe(svg); } return; }

    // The build viewer on the AERIS page
    const list = document.getElementById('build-steps'), info = document.getElementById('part-info'), play = document.getElementById('build-play');
    const count = s => BOARD.P.filter(s.of).length;
    let timer = 0, now = all;
    list.innerHTML = STEPS.map((s, i) => `<li><button type="button" data-i="${i}">${s.name}<span>${i ? count(s) : ''}</span></button></li>`).join('');
    const mark = i => { now = i; list.querySelectorAll('button').forEach((b, j) => { b.classList.toggle('done', j <= i); b.toggleAttribute('aria-current', j === i); }); };
    const go = i => { clearInterval(timer); boardTo(svg, i); mark(i); };
    list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
    play.addEventListener('click', () => { clearInterval(timer); if (calm) return go(now >= all ? 0 : now + 1); svg.classList.remove('route'); void svg.getBoundingClientRect(); svg.classList.add('route'); timer = run(mark, 900); });
    const rest = info.textContent;
    svg.addEventListener('pointermove', e => {
      const g = e.target.closest('.part.on');
      info.textContent = g ? partText({ r: g.dataset.ref, v: g.dataset.val }) : rest;
    });
    go(all);
  });
}
