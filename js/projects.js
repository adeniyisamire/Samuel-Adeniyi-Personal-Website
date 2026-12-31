// The digital notepad. Tapping a tablet lifts it off the page and opens it: the sketch is drawn, colored in, and you can doodle on it.
// Without this script, or in a browser without <dialog>, each tablet is a plain link to its project.
if (typeof HTMLDialogElement === 'function') {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, sec = document.getElementById('projects'), tabs = [...sec.querySelectorAll('.tab')], pop = document.createElement('dialog');
  sec.classList.add('pops'); pop.className = 'pop'; pop.setAttribute('aria-labelledby', 'pop-t'); document.body.append(pop);
  const INK = [['#16244f', 'Navy'], ['#ef4a42', 'Red'], ['#ff9a2e', 'Orange'], ['#35b57c', 'Green'], ['#2f6bff', 'Blue'], ['#a34fd8', 'Purple']]; let at = 0, color = INK[1][0], busy = false;
  const fill = i => {
    at = (i + tabs.length) % tabs.length; const t = tabs[at], img = t.querySelector('img'), a = t.querySelector('h3 a'), text = t.querySelector('.tab-text').cloneNode(true); text.querySelector('h3').remove();
    pop.style.cssText = t.style.cssText;
    pop.innerHTML = `<div class="tablet"><div class="screen"><div class="pop-draw"><div class="pop-art">${t.querySelector('.bg').outerHTML}<img class="k" alt=""><img class="c" alt=""></div><canvas aria-label="A place to doodle" role="img"></canvas></div><div class="pop-side"><h3 id="pop-t"></h3>${text.innerHTML}</div><div class="pop-tools" role="group" aria-label="Doodle on the page">${INK.map(([c, n]) => `<button type="button" style="--p:${c}" data-c="${c}" aria-label="${n} pen" aria-pressed="${c === color}"></button>`).join('')}<button class="txt" type="button" data-x="wipe">Clear</button></div><div class="pop-nav"><button type="button" data-x="prev" aria-label="Previous page">←</button><button type="button" data-x="next" aria-label="Next page">→</button><button type="button" data-x="close" aria-label="Close">✕</button></div></div><i class="pen" aria-hidden="true"></i></div>`;
    pop.querySelector('h3').textContent = a.textContent; const [k, c] = pop.querySelectorAll('.pop-art img'); [k, c].forEach(q => { q.style.cssText = img.style.cssText; }); c.src = img.src; k.src = img.src.replace(/\.webp$/, '-ink.webp'); if (calm) k.remove();
    doodle(pop.querySelector('canvas'));
  };
  const doodle = cv => {
    const g = cv.getContext('2d'); let last = null; const size = () => { const r = cv.parentNode, d = Math.min(devicePixelRatio || 1, 2); if (!r.clientWidth) return; cv.width = r.clientWidth * d; cv.height = r.clientHeight * d; g.scale(d, d); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 5; }; requestAnimationFrame(size);
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.parentNode.clientWidth / r.width, (e.clientY - r.top) * cv.parentNode.clientHeight / r.height]; };
    const to = p => { g.strokeStyle = color; g.beginPath(); g.moveTo(...last); g.lineTo(p[0], p[1] + .01); g.stroke(); last = p; };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); last = pos(e); to(last); }); cv.addEventListener('pointermove', e => { if (last) (e.getCoalescedEvents?.() || [e]).forEach(q => to(pos(q))); }); ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { last = null; }));
    cv.wipe = () => g.clearRect(0, 0, cv.width, cv.height);
  };
  // the small tablet grows into the big one, and shrinks back when it closes
  const move = (t, open) => { const big = pop.querySelector('.tablet'), a = t.querySelector('.tablet').getBoundingClientRect(), b = big.getBoundingClientRect(); if (calm || !big.animate) return Promise.resolve(); const small = { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width},${a.height / b.height})`, opacity: .4 }, full = { transform: 'none', opacity: 1 }; return big.animate(open ? [small, full] : [full, { ...small, opacity: 0 }], { duration: open ? 520 : 300, easing: open ? 'cubic-bezier(.2,.9,.25,1.06)' : 'ease-in' }).finished.catch(() => {}); };
  const open = i => { fill(i); pop.showModal(); document.documentElement.style.overflow = 'hidden'; move(tabs[at], true); pop.querySelector('[data-x=close]').focus({ preventScroll: true }); };
  const close = async () => { if (busy || !pop.open) return; busy = true; await move(tabs[at], false); pop.close(); busy = false; };
  pop.addEventListener('close', () => { document.documentElement.style.overflow = ''; tabs[at].querySelector('.tablet').focus({ preventScroll: true }); pop.innerHTML = ''; });
  pop.addEventListener('cancel', e => { e.preventDefault(); close(); });
  pop.addEventListener('click', e => { if (e.target === pop) { close(); return; } const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) { color = b.dataset.c; pop.querySelectorAll('[data-c]').forEach(q => q.setAttribute('aria-pressed', String(q === b))); } const x = b.dataset.x; if (x === 'close') close(); if (x === 'wipe') pop.querySelector('canvas').wipe(); if (x === 'prev' || x === 'next') { fill(at + (x === 'next' ? 1 : -1)); pop.querySelector(`[data-x=${x}]`).focus(); } });
  pop.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { fill(at + (e.key === 'ArrowRight' ? 1 : -1)); pop.querySelector('[data-x=close]').focus(); } });
  tabs.forEach(t => { t.querySelector('h3 a').tabIndex = -1; });
  tabs.forEach((t, i) => t.querySelectorAll('a.tablet, h3 a').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); open(i); })));
}
