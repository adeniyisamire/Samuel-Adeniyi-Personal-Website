// Draws each engineering pad's sketch the first time it comes into view.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const pads = [...document.querySelectorAll('.pad')], seen = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { seen.unobserve(e.target); setTimeout(() => e.target.classList.replace('wait', 'drawn'), i * 140); }), { threshold: .25 });
  pads.forEach(p => { if (p.getBoundingClientRect().top > innerHeight) { p.classList.add('wait'); seen.observe(p); } });
}
