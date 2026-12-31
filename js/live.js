// Keeps the site up to date by itself: the year, my grade, deadlines, the Latest list (news.txt) and when each project's code last changed (live.json, refreshed daily by GitHub).
{
  const root = new URL('..', document.currentScript.src), now = new Date(), $ = q => [...document.querySelectorAll(q)], day = 864e5;
  const read = s => { const [y, m, d] = s.split('-').map(Number); return d ? new Date(y, m - 1, d) : new Date(y, m - 1, 15); }, MONTH = { month: 'long', year: 'numeric' }, FULL = { month: 'long', day: 'numeric', year: 'numeric' };
  const show = s => read(s).toLocaleDateString('en-US', s.length > 7 ? FULL : MONTH), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), left = s => Math.round((read(s) - today) / day), when = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
  $('footer span').forEach(e => { e.textContent.startsWith('©') && (e.textContent = e.textContent.replace(/20\d\d/, y => Math.max(y, now.getFullYear()))); });
  // a school year runs from September to June
  $('[data-class]').forEach(e => { const c = +e.dataset.class, y = now.getFullYear() + (now.getMonth() >= 8 ? 1 : 0), n = c - y; e.textContent = n < 0 || (n === 0 && now.getMonth() > 5 && now.getMonth() < 8) ? `Skyline High School, graduated ${c}` : `${['Senior', 'Junior', 'Sophomore', 'Freshman'][n] || 'Student'} at Skyline High School, class of ${c}`; });
  $('[data-due]').forEach(e => { const n = left(e.dataset.due); if (n >= 0) e.append(` (${when(n)})`); else if (e.dataset.after) document.querySelector(e.dataset.after).textContent = e.dataset.then; });
  const list = document.querySelector('.news');
  if (list) fetch(new URL('news.txt', root), { cache: 'no-cache' }).then(r => r.ok ? r.text() : Promise.reject()).then(t => {
    const rows = t.split('\n').map(l => l.trim()).filter(l => /^20\d\d-\d\d(-\d\d)?\s*\|/.test(l)).map(l => l.split('|').map(x => x.trim())).map(([d, text, link]) => ({ d, text, link, n: left(d) })).filter(r => r.text && r.n > -365);
    const soon = rows.filter(r => r.n > 0 && r.d.length > 7).sort((a, b) => a.n - b.n).slice(0, 2), past = rows.filter(r => !soon.includes(r) && (r.n <= 0 || r.d.length === 7)).sort((a, b) => b.n - a.n).slice(0, 4); if (!soon.length && !past.length) return;
    list.replaceChildren(...[...soon, ...past].map(r => { const li = document.createElement('li'), a = document.createElement('time'), b = document.createElement(r.link ? 'a' : 'span'); a.dateTime = r.d; a.textContent = soon.includes(r) ? `${show(r.d)}, ${when(r.n)}` : show(r.d); b.textContent = r.text; if (r.link) b.href = r.link; const s = document.createElement('span'); s.append(b); li.append(a, s); if (soon.includes(r)) li.className = 'soon'; return li; }));
  }).catch(() => {});
  if (document.querySelector('[data-repo]')) fetch(new URL('js/live.json', root)).then(r => r.json()).then(j => $('[data-repo]').forEach(e => { const p = j.repos[e.dataset.repo]; if (!p) return; const s = document.createElement('span'); s.textContent = `. Code last changed ${new Date(p.pushed).toLocaleDateString('en-US', FULL)}`; e.querySelector('.state')?.append(s); })).catch(() => {});
}
