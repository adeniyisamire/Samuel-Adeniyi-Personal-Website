// The light and dark button. Remembers the choice in this browser.
{
  const root = document.documentElement, btn = document.querySelector('.mode');
  // the phone browser's own bar takes the page color
  const bar = document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'theme-color' }));
  const show = () => { btn.setAttribute('aria-pressed', root.dataset.mode === 'light'); bar.content = root.dataset.mode === 'light' ? '#f3f5f5' : '#03050a'; };
  btn.addEventListener('click', () => { root.dataset.mode = root.dataset.mode === 'light' ? 'dark' : 'light'; try { localStorage.setItem('look', root.dataset.mode); } catch {} show(); });
  show();
}
