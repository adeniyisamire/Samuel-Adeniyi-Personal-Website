// The project tablets. Tapping one lifts it off the page and opens it, with the real app, photos or renders on its screen.
// Without this script, or in a browser without <dialog>, each tablet is a plain link to its project.
if (typeof HTMLDialogElement === 'function') {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tabs = [...document.querySelectorAll('#projects .tab')], pop = document.createElement('dialog'), $ = q => pop.querySelector(q);
  pop.className = 'pop'; pop.setAttribute('aria-labelledby', 'pop-t'); document.body.append(pop); let at = 0, pic = 0, shots = [], busy = false;
  // the apps can only run inside the tablet on the real website, where they share an address
  const canRun = /\.github\.io$|^localhost$/.test(location.hostname);
  const show = k => {
    pic = (k + shots.length) % shots.length; const [src, cap, how] = shots[pic], img = new Image(); img.src = src; img.alt = cap; img.className = how; $('.screen').replaceChildren(img); $('.cap').textContent = cap;
    pop.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.k === pic))); const b = $('[data-x=run]'); if (b) b.hidden = false;
  };
  const fill = i => {
    at = (i + tabs.length) % tabs.length; const t = tabs[at], live = canRun && t.dataset.live; shots = JSON.parse(t.dataset.shots);
    pop.innerHTML = `<div class="pop-in"><div class="tablet"><div class="screen"></div></div><div class="pop-side${live ? '' : ' solo'}"><h3 id="pop-t"></h3>${t.querySelector('.more').innerHTML}<div class="tpix"><div class="pop-pics" role="group" aria-label="Pictures">${shots.length > 1 ? shots.map(([s, c], k) => `<button type="button" data-k="${k}"><img src="${s}" alt="${c}"></button>`).join('') : ''}</div><p class="cap" aria-live="polite"></p></div></div></div><div class="pop-nav"><button type="button" data-x="prev" aria-label="Previous project">←</button><button type="button" data-x="next" aria-label="Next project">→</button><button type="button" data-x="close" aria-label="Close">✕</button></div>`;
    $('h3').textContent = t.querySelector('h3').textContent; if (live) $('.links').insertAdjacentHTML('beforebegin', `<div class="live"><button type="button" data-x="run">${/horizon/.test(live) ? 'Play it right here' : 'Use it right here'}</button></div>`);
    show(0); pop.scrollTop = 0;
  };
  const run = () => { const f = document.createElement('iframe'); f.src = tabs[at].dataset.live; f.title = $('h3').textContent; f.allow = 'fullscreen; autoplay'; $('.screen').replaceChildren(f); $('.cap').textContent = 'Running live'; $('[data-x=run]').hidden = true; pop.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', 'false')); f.focus(); };
  // the small tablet grows into the big one, and shrinks back when it closes
  const move = (t, open) => { const big = $('.tablet'), a = t.querySelector('.tablet').getBoundingClientRect(), b = big.getBoundingClientRect(); if (calm || !big.animate) return Promise.resolve(); const small = { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` }, full = { transform: 'none' }, o = { duration: open ? 560 : 320, easing: open ? 'cubic-bezier(.2,.85,.25,1)' : 'ease-in-out' }; $('.pop-side').animate(open ? [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 0, transform: 'translateY(14px)', offset: .4 }, { opacity: 1, transform: 'none' }] : [{ opacity: 1 }, { opacity: 0 }], o); return big.animate(open ? [small, full] : [full, small], o).finished.catch(() => {}); };
  const open = i => { fill(i); pop.showModal(); pop.scrollTop = 0; document.documentElement.style.overflow = 'hidden'; const s = tabs[at].querySelector('.tablet'); move(tabs[at], true); s.style.visibility = 'hidden'; $('[data-x=close]').focus({ preventScroll: true }); };
  const unhide = () => tabs.forEach(t => { t.querySelector('.tablet').style.visibility = ''; });
  const close = async () => { if (busy || !pop.open) return; busy = true; await move(tabs[at], false); pop.close(); busy = false; };
  const step = d => { unhide(); fill(at + d); };
  pop.addEventListener('close', () => { unhide(); document.documentElement.style.overflow = ''; tabs[at].querySelector('.tablet').focus({ preventScroll: true }); pop.innerHTML = ''; });
  pop.addEventListener('cancel', e => { e.preventDefault(); close(); });
  pop.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) { if (e.target.closest('.screen')) show(pic + 1); else if (!e.target.closest('.tablet,.pop-side')) close(); return; }
    if (b.dataset.k) show(+b.dataset.k); const x = b.dataset.x; if (x === 'close') close(); if (x === 'run') run(); if (x === 'prev' || x === 'next') { step(x === 'next' ? 1 : -1); $(`[data-x=${x}]`).focus(); }
  });
  pop.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { step(e.key === 'ArrowRight' ? 1 : -1); $('[data-x=close]').focus(); } });
  tabs.forEach((t, i) => { t.querySelector('h3 a').tabIndex = -1; t.querySelectorAll('a.tablet, h3 a').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); open(i); })); });
}
