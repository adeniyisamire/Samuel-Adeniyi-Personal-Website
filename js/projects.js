// The planet of projects: arrows, names, a drag or a tap bring a project to the top. Without this script every project is simply listed.
{
  const sec = document.getElementById('projects'), box = sec.querySelector('.v3'), all = sec.querySelector('.pl-all'), items = [...all.querySelectorAll('.pj')]; let at = 0, moved = false;
  sec.classList.add('pl-on');
  const nav = document.createElement('div'); nav.className = 'pl-go'; nav.innerHTML = '<button class="btn line" type="button" data-g="-1" aria-label="Previous project">←</button><button class="btn line" type="button" data-g="1" aria-label="Next project">→</button><span aria-live="polite"></span>'; all.after(nav);
  const names = document.createElement('div'); names.className = 'pl-names'; names.setAttribute('role', 'group'); names.setAttribute('aria-label', 'All projects'); names.innerHTML = items.map((d, i) => `<button type="button" data-i="${i}">${d.dataset.n}</button>`).join(''); sec.querySelector('.pl-end').prepend(names);
  const go = i => {
        at = (i + items.length) % items.length; items.forEach((q, k) => q.classList.toggle('now', k === at)); names.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === at)));
    nav.querySelector('span').textContent = `${at + 1} of ${items.length}${moved ? '' : '. Drag to spin'}`; box.dataset.at = items[at].dataset.o; box.dispatchEvent(new CustomEvent('go', { detail: box.dataset.at }));
  };
  nav.addEventListener('click', e => { const g = e.target.closest('[data-g]')?.dataset.g; if (g) go(at + +g); });
  names.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; go(+b.dataset.i); if (box.getBoundingClientRect().top < -60) sec.scrollIntoView({ block: 'start' }); });
  box.addEventListener('picked', e => go(items.findIndex(d => d.dataset.o === e.detail)));
  go(0); moved = true;
}
