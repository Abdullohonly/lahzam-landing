/* Lahzam landing: silliq animatsiyalar, tungi rejim. Hammasi "harakatni kamaytirish" sozlamasini hurmat qiladi. */
(() => {
  const APP_URL = 'https://app.lahzam.uz';
  for (const a of document.querySelectorAll('[data-app]')) a.href = APP_URL + a.dataset.app;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer:fine)').matches;

  // ✨ sahifa tayyor bo'lgach sarlavha ochiladi
  const ready = () => requestAnimationFrame(() => document.body.classList.add('ready'));
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 700))]) : Promise.resolve()).then(ready);

  // 🌙 tungi rejim
  const tb = document.getElementById('themeBtn');
  const setIcon = () => { const d = root.getAttribute('data-theme') === 'dark'; tb.textContent = d ? '☀️' : '🌙'; tb.setAttribute('aria-label', d ? 'Kunduzgi rejim' : 'Tungi rejim'); document.querySelector('meta[name=theme-color]').content = d ? '#0B0B0C' : '#FAF8F5'; };
  setIcon();
  tb.addEventListener('click', () => { const d = root.getAttribute('data-theme') !== 'dark'; root.setAttribute('data-theme', d ? 'dark' : 'light'); try { localStorage.setItem('lz_land_theme', d ? 'dark' : 'light'); } catch (e) {} setIcon(); });

  // 🧊 navigatsiya scroll'da shishaga aylanadi
  const nav = document.getElementById('nav');
  const onNav = () => nav.classList.toggle('s', scrollY > 30);
  onNav(); addEventListener('scroll', onNav, { passive: true });

  // 👀 scroll bo'yicha paydo bo'lish
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.rv, #chat').forEach(el => io.observe(el));

  // 📝 Kun savoli: so'zlar scroll bilan birma-bir yonadi
  const q = document.getElementById('qbig');
  if (q) {
    q.innerHTML = q.textContent.trim().split(/\s+/).map(w => `<span class="wd">${w}</span> `).join('');
    const ws = [...q.querySelectorAll('.wd')];
    const paint = () => { const r = q.getBoundingClientRect(), vh = innerHeight; const k = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .55))); const n = Math.round(k * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < n)); };
    if (reduce) ws.forEach(w => w.classList.add('on')); else { paint(); addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint); }
  }

  if (reduce) return;

  // 📱 telefon sichqonchaga yumshoq ergashadi va scroll'da ozgina buriladi
  const ph = document.getElementById('phone');
  let tx = -8, ty = 4, cx = -8, cy = 4, raf = 0;
  const tick = () => { cx += (tx - cx) * .08; cy += (ty - cy) * .08; ph.style.setProperty('--ry', cx.toFixed(2) + 'deg'); ph.style.setProperty('--rx', cy.toFixed(2) + 'deg'); raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .02 ? requestAnimationFrame(tick) : 0; };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  if (ph) {
    ph.style.transition = 'none';
    if (fine) addEventListener('pointermove', e => { tx = -8 + (e.clientX / innerWidth - .5) * 16; ty = 4 - (e.clientY / innerHeight - .5) * 10; kick(); }, { passive: true });
    addEventListener('scroll', () => { if (scrollY < innerHeight) { ty = 4 + scrollY / innerHeight * 10; kick(); } }, { passive: true });
  }

  // 🧲 magnit tugmalar (faqat sichqoncha)
  if (fine) document.querySelectorAll('.mag').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
})();
