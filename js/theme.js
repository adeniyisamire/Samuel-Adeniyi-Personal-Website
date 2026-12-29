// The light and dark button. Remembers the choice in this browser.
{
  const root = document.documentElement, btn = document.querySelector('.mode');
  const show = () => btn.setAttribute('aria-pressed', root.dataset.mode === 'light');
  btn.addEventListener('click', () => { root.dataset.mode = root.dataset.mode === 'light' ? 'dark' : 'light'; try { localStorage.setItem('look', root.dataset.mode); } catch {} show(); });
  show();
}
