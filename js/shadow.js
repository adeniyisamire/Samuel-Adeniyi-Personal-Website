// Shadow page: move the Sun with a slider. Same "better estimate" as the paper: geometry, the Sun's slow drift, and air that lifts the Sun a little.
{
  const $ = id => document.getElementById(id), rad = Math.PI / 180, PHI = 47.6 * rad, POLE = 20, K = 4.2, PX = 250, TOP = 330 - POLE * K, R = 215;
  // dec is the Sun's tilt at solar noon and drift is its change an hour, in degrees. noon is solar noon in minutes after midnight, Pacific time
  const DAYS = { jan: { dec: -21.05, drift: .00777, noon: 737.6 }, mar: { dec: 0, drift: .01646, noon: 795.6 }, jun: { dec: 23.44, drift: 0, noon: 790 }, dec: { dec: -23.44, drift: 0, noon: 726.2 } };
  const LOW = 3, slider = $('sh-time'), btns = [...document.querySelectorAll('[data-day]')];
  let day = DAYS.mar;
  // the Sun's height as seen from the ground and how fast it sinks, in degrees and degrees an hour, m minutes after solar noon
  const sun = m => {
    const H = m / 4 * rad, d = (day.dec + day.drift * m / 60) * rad, { sin, cos, tan } = Math;
    const t = Math.asin(sin(PHI) * sin(d) + cos(PHI) * cos(d) * cos(H)), a = t / rad;
    const da = (-cos(PHI) * cos(d) * sin(H) * 15 + (sin(PHI) * cos(d) - cos(PHI) * sin(d) * cos(H)) * day.drift) / cos(t);
    const q = (a + 10.3 / (a + 5.11)) * rad, lift = 1.02 / 60 / tan(q), slope = -1.02 / 60 / sin(q) ** 2 * (1 - 10.3 / (a + 5.11) ** 2) * rad;
    return [a + lift, da * (1 + slope)];
  };
  const last = () => { let m = 0; while (sun(m + 1)[0] > LOW) m++; return m; };
  const clock = m => { const t = Math.round(day.noon + m), h = Math.floor(t / 60); return `${(h + 11) % 12 + 1}:${String(t % 60).padStart(2, '0')} pm`; };
  const draw = () => {
    const m = +slider.value, [s, ds] = sun(m), a = s * rad, sink = Math.max(0, -ds);
    const len = POLE / Math.tan(a), grow = POLE / Math.sin(a) ** 2 * sink * rad / 5, x = PX - R * Math.cos(a), y = TOP - R * Math.sin(a), tip = PX + len * K, n = sun(0)[0] * rad;
    $('sh-sun').setAttribute('cx', x); $('sh-sun').setAttribute('cy', y);
    $('sh-arc').setAttribute('d', `M${PX - R * Math.cos(n)} ${TOP - R * Math.sin(n)}A${R} ${R} 0 0 0 ${PX - R} ${TOP}`);
    $('sh-ray').setAttribute('d', `M${x} ${y}L${tip} 330`); $('sh-shade').setAttribute('d', `M${PX} 330H${Math.min(tip, 760)}`);
    $('sh-tip').setAttribute('x', Math.min(Math.max(tip + 10, 372), 690));
    $('sh-clock').textContent = clock(m); slider.setAttribute('aria-valuetext', `${clock(m)}, shadow about ${len.toFixed(0)} feet`);
    $('sh-a').textContent = `${s.toFixed(1)}°`; $('sh-da').textContent = `${sink.toFixed(1)}° an hour`;
    $('sh-l').textContent = `${len.toFixed(len < 100 ? 1 : 0)} ft`; $('sh-dl').textContent = `${grow.toFixed(grow < 10 ? 1 : 0)} in a minute`;
  };
  btns.forEach(b => b.addEventListener('click', () => { day = DAYS[b.dataset.day]; btns.forEach(t => t.setAttribute('aria-pressed', t === b)); slider.max = last(); draw(); }));
  slider.addEventListener('input', draw); slider.max = last(); draw();
}
