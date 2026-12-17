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


  // ✦ scroll progress va bento kartalarda sichqoncha ortidan yorug'lik
  const pr = document.getElementById('prog');
  if (pr) { const up = () => { const h = document.documentElement.scrollHeight - innerHeight; pr.style.setProperty('--p', h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0); }; up(); addEventListener('scroll', up, { passive: true }); addEventListener('resize', up); }
  if (fine) document.querySelectorAll('.f').forEach(f => f.addEventListener('pointermove', e => { const r = f.getBoundingClientRect(); f.style.setProperty('--mx', (e.clientX - r.left) + 'px'); f.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true }));
  if (reduce) return;

  // 🌐 Fon: Autodesk uslubidagi 3D relyef (wireframe). Sekin to'lqinlanadi, ustidan to'q sariq yorug'lik chizig'i o'tadi,
  // cho'qqilardagi nuqtalar yonadi, sichqoncha bilan kamera sal buriladi. Matn turgan joyda chiziqlar xiralashadi — o'qish oson.
  const cv = document.getElementById('mesh');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, vis = true, run = 0; const t0 = performance.now();
    let COLS = 72, ROWS = 34;
    const size = () => { const d = Math.min(1.5, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); COLS = W < 700 ? 44 : 72; ROWS = W < 700 ? 26 : 34; };
    const hgt = (x, z, t) => Math.sin(x * .42 + t * .35) * .6 + Math.sin(z * .55 - t * .28) * .5 + Math.sin((x * .7 - z * .4) + t * .22) * .45 + Math.cos(x * .18 + z * .23 - t * .15) * .9;
    let mx = 0, my = 0, cx0 = 0, cy0 = 0;
    if (fine) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
    const txt = document.querySelector('.hero .w > div');
    const draw = now => {
      run = 0; if (!vis || document.hidden) return;
      const t = (now - t0) / 1000, dark = root.getAttribute('data-theme') === 'dark', mob = W < 700;
      cx0 += (mx - cx0) * .04; cy0 += (my - cy0) * .04;
      ctx.clearRect(0, 0, W, H);
      const hor = H * (mob ? .56 : .36) + cy0 * 20, f = Math.max(W * .11, H * .09), yaw = cx0 * .35;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const sweep = ((t * .12) % 1.6) - .3;
      const tb = txt && !mob ? txt.getBoundingClientRect() : null, cb = cv.getBoundingClientRect();
      const P = [];
      for (let r = 0; r < ROWS; r++) { const row = []; const zr = 2.4 + r * .5;
        for (let c = 0; c < COLS; c++) {
          const xr = (c - (COLS - 1) / 2) * .5; const x = xr * cosY - zr * sinY * .3, z = zr + xr * sinY * .3;
          const y = hgt(xr, zr, t), s2 = f / z;
          row.push([W * (mob ? .5 : .58) + x * s2, hor + (3.2 - y * .8) * s2, y, r / (ROWS - 1)]);
        } P.push(row); }
      const base = dark ? '244,242,238' : '17,17,19';
      const fadeTxt = (x, y) => { if (!tb) return 1; const lx = tb.right - cb.left + 60, ty = tb.top - cb.top - 20, by = tb.bottom - cb.top + 20; return x < lx && y > ty && y < by ? .25 : 1; };
      ctx.lineWidth = 1;
      for (let r = ROWS - 1; r >= 0; r--) for (let c = 0; c < COLS; c++) {
        const p = P[r][c], depth = p[3], near = 1 - depth;
        const fog = Math.min(1, (1 - depth) * 1.6) * Math.min(1, (depth * ROWS + 1) / 2);
        const lit = Math.max(0, 1 - Math.abs(depth - sweep) * 7);
        const hot = Math.max(0, p[2] - .9);
        const ft = fadeTxt(p[0], p[1]);
        const a = (dark ? .2 : .15) * fog * ft;
        const orange = Math.min(.85, (lit * .5 + hot * .35) * fog * ft);
        ctx.strokeStyle = orange > .04 ? `rgba(255,90,31,${orange + a})` : `rgba(${base},${a + near * .02 * ft})`;
        ctx.beginPath();
        if (c < COLS - 1) { const q = P[r][c + 1]; ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
        if (r < ROWS - 1) { const q = P[r + 1][c]; ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
        ctx.stroke();
        if ((hot > .25 || lit > .6) && (c + r) % 2 === 0) {
          ctx.fillStyle = `rgba(255,${hot > .25 ? 120 : 90},${hot > .25 ? 60 : 31},${Math.min(.9, (hot * .6 + lit * .5) * fog * ft)})`;
          ctx.beginPath(); ctx.arc(p[0], p[1], 1 + near * 1.6, 0, 6.283); ctx.fill();
        }
      }
      run = requestAnimationFrame(draw);
    };
    const kickM = () => { if (!run && vis && !document.hidden) run = requestAnimationFrame(draw); };
    size(); addEventListener('resize', () => { size(); kickM(); });
    new IntersectionObserver(es => { vis = es[0].isIntersecting; kickM(); }).observe(cv);
    document.addEventListener('visibilitychange', kickM);
    requestAnimationFrame(() => cv.classList.add('on')); kickM();
  }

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
