// Shadow page: move the Sun with a slider. Same formulas as the paper, with the Sun's tilt held still for the afternoon.
{
  const $ = id => document.getElementById(id), rad = Math.PI / 180, PHI = 47.6 * rad, POLE = 20, K = 4.2, PX = 250, TOP = 330 - POLE * K, R = 215;
  // dec is the Sun's tilt that day in degrees, noon is solar noon in minutes after midnight, Pacific time
  const DAYS = { jan: { dec: -21.05, noon: 737.6 }, mar: { dec: 0, noon: 795.6 }, jun: { dec: 23.44, noon: 790 }, dec: { dec: -23.44, noon: 726.2 } };
  const LOW = 3, slider = $('sh-time'), btns = [...document.querySelectorAll('[data-day]')];
  let day = DAYS.mar;
  const height = m => { const d = day.dec * rad; return Math.asin(Math.sin(PHI) * Math.sin(d) + Math.cos(PHI) * Math.cos(d) * Math.cos(m / 4 * rad)); };
  const last = () => { let m = 0; while (height(m + 1) > LOW * rad) m++; return m; };
  const clock = m => { const t = Math.round(day.noon + m), h = Math.floor(t / 60); return `${(h + 11) % 12 + 1}:${String(t % 60).padStart(2, '0')} pm`; };
  const draw = () => {
    const m = +slider.value, a = height(m), da = Math.cos(PHI) * Math.cos(day.dec * rad) * Math.sin(m / 4 * rad) / Math.cos(a) * 15;
    const len = POLE / Math.tan(a), grow = POLE / Math.sin(a) ** 2 * da * rad / 5, x = PX - R * Math.cos(a), y = TOP - R * Math.sin(a), tip = PX + len * K, n = height(0);
    $('sh-sun').setAttribute('cx', x); $('sh-sun').setAttribute('cy', y);
    $('sh-arc').setAttribute('d', `M${PX - R * Math.cos(n)} ${TOP - R * Math.sin(n)}A${R} ${R} 0 0 0 ${PX - R} ${TOP}`);
    $('sh-ray').setAttribute('d', `M${x} ${y}L${tip} 330`); $('sh-shade').setAttribute('d', `M${PX} 330H${Math.min(tip, 760)}`);
    $('sh-tip').setAttribute('x', Math.min(Math.max(tip + 10, 372), 690));
    $('sh-clock').textContent = clock(m); slider.setAttribute('aria-valuetext', `${clock(m)}, shadow ${len.toFixed(1)} feet`);
    $('sh-a').textContent = `${(a / rad).toFixed(1)}°`; $('sh-da').textContent = `${da.toFixed(1)}° an hour`;
    $('sh-l').textContent = `${len.toFixed(len < 100 ? 1 : 0)} ft`; $('sh-dl').textContent = `${grow.toFixed(grow < 10 ? 1 : 0)} in a minute`;
  };
  btns.forEach(b => b.addEventListener('click', () => { day = DAYS[b.dataset.day]; btns.forEach(t => t.setAttribute('aria-pressed', t === b)); slider.max = last(); draw(); }));
  slider.addEventListener('input', draw); slider.max = last(); draw();
}
