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

  // hero beans (mouse + scroll) and scroll-linked motion across the page
  const beans = [...document.querySelectorAll('.bean')];
  const heroWord = document.querySelector('[data-scroll="word"]');
  const pars = [...document.querySelectorAll('[data-par]')], slides = [...document.querySelectorAll('[data-slide]')];
  let mx = 0, my = 0, cx = 0, cy = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  function tick() {
    cx += (mx - cx) * .08; cy += (my - cy) * .08;
    const vh = innerHeight, s = Math.min(scrollY, vh);
    beans.forEach(b => { const d = parseFloat(b.style.getPropertyValue('--d')) || 1;
      b.style.setProperty('--px', (cx * 40 * d).toFixed(1) + 'px');
      b.style.setProperty('--py', (cy * 30 * d - s * .25 * d).toFixed(1) + 'px'); });
    if (heroWord) { const p = s / vh; heroWord.style.setProperty('--wy', (p * 120).toFixed(1) + 'px'); heroWord.style.setProperty('--ws', (1 - p * .12).toFixed(3)); heroWord.style.setProperty('--wo', (1 - p * .9).toFixed(3)); }
    pars.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
      const off = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 around the viewport centre
      el.style.setProperty('--ty', (off * parseFloat(el.dataset.par) * vh).toFixed(1) + 'px');
      if (el.dataset.rot) el.style.setProperty('--rt', (off * parseFloat(el.dataset.rot)).toFixed(2) + 'deg'); });
    slides.forEach(el => { const r = el.closest('section').getBoundingClientRect(); const p = Math.max(0, Math.min(1, (vh - r.top) / (vh * .9)));
      el.style.setProperty('--tx', ((1 - p) * 180 * parseFloat(el.dataset.slide)).toFixed(1) + 'px'); });
    requestAnimationFrame(tick);
  }
  if (!reduce) requestAnimationFrame(tick);

  // hero product carousel: centre product leaves, the queue moves up, a new one joins on the right
  const hstage = document.getElementById('hstage');
  if (hstage) {
    const items = [...hstage.querySelectorAll('.hp')], nameEl = document.getElementById('hpname'), pauseBtn = document.getElementById('hppause');
    const NAMES = ['Kulfi Falooda', 'Mango Kulfi', 'Chocolate Kulfi', 'Jamun Kulfi', 'Gulab Kulfi', 'Fruit Cream'];
    let k = 0, paused = reduce, inView = true, timer = null;
    const place = () => items.forEach((el, i) => {
      const o = (i - k + items.length) % items.length;
      const slot = o === 0 ? 'c' : o === 1 ? 'q1' : o === 2 ? 'q2' : o === items.length - 1 ? 'out' : 'wait';
      el.dataset.slot = slot; el.setAttribute('aria-hidden', slot === 'c' ? 'false' : 'true');
    });
    function next() {
      k = (k + 1) % items.length; hstage.classList.add('swapping'); nameEl.classList.add('out');
      place();
      setTimeout(() => { nameEl.textContent = NAMES[k]; nameEl.classList.remove('out'); hstage.classList.remove('swapping'); }, 700);
      // once the old product has left, park it off-screen right without animating across
      setTimeout(() => { items.forEach(el => { if (el.dataset.slot === 'out') { el.classList.add('jump'); el.dataset.slot = 'wait'; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('jump'))); } }); }, 1200);
    }
    const run = () => { clearInterval(timer); if (!paused && inView) timer = setInterval(next, 3400); };
    new IntersectionObserver(es => { inView = es[0].isIntersecting; run(); }).observe(hstage);
    pauseBtn.addEventListener('click', () => { paused = !paused; pauseBtn.setAttribute('aria-pressed', paused); pauseBtn.setAttribute('aria-label', paused ? 'Play the product animation' : 'Pause the product animation'); run(); });
    if (reduce) { pauseBtn.setAttribute('aria-pressed', 'true'); }
    place(); run();
  }

  // signature cards: hovered card takes the red style
  const cards = [...document.querySelectorAll('.sig-card')];
  cards.forEach(c => {
    c.addEventListener('mouseenter', () => cards.forEach(o => o.classList.toggle('is-hot', o === c)));
    c.addEventListener('focusin', () => cards.forEach(o => o.classList.toggle('is-hot', o === c)));
  });

  // menu carousel
  const ITEMS = [
    ['kulfi', 'Rabdi Kesar Pista', 'Pista', 'Thick rabdi with saffron and pistachio. Our classic.', 'Bestseller', '#F4C542', null],
    ['kulfi', 'Paan Kulfi', 'Paan', 'Betel leaf, gulkand and fennel. A sweet, cooling end to any meal.', '', '#4F8A3A', null],
    ['kulfi', 'Gulab Kulfi', 'Gulab', 'Rose, soft and floral, with a blush of pink in every bite.', '', '#E8678A', 'img/kulfi-gulab.webp'],
    ['kulfi', 'Mango Kulfi', 'Mango', 'Ripe mango folded into slow-cooked milk.', 'Fan favourite', '#FFA526', 'img/kulfi-mango.webp'],
    ['kulfi', 'Pineapple Kulfi', 'Pineapple', 'Bright, tangy and refreshing.', '', '#F2D33A', null],
    ['kulfi', 'Chocolate Kulfi', 'Choco', 'Rich, fudgy and loved by every kid at the counter.', '', '#6B3A22', 'img/kulfi-choco.webp'],
    ['kulfi', 'Jamun Kulfi', 'Jamun', 'Deep purple and sweet-tart, made with Indian blackberry.', '', '#7B2D8E', 'img/kulfi-jamun.webp'],
    ['kulfi', 'Matka Kulfi', 'Matka', 'Set in a clay pot and served right in it.', 'House special', '#B4532A', 'matka'],
    ['family', 'Fruit Cream', 'Fruity', 'Creamy, with real chopped fruit. In 100 g tubs or by the kilo.', '100 g or 1 kg', '#E8678A', 'img/fruit-cream.webp'],
    ['family', 'Mango Kulfi Tub', '1 KG', 'Ripe mango and slow-cooked milk, ready to share.', '100 g or 1 kg', '#FFA526', 'img/kulfi-mango.webp'],
    ['family', 'Rabri Baraf', 'Rabri', 'Frozen rabri, rich and nutty.', '100 g or 1 kg', '#C98B2B', null],
    ['falooda', 'Special Rabdi Falooda', 'Rabdi', 'Rose syrup, falooda noodles and basil seeds, topped with thick rabdi.', '', '#C8102E', 'img/falooda.webp'],
    ['falooda', 'Special Kulfi Falooda', 'Falooda', 'Our tall falooda, crowned with a whole kulfi.', 'Must try', '#B5121B', 'img/falooda.webp'],
  ];
  const drawKulfi = c => `<svg viewBox="0 0 120 230" width="150" height="288" role="img" aria-hidden="true"><rect x="51" y="150" width="18" height="74" rx="8" fill="#D9A466"/><path d="M60 8c26 0 40 16 40 40v92c0 14-10 22-22 22H42c-12 0-22-8-22-22V48C20 24 34 8 60 8z" fill="${c}"/><path d="M34 52c0-14 8-26 20-30" stroke="#fff" stroke-opacity=".35" stroke-width="8" stroke-linecap="round" fill="none"/><g fill="#fff" fill-opacity=".55"><circle cx="72" cy="40" r="3"/><circle cx="50" cy="70" r="2.5"/><circle cx="80" cy="82" r="3"/><circle cx="44" cy="110" r="2.5"/><circle cx="70" cy="122" r="3"/></g><g fill="#7FAE45"><rect x="58" y="24" width="8" height="5" rx="2" transform="rotate(20 62 26)"/><rect x="78" y="60" width="8" height="5" rx="2" transform="rotate(-30 82 62)"/><rect x="40" y="88" width="8" height="5" rx="2" transform="rotate(40 44 90)"/></g></svg>`;
  const drawMatka = () => `<svg viewBox="0 0 160 170" width="230" height="244" role="img" aria-hidden="true"><ellipse cx="80" cy="30" rx="44" ry="12" fill="#F6DA9B"/><path d="M38 30h84c0 8-6 12-6 18 0 10 28 22 28 56 0 34-30 58-64 58s-64-24-64-58c0-34 28-46 28-56 0-6-6-10-6-18z" fill="#B4532A"/><path d="M28 96h104" stroke="#FFE6B8" stroke-width="6"/><path d="M30 112l10-10 10 10 10-10 10 10 10-10 10 10 10-10 10 10 10-10 10 10 10-10" stroke="#FFE6B8" stroke-width="4" fill="none"/><ellipse cx="80" cy="30" rx="44" ry="12" fill="none" stroke="#8F3B1C" stroke-width="5"/><g fill="#7FAE45"><circle cx="66" cy="28" r="3"/><circle cx="90" cy="32" r="3"/><circle cx="78" cy="24" r="2.5"/></g></svg>`;
  const cardsEl = document.getElementById('cards'), word = document.getElementById('sword'), simg = document.getElementById('simg');
  const count = document.getElementById('mcount'), bar = document.getElementById('mbar'), live = document.getElementById('mlive');
  document.getElementById('mtotal').textContent = String(ITEMS.length).padStart(2, '0');
  const mcards = ITEMS.map(([cat, name, , desc, tag, col], i) => {
    const el = document.createElement('article'); el.className = 'card'; el.style.setProperty('--c', col);
    el.innerHTML = `<span class="swatch" aria-hidden="true"></span>${tag ? `<span class="tag">${tag}</span>` : '<span></span>'}<div><h3>${name}</h3><p>${desc}</p></div>`;
    el.addEventListener('click', () => go(i)); cardsEl.appendChild(el); return el;
  });
  let cur = 0, first = true;
  const imgCache = {};
  function fitWord() { word.style.fontSize = ''; const max = word.parentElement.clientWidth * .94; if (word.scrollWidth > max) word.style.fontSize = (parseFloat(getComputedStyle(word).fontSize) * max / word.scrollWidth) + 'px'; }
  function layout() {
    const mob = innerWidth < 820, D = mob ? 172 : Math.min(400, Math.max(240, innerWidth * .26));
    mcards.forEach((el, i) => {
      let o = i - cur; const n = ITEMS.length; if (o > n / 2) o -= n; if (o < -n / 2) o += n;
      el.classList.toggle('is-cur', o === 0); el.classList.toggle('is-far', Math.abs(o) > 1);
      el.setAttribute('aria-hidden', o === 0 ? 'false' : 'true'); el.tabIndex = Math.abs(o) === 1 ? 0 : -1;
      const x = o * D, y = o === 0 ? (mob ? 60 : 120) : (mob ? 100 : 150), r = o * (mob ? 12 : 10), s = Math.abs(o) > 1 ? .8 : 1;
      el.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${r}deg) scale(${s})`;
      el.style.zIndex = 10 - Math.abs(o);
    });
  }
  function go(i) {
    const n = ITEMS.length; i = (i + n) % n; if (i === cur && !first) return; cur = i;
    const [cat, name, w, desc, , col, img] = ITEMS[i];
    layout();
    count.textContent = String(i + 1).padStart(2, '0'); bar.style.width = ((i + 1) / n * 100) + '%';
    document.querySelectorAll('.cats button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
    live.textContent = `${name}, ${i + 1} of ${n}. ${desc}`;
    const swap = () => {
      word.textContent = w; fitWord();
      simg.innerHTML = img === 'matka' ? drawMatka() : img ? `<img src="${img}" alt="">` : drawKulfi(col);
      word.classList.remove('out'); simg.classList.remove('out');
    };
    if (first || reduce) { swap(); first = false; return; }
    word.classList.add('out'); simg.classList.add('out'); setTimeout(swap, 280);
  }
  document.getElementById('mprev').addEventListener('click', () => go(cur - 1));
  document.getElementById('mnext').addEventListener('click', () => go(cur + 1));
  document.querySelectorAll('.cats button').forEach(b => b.addEventListener('click', () => go(ITEMS.findIndex(it => it[0] === b.dataset.cat))));
  document.getElementById('menu').addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
  const stage = document.getElementById('stage'); let sx = null;
  stage.addEventListener('pointerdown', e => { sx = e.clientX; });
  stage.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); });
  addEventListener('resize', () => { layout(); fitWord(); });
  go(2);
  document.querySelectorAll('.sig-link').forEach(a => a.addEventListener('click', () => go(+a.dataset.item)));

  // branches
  const BR = [
    { name: 'The Original Counter', city: 'New Delhi', area: 'Old Delhi', badge: 'Since 1950', addr: '123 Sweet Lane, Chandni Chowk, New Delhi 110006', hours: 'Mon – Sun, 10:00 AM – 11:00 PM', phone: '+91 98765 43210', x: 38, y: 34 },
    { name: 'Connaught Place', city: 'New Delhi', area: 'Central Delhi', addr: '45 Inner Circle, Block B, Connaught Place, New Delhi 110001', hours: 'Mon – Sun, 11:00 AM – 11:00 PM', phone: '+91 98765 43211', x: 54, y: 46 },
    { name: 'Lajpat Nagar', city: 'New Delhi', area: 'South Delhi', addr: '12 Central Market Road, Lajpat Nagar II, New Delhi 110024', hours: 'Mon – Sun, 11:00 AM – 10:30 PM', phone: '+91 98765 43212', x: 62, y: 70 },
    { name: 'Sector 18', city: 'Noida', area: 'Noida', addr: 'Shop 7, Atta Market, Sector 18, Noida 201301', hours: 'Mon – Sun, 11:00 AM – 10:30 PM', phone: '+91 98765 43213', x: 82, y: 58 },
  ];
  const cityEl = document.getElementById('citytabs'), listEl = document.getElementById('branches'), pinsEl = document.getElementById('pins');
  if (cityEl) {
    const cities = ['All', ...new Set(BR.map(b => b.city))];
    let city = 'All', sel = 0;
    const pinSvg = '<svg viewBox="0 0 40 52" aria-hidden="true"><path d="M20 51C20 51 38 31 38 19A18 18 0 0 0 2 19C2 31 20 51 20 51Z" fill="#B5121B" stroke="#FFF1DF" stroke-width="2.5"/><circle cx="20" cy="19" r="7" fill="#FFF1DF"/></svg>';
    cityEl.innerHTML = cities.map(c => `<button type="button" data-city="${c}" aria-pressed="${c === 'All'}">${c}<span>${c === 'All' ? BR.length : BR.filter(b => b.city === c).length}</span></button>`).join('');
    pinsEl.innerHTML = BR.map((b, i) => `<button type="button" class="pin" data-i="${i}" style="left:${b.x}%;top:${b.y}%" aria-label="${b.name}, ${b.area}">${pinSvg}<span class="lbl">${b.name}</span></button>`).join('');
    const ph = t => `<span class="ph">${t}</span>`;
    function render() {
      const show = BR.map((b, i) => [b, i]).filter(([b]) => city === 'All' || b.city === city);
      if (!show.some(([, i]) => i === sel)) sel = show[0][1];
      listEl.innerHTML = show.map(([b, i]) => `<article class="branch${i === sel ? ' on' : ''}" data-i="${i}" tabindex="0" aria-label="${b.name}">
        <div class="b-top"><span class="b-city">${b.area === b.city ? b.city : b.city + ' · ' + b.area}</span>${b.badge ? `<span class="badge">${b.badge}</span>` : ''}</div>
        <h3>${b.name}</h3><p>${b.addr}</p><p class="b-meta"><span>${b.hours}</span><span>${b.phone}</span></p>
        <div class="b-actions"><a href="tel:${b.phone.replace(/\s/g, '')}" class="b-call">Call / WhatsApp</a><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.addr)}" target="_blank" rel="noopener" class="b-dir">Get directions</a></div></article>`).join('');
      pinsEl.querySelectorAll('.pin').forEach(p => { const i = +p.dataset.i; p.classList.toggle('on', i === sel); p.classList.toggle('dim', !show.some(([, j]) => j === i)); });
      listEl.querySelectorAll('.branch').forEach(el => { const pick = () => { sel = +el.dataset.i; render(); }; el.addEventListener('click', e => { if (!e.target.closest('a')) pick(); }); el.addEventListener('keydown', e => { if (e.key === 'Enter') pick(); }); });
    }
    cityEl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { city = b.dataset.city; cityEl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); }));
    pinsEl.querySelectorAll('.pin').forEach(p => p.addEventListener('click', () => { sel = +p.dataset.i; const b = BR[sel]; if (city !== 'All' && b.city !== city) { city = 'All'; cityEl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.city === 'All')); } render(); }));
    render();
  }
})();
