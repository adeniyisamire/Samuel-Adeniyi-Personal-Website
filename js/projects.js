// The desk of projects. Tap an object, or use the arrows or the names. Without this script every project is simply listed under the picture.
{
  const all = document.querySelector('.dk-all'), box = document.querySelector('.dk-stage .v3'), items = [...all.querySelectorAll('.dk')], small = matchMedia('(max-width:860px)').matches;
  let at = -1, ready = false;
  const nav = document.createElement('div'); nav.className = 'dk-nav';
  nav.innerHTML = '<span aria-live="polite"></span><button class="btn line" type="button" data-g="all" hidden>Whole desk</button><button class="btn line" type="button" data-g="-1" aria-label="Previous project">←</button><button class="btn line" type="button" data-g="1" aria-label="Next project">→</button>';
  const names = document.createElement('div'); names.className = 'dk-names'; names.setAttribute('role', 'group'); names.setAttribute('aria-label', 'All projects');
  names.innerHTML = items.map((d, i) => `<button type="button" data-i="${i}" aria-pressed="false">${d.dataset.n}</button>`).join('');
  all.prepend(nav); items.at(-1).after(names); all.classList.add('dk-on');
  const go = i => {
    at = i < 0 ? -1 : i % items.length; const d = items[at];
    items.forEach(q => q.classList.toggle('now', q === (d || items[0]) && !!d)); names.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === at)));
    nav.querySelector('span').textContent = d ? `${at + 1} of ${items.length}` : 'Tap anything on the desk.'; nav.querySelector('[data-g=all]').hidden = !d;
    if (d && ready) { const low = names.getBoundingClientRect().top > innerHeight, high = box.getBoundingClientRect().top < 0; if (low || high) scrollTo({ top: box.getBoundingClientRect().top + scrollY - document.querySelector('.top').offsetHeight - 12, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }
    box.dataset.at = d ? d.dataset.o : ''; box.dispatchEvent(new CustomEvent('go', { detail: box.dataset.at }));
  };
  nav.addEventListener('click', e => { const g = e.target.closest('[data-g]')?.dataset.g; if (g) go(g === 'all' ? -1 : g === '1' ? at + 1 : at < 1 ? items.length - 1 : at - 1); });
  names.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; go(+b.dataset.i); });
  box.addEventListener('picked', e => go(items.findIndex(d => d.dataset.o === e.detail)));
  go(small ? 0 : -1); ready = true;
}
