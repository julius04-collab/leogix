(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // nav: shadow on scroll + mobile toggle
  const nav = document.getElementById('nav'), toggle = document.getElementById('navtoggle'), links = document.getElementById('navlinks');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', open); links.classList.toggle('open', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { toggle.setAttribute('aria-expanded', 'false'); links.classList.remove('open'); }));

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // hero beans: mouse + scroll parallax
  const beans = [...document.querySelectorAll('.bean')];
  let mx = 0, my = 0, cx = 0, cy = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  function tick() {
    cx += (mx - cx) * .08; cy += (my - cy) * .08;
    const s = Math.min(scrollY, innerHeight);
    beans.forEach(b => { const d = parseFloat(b.style.getPropertyValue('--d')) || 1;
      b.style.setProperty('--px', (cx * 40 * d).toFixed(1) + 'px');
      b.style.setProperty('--py', (cy * 30 * d - s * .25 * d).toFixed(1) + 'px'); });
    requestAnimationFrame(tick);
  }
  if (!reduce) requestAnimationFrame(tick);

  // signature cards: hovered card takes the red style
  const cards = [...document.querySelectorAll('.sig-card')];
  cards.forEach(c => {
    c.addEventListener('mouseenter', () => cards.forEach(o => o.classList.toggle('is-hot', o === c)));
    c.addEventListener('focusin', () => cards.forEach(o => o.classList.toggle('is-hot', o === c)));
  });

  // menu tabs
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function select(tab) {
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; select(n); n.focus();
    });
  });
  document.querySelectorAll('.sig-link').forEach(a => a.addEventListener('click', () => { const t = document.getElementById('t-' + a.dataset.tab); if (t) select(t); }));
})();
