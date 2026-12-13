// light / dark mode
(() => {
  const root = document.documentElement;
  const btns = document.querySelectorAll('.mode-btn');
  const sync = () => {
    const light = root.dataset.mode === 'light';
    btns.forEach(b => { b.querySelector('span').textContent = light ? 'Dark' : 'Light'; b.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode'); });
  };
  btns.forEach(b => b.addEventListener('click', () => {
    if (root.dataset.mode === 'light') delete root.dataset.mode; else root.dataset.mode = 'light';
    try { localStorage.setItem('mode', root.dataset.mode || 'dark'); } catch (e) {}
    sync();
  }));
  sync();
})();

// mobile menu
document.querySelectorAll('.menu-btn').forEach(b => b.addEventListener('click', () => b.closest('.nav').classList.toggle('open')));

// lightbox for figures
(() => {
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = '<img alt="">';
  document.body.appendChild(lb);
  const big = lb.querySelector('img');
  document.addEventListener('click', e => {
    const img = e.target.closest('.fig img, .viewer .img img');
    if (img) { big.src = img.src; big.alt = img.alt; lb.classList.add('open'); }
  });
  lb.addEventListener('click', () => lb.classList.remove('open'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('open'); });
})();

// reveal on scroll
(() => {
  const els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  els.forEach(e => io.observe(e));
})();

// CFD contour viewer (only on the CFD page)
(() => {
  const v = document.querySelector('[data-cfd]');
  if (!v) return;
  const base = v.dataset.cfd;
  const DATA = {
    0:  { net: '84.4 N',  ab: '—',       cd: '0.50', share: '—' },
    40: { net: '155.5 N', ab: '68.4 N',  cd: '0.92', share: '44%' },
    80: { net: '202.5 N', ab: '124.5 N', cd: '1.20', share: '61%' }
  };
  let angle = 0, field = 'pressure';
  const img = v.querySelector('.img img');
  const src = (f, a) => (window.IMGS && IMGS[`cfd-${f}-${a}.jpg`]) || `${base}cfd-${f}-${a}.jpg`;
  function render() {
    img.src = src(field, angle);
    img.alt = `${field === 'pressure' ? 'Static pressure' : 'Velocity magnitude'} contour with airbrakes at ${angle}°`;
    const d = DATA[angle];
    for (const k in d) v.querySelector(`[data-k="${k}"]`).textContent = d[k];
    v.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.a === angle));
    v.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === field));
  }
  v.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { angle = +b.dataset.a; render(); }));
  v.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { field = b.dataset.f; render(); }));
  ['pressure', 'velocity'].forEach(f => [0, 40, 80].forEach(a => { new Image().src = src(f, a); }));
  render();
})();
