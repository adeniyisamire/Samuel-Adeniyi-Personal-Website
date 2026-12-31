// Pictures at the top of a project page. Without this script, each small picture is a link to the big one.
document.querySelectorAll('.gal').forEach(g => {
  const img = g.querySelector('.stage img'), cap = g.querySelector('figcaption'), links = [...g.querySelectorAll('.thumbs a')];
  links.forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
    img.width = a.dataset.w; img.height = a.dataset.h; img.src = a.href; img.alt = a.querySelector('img').alt; cap.textContent = a.dataset.cap;
    links.forEach(b => b === a ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  }));
});
