// Tap a photo to see it large. Without this script the links still open the picture.
(() => {
  const box = document.getElementById('big'), img = box.querySelector('img'), cap = box.querySelector('p');
  const links = [...document.querySelectorAll('.reel a,.how a')];
  let at = 0;
  const show = i => {
    at = (i + links.length) % links.length;
    const small = links[at].querySelector('img');
    img.src = links[at].href; img.alt = small.alt; img.width = small.getAttribute('width'); img.height = small.getAttribute('height');
    cap.textContent = links[at].dataset.cap || links[at].nextElementSibling.textContent;
  };
  links.forEach((a, i) => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !box.showModal) return;
    e.preventDefault(); show(i); box.showModal();
  }));
  box.addEventListener('click', e => {
    const go = e.target.dataset.go;
    if (go === '0' || e.target === box) box.close(); else if (go) show(at + +go);
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(at + 1); else if (e.key === 'ArrowLeft') show(at - 1);
  });
  box.addEventListener('close', () => links[at].focus());
})();
