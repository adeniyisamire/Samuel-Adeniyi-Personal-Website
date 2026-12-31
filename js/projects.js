// The solar system of projects. A planet, its name, or the arrows send the rocket there. Without 3D every project is simply listed.
{
  const sec = document.getElementById('projects'), box = sec.querySelector('.v3'), all = sec.querySelector('.sky-all'), items = [...all.querySelectorAll('.pj')]; let at = -1;
  const nav = document.createElement('div'); nav.className = 'sky-go'; nav.innerHTML = '<button class="btn line" type="button" data-g="all">All planets</button><button class="btn line" type="button" data-g="-1" aria-label="Previous project">←</button><button class="btn line" type="button" data-g="1" aria-label="Next project">→</button>'; nav.hidden = true; all.after(nav);
  const go = i => {
    at = i < 0 ? -1 : i % items.length; const d = items[at]; items.forEach(q => q.classList.toggle('now', q === d)); sec.classList.toggle('zoom', !!d);
    box.dataset.at = d ? d.dataset.o : ''; box.dispatchEvent(new CustomEvent('go', { detail: box.dataset.at }));
    if (d && Math.abs(sec.getBoundingClientRect().top - document.querySelector('.top').offsetHeight) > 40) scrollTo({ top: sec.getBoundingClientRect().top + scrollY - document.querySelector('.top').offsetHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  nav.addEventListener('click', e => { const g = e.target.closest('[data-g]')?.dataset.g; if (g) go(g === 'all' ? -1 : (at + +g + items.length) % items.length); });
  sec.addEventListener('keydown', e => { if (e.key === 'Escape' && at >= 0) go(-1); });
  box.addEventListener('picked', e => go(items.findIndex(d => d.dataset.o === e.detail)));
  sec.classList.add('on'); nav.hidden = false;
  box.addEventListener('failed', () => { sec.classList.remove('on', 'zoom'); nav.hidden = true; });
}
