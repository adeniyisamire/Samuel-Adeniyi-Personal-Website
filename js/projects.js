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
