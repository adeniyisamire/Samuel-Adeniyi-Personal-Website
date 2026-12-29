// Paper page: switch the six bars between three ways of connecting the panels. Numbers are Table 2 of the paper.
{
  const SAY = ['The even spread that many studies assume. Smart inverters off.', 'Every home on one random wire. Much less solar fits on all six grids.', 'Still one random wire each, now with smart inverters. Some of the room comes back.'];
  const rows = [...document.querySelectorAll('#hc [data-v]')], btns = document.querySelectorAll('[data-hc]'), say = document.getElementById('hc-say');
  btns.forEach(b => b.addEventListener('click', () => {
    const k = +b.dataset.hc; say.textContent = SAY[k]; btns.forEach(t => t.setAttribute('aria-pressed', t === b));
    rows.forEach(r => { const v = +r.dataset.v.split(',')[k], i = r.querySelector('i'); i.style.setProperty('--v', v / 2.05); i.textContent = v.toFixed(2); });
  }));
}
