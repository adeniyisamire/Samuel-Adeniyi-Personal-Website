// Solus page: switch between three versions of one frame, and repeat the test that missed the leak.
{
  const pic = document.getElementById('lens'), say = document.getElementById('lens-say'), tabs = document.querySelectorAll('[data-lens]');
  const LENS = {
    raw: ['Original recording. The code reads 7942.', 'Close-up of a glasses lens with the green number 7942 reflected in it'],
    first: ['After our first edit. On this frame, the code got through.', 'The same lens after the first edit, with 7942 still readable'],
    revised: ['After the revised edit. The code is gone, and so is some of the lens.', 'The same lens after the revised edit, soft and blurred with no number']
  };
  tabs.forEach(b => b.addEventListener('click', () => { const k = b.dataset.lens; pic.src = `img/solus-lens-${k}.webp`; [say.textContent, pic.alt] = LENS[k]; tabs.forEach(t => t.setAttribute('aria-pressed', t === b)); }));

  // 145 frames in the 7942 clip. The eight we sampled, and the three where the first edit left digits, are from our test records.
  const SAMPLE = [0, 20, 41, 61, 82, 102, 123, 144], LEAK = [66, 67, 72], grid = document.getElementById('frames'), out = document.getElementById('frames-say');
  grid.innerHTML = Array.from({ length: 145 }, (_, i) => `<i title="Frame ${i}"></i>`).join('');
  const cells = [...grid.children], still = matchMedia('(prefers-reduced-motion: reduce)').matches; let run = 0;
  const check = (list, gap, end) => {
    const id = ++run; cells.forEach(c => c.className = ''); out.textContent = 'Checking…';
    const mark = i => cells[i].className = LEAK.includes(i) ? 'leak' : 'ok';
    if (still) { list.forEach(mark); out.textContent = end; return; }
    list.forEach((i, n) => setTimeout(() => { if (id !== run) return; mark(i); if (n === list.length - 1) out.textContent = end; }, n * gap));
  };
  document.getElementById('check8').addEventListener('click', () => check(SAMPLE, 130, 'Eight frames, no code found. We almost stopped here.'));
  document.getElementById('checkall').addEventListener('click', () => check(cells.map((_, i) => i), 14, 'Every frame checked. Digits survived in frames 66, 67 and 72.'));
}
