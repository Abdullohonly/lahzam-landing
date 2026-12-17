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

  // 🌐 3D sim to'r: perspektivadagi tekislik, nuqtalar balandligi to'lqin bilan o'zgaradi; cho'qqilar to'q sariq
  const cv = document.getElementById('mesh');
  // 🎉 Konfetti varianti: yumshoq tushib turuvchi rangli qog'ozchalar (brend ranglari), sichqonchadan sal qochadi
  if (cv && cv.getContext && (cv.dataset.bg === 'konfetti' || /[?&]bg=konfetti/.test(location.search))) {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, vis = true, run = 0, last = performance.now();
    const COL = ['#FF5A1F', '#FFB347', '#E8457A', '#7AA7FF', '#5EE6A8', '#F5C04A', '#C4B5FD'];
    const N = innerWidth < 700 ? 46 : 110; let P = [];
    const size = () => { const d = Math.min(1.5, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const mk = y => ({ x: Math.random() * W, y: y ?? Math.random() * H, w: 6 + Math.random() * 8, h: 3 + Math.random() * 5, c: COL[Math.random() * COL.length | 0],
      vy: 14 + Math.random() * 26, sw: Math.random() * 6.28, sp: .6 + Math.random() * 1.4, r: Math.random() * 6.28, vr: (Math.random() - .5) * 2.4, round: Math.random() < .28 });
    let mx = -999, my = -999; if (fine) addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; }, { passive: true });
    const draw = now => {
      run = 0; if (!vis || document.hidden) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now; ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.sw += dt * p.sp; p.y += p.vy * dt; p.x += Math.sin(p.sw) * 18 * dt; p.r += p.vr * dt;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy; if (d2 < 9000) { const k = (9000 - d2) / 9000 * 90 * dt; p.x += dx / Math.sqrt(d2 + 1) * k * 3; p.y += dy / Math.sqrt(d2 + 1) * k; }
        if (p.y > H + 20) Object.assign(p, mk(-20));
        const flip = Math.cos(p.sw * 2.2); // aylanib tushayotgandek: eni torayib-kengayadi
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.max(.15, Math.abs(flip))); ctx.globalAlpha = .55 + .35 * Math.abs(flip); ctx.fillStyle = p.c;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.h, 0, 6.28); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      run = requestAnimationFrame(draw);
    };
    const kickK = () => { if (!run && vis && !document.hidden) { last = performance.now(); run = requestAnimationFrame(draw); } };
    size(); P = Array.from({ length: N }, () => mk()); addEventListener('resize', () => { size(); kickK(); });
    new IntersectionObserver(es => { vis = es[0].isIntersecting; kickK(); }).observe(cv);
    document.addEventListener('visibilitychange', kickK);
    requestAnimationFrame(() => cv.classList.add('on')); kickK();
  } else if (cv && cv.getContext) {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, DPR = 1, vis = true, run = 0, t0 = performance.now();
    const COLS = 64, ROWS = 30;
    const size = () => { DPR = Math.min(1.5, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); };
    const wave = (x, z, t) => Math.sin(x * .55 + t * .6) * .55 + Math.sin(z * .7 - t * .45) * .45 + Math.sin((x + z) * .35 + t * .3) * .6;
    let mx = 0, my = 0;
    if (fine) addEventListener('pointermove', e => { mx = (e.clientX / innerWidth - .5); my = (e.clientY / innerHeight - .5); }, { passive: true });
    const draw = now => {
      run = 0; if (!vis || document.hidden) return;
      const t = (now - t0) / 1000, dark = root.getAttribute('data-theme') === 'dark';
      ctx.clearRect(0, 0, W, H);
      const cx = W * (.62 + mx * .04), hor = H * (.46 + my * .03), f = Math.min(W, H) * 1.15;
      const P = [];
      for (let r = 0; r < ROWS; r++) { const row = []; const z = 1.6 + r * .36;
        for (let c = 0; c < COLS; c++) { const x = (c - (COLS - 1) / 2) * .4; const y = wave(x, z, t);
          const s = f / (z * 2.2); row.push([cx + x * s, hor + (1.25 - y * .32) * s, y, z]); }
        P.push(row); }
      ctx.lineWidth = 1;
      const base = dark ? '244,242,238' : '17,17,19';
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const p = P[r][c], fade = Math.max(0, 1 - r / ROWS) * Math.min(1, (r + 1) / 4), a = fade * (dark ? .13 : .09);
        const hot = Math.max(0, p[2] - .55); // cho'qqi → to'q sariq
        ctx.strokeStyle = hot > 0 ? `rgba(255,90,31,${Math.min(.55, a * 2.2 + hot * .38 * fade)})` : `rgba(${base},${a})`;
        ctx.beginPath();
        if (c < COLS - 1) { const q = P[r][c + 1]; ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
        if (r < ROWS - 1) { const q = P[r + 1][c]; ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
        ctx.stroke();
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
