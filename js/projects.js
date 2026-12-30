// The projects list: pick a row and its project shows beside it, or under it on a phone. Without this script every project simply stays open.
{
  const list = document.querySelector('.idx'), rows = [...list.querySelectorAll('.pj-t')], wide = matchMedia('(min-width:861px)');
  const open = (row, on = true) => { rows.forEach(r => r.setAttribute('aria-expanded', String(r === row && on))); };
  list.classList.add('on'); open(rows[0]);
  let wait;
  rows.forEach((r, i) => {
    r.addEventListener('click', () => { open(r, wide.matches || r.getAttribute('aria-expanded') !== 'true'); if (!wide.matches && r.getBoundingClientRect().top < 110) r.scrollIntoView({ block: 'start' }); });
    r.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && wide.matches) { clearTimeout(wait); wait = setTimeout(() => open(r), 110); } });
    r.addEventListener('pointerleave', () => clearTimeout(wait));
    r.addEventListener('keydown', e => { const n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: rows.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); const to = rows[(n + rows.length) % rows.length]; to.focus(); if (wide.matches) open(to); });
  });
  wide.addEventListener('change', () => { if (wide.matches && !rows.some(r => r.getAttribute('aria-expanded') === 'true')) open(rows[0]); });
}

// The workbench: a project's model sits in the middle and its pictures are wired to it, like parts on a circuit board.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, list = document.querySelector('.idx');
  const play = '<button class="btn" type="button" data-do="play">Pause</button>', bar = t => `<label>${t} <input type="range" min="0" max="1000" value="0"></label>`, pick = (a, k = 'mode') => `<div class="pick" role="group" aria-label="What to show">${a.map(([v, t], i) => `<button type="button" data-${k}="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`, out = '<output></output>', print = pick([['try', 'Try it'], ['part', 'Just the print']]) + play;
  // [3D model or picture, short name, caption, picture shown first, controls]
  const B = {
    'aeris.html': [['3d:board', 'Circuit board', 'The AERIS board, drawn from its design file.', 'share', ''], ['aeris-team', 'The team', 'Our team, planning AERIS on a whiteboard.']],
    'robotic-arm.html': [['3d:armbot', 'Robotic arm', '', 'arm-desk', pick([['pick', 'Pick things up'], ['write', 'Write'], ['part', 'Just the arm']]) + play + bar('Time') + out], ['arm-write', 'Pen hand', 'The hand that holds a pen, in the same 3D scene.'], ['arm-solo', 'The design', 'The CAD model on its own.']],
    'prints.html': [['3d:swim', 'Orca', 'Turn the crank and the orca swims.', 'print-orca', print + bar('Turn the crank')], ['3d:hexbox', 'Box', 'The lid drops on and lifts straight off.', 'print-box', print + bar('Time')], ['3d:pencap', 'Pen cover', 'Magnets hold it on a laptop.', 'print-pen', print + bar('Time')], ['box-halves', 'Real box', 'My real box, cut from wood. The print is the same shape.'], ['box-closed', 'Lid on', 'The real wooden box, closed.']],
    'robot-arms.html': [['3d:arm', 'Two arms', 'Arm 2 waits for a signal from arm 1.', 'arm-two', play + out], ['3d:carve', 'Cutting the box', 'This runs my real machine code.', 'box-halves', pick([['0', 'Cut the base'], ['1', 'Cut the lid'], ['done', 'Finished box']], 'run') + play + bar('Progress') + out], ['arm-one', 'Arm 1', 'The first arm, with its controller board.'], ['arm-board', 'Controller', 'Each servo plugs into this board.'], ['arm-sketch', 'My sketches', 'How the block passes from one arm to the other.'], ['box-halves', 'Wooden box', 'Both halves of the finished box.']],
    'design-class.html': [['3d:orca', 'Orca', 'Four cams lift four pieces of the whale.', 'ed-orca-3d', play + bar('Turn the crank') + '<div data-trace hidden></div>'], ['3d:elephant', 'Elephant', '', 'ed-elephant', play + bar('Take it apart') + out], ['3d:calculator', 'Calculator', '', 'ed-calc', bar('Take it apart') + '<output>Point at or tap a part to see what it does.</output>'], ['ed-orca', 'Real orca', 'The toy we built.'], ['ed-pen-laptop', 'Pen cover', 'My printed pen cover on a laptop.'], ['ed-orca-ideas', 'First ideas', 'Three crank toys, and the one I picked.']],
    'acen.html': [['3d:unit', 'Classroom unit', '', 'acen-node-front', '<label>Pull apart <input id="apart" type="range" min="0" max="100" value="0"></label><output id="unit-info">Point at a part to see what it is.</output>'], ['3d:reader', 'Wall reader', 'It notes when lights and air vents run, with no camera and no microphone.', 'acen-wall-reader', ''], ['acen-node', 'From above', 'The unit under its solar panel.']],
    'solus.html': [['solus-mask', 'The leak', 'Solus marks the part of a video that gives something away.'], ['solus-lens-raw', 'Reflection', 'A code, readable in the lens of my glasses.'], ['solus-film', 'The film', 'A frame from our film.'], ['solus', 'Web app', 'The first Solus web app.']],
    'horizon.html': [['horizon', 'The game', 'Sunshard Horizon.'], ['horizon-ring', 'Rings', 'Line up with a ring.'], ['horizon-gate', 'Gates', 'Dodge the gates and the falling blocks.'], ['horizon-whale', 'Storm', 'A whale in the rain.']],
  };
  const pj = [...list.querySelectorAll('.pj')].map(a => ({ a, href: a.querySelector('.pj-n a').getAttribute('href'), name: a.querySelector('.pj-n').textContent })).filter(p => B[p.href]);
  const bench = document.createElement('div'); bench.className = 'bench'; bench.dataset.demo = ''; bench.hidden = true; list.after(bench);
  let now = 0, at = 0, stop = null, turn = 0;
  const pic = n => n === 'share' ? '' : `img/${n}.webp`, is3d = i => i[0].startsWith('3d:');
  const move = f => { if (calm || !document.startViewTransition) { f(); return Promise.resolve(); } return document.startViewTransition(f).finished.catch(() => {}); };
  // right-angled wires from each picture to its own pin on the model
  const wires = () => {
    const board = bench.querySelector('.bn-b'), svg = bench.querySelector('svg'), r = board.getBoundingClientRect(), m = bench.querySelector('.bn-s').getBoundingClientRect(); if (!r.width) return;
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); let h = '';
    for (const side of ['l', 'r']) { const c = [...bench.querySelectorAll(`.bn-${side} .bn-c`)]; c.forEach((b, i) => { const q = b.getBoundingClientRect(), x0 = side === 'l' ? q.right - r.left : q.left - r.left, x1 = side === 'l' ? m.left - r.left : m.right - r.left, y0 = q.top + q.height / 2 - r.top, y1 = m.top - r.top + m.height * (.5 + (i - (c.length - 1) / 2) * .13), k = x0 + (x1 - x0) * (.5 + (i - (c.length - 1) / 2) * .16 * (y0 < y1 ? 1 : -1)), d = `M${x0} ${y0}H${k}V${y1}H${x1}`, on = +b.dataset.i === at ? ' class="on"' : ''; h += `<g${on}><path class="w" d="${d}"/><path class="p" d="${d}"/><rect x="${x1 - (side === 'l' ? 5 : 3)}" y="${y1 - 5}" width="8" height="10" rx="2"/><circle cx="${x0}" cy="${y0}" r="4"/></g>`; }); }
    svg.innerHTML = h;
  };
  const show = async i => {
    const p = pj[now], it = B[p.href][at = i], my = ++turn, st = bench.querySelector('.bn-s'); stop?.(); stop = null;
    bench.querySelectorAll('.bn-c').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
    bench.querySelector('.bn-k').innerHTML = is3d(it) ? it[4] : ''; bench.querySelector('.bn-p').textContent = it[2]; wires();
    const src = pic(is3d(it) ? it[3] : it[0]);
    if (!is3d(it)) { st.innerHTML = `<img src="${src}" alt="${it[2]}">`; return; }
    st.innerHTML = `<div class="v3" data-label="3D model: ${it[1]}. Use the arrow keys to turn it.">${src ? `<img src="${src}" alt="${it[1]}">` : ''}</div>`;
    const box = st.firstChild; box.dataset['3d'] = it[0].slice(3);
    try { const { mount } = await import('./view3d.js'); if (my !== turn) return; const off = await mount(box); if (my === turn) stop = off; else off(); } catch (e) { console.warn('3D is not available, showing the flat picture.', e.message); }
  };
  const fill = n => {
    now = (n + pj.length) % pj.length; const p = pj[now], items = B[p.href], next = pj[(now + 1) % pj.length], x = p.a.querySelector('.pj-x').cloneNode(true); x.querySelector('.pj-o')?.remove();
    const chip = (it, i) => `<button class="bn-c" type="button" data-i="${i}" aria-pressed="false">${pic(is3d(it) ? it[3] : it[0]) ? `<img src="${pic(is3d(it) ? it[3] : it[0])}" alt="">` : '<svg viewBox="0 0 40 30" aria-hidden="true"><rect x="12" y="7" width="16" height="16" rx="2"/><path d="M12 11H6M12 15H3M12 19H6M28 11h6M28 15h9M28 19h6"/></svg>'}<span>${it[1]}</span>${is3d(it) ? '<i>3D</i>' : ''}</button>`;
    const side = k => items.map((it, i) => i % 2 === k ? chip(it, i) : '').join('');
    bench.innerHTML = `<div class="bn-t"><button class="btn line" type="button" data-b="back">← All projects</button><button class="btn line" type="button" data-b="next">Next<span>: ${next.name}</span> →</button></div><div class="bn-b"><svg class="bn-w" aria-hidden="true"></svg><div class="bn-l">${side(0)}</div><div class="bn-s"></div><div class="bn-r">${side(1)}</div></div><p class="bn-p" aria-live="polite"></p><div class="cnc bn-k"></div>`;
    bench.append(x); at = 0;
  };
  const top = () => { const y = list.closest('section').querySelector('h2').getBoundingClientRect().top + scrollY - document.querySelector('.top').offsetHeight - 24; scrollTo({ top: y, behavior: 'instant' }); };
  const go = async n => { stop?.(); stop = null; turn++; await move(() => { fill(n); list.hidden = true; bench.hidden = false; top(); wires(); bench.querySelectorAll('.bn-c')[0].setAttribute('aria-pressed', 'true'); }); show(0); bench.querySelector('[data-b=back]').focus({ preventScroll: true }); };
  const back = async () => { stop?.(); stop = null; turn++; const p = pj[now]; await move(() => { bench.hidden = true; bench.innerHTML = ''; list.hidden = false; const t = p.a.querySelector('.pj-t'); if (t.getAttribute('aria-expanded') !== 'true') t.click(); top(); }); p.a.querySelector('.pj-o').focus({ preventScroll: matchMedia('(min-width:861px)').matches }); };
  bench.addEventListener('click', e => { const c = e.target.closest('.bn-c'), b = e.target.closest('[data-b]'); if (c) show(+c.dataset.i); else if (b) b.dataset.b === 'back' ? back() : go(now + 1); });
  bench.addEventListener('keydown', e => { if (e.key === 'Escape') back(); });
  new ResizeObserver(() => { if (!bench.hidden) wires(); }).observe(bench);
  pj.forEach((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn pj-o'; b.textContent = is3d(B[p.href][0]) ? 'Explore it in 3D' : 'See the pictures'; b.addEventListener('click', () => go(i)); p.a.querySelector('.links').before(b); });
}
