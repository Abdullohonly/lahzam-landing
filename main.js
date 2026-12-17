/* Lahzam landing — "Kino": kinematik kirish, scroll bilan harakat. Hammasi "harakatni kamaytirish" sozlamasini hurmat qiladi. */
(() => {
  const APP_URL = 'https://app.lahzam.uz';
  for (const a of document.querySelectorAll('[data-app]')) a.href = APP_URL + a.dataset.app;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ✨ sahifa tayyor bo'lgach sarlavha va telefonlar chiqadi
  const ready = () => requestAnimationFrame(() => document.body.classList.add('ready'));
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 700))]) : Promise.resolve()).then(ready);

  // 👀 scroll'da paydo bo'lish
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  // 📱 Ichida nima bor: chapdagi telefon o'ngdagi bosqichga qarab ekranini almashtiradi
  const scr = [...document.querySelectorAll('#scr img')], steps = [...document.querySelectorAll('.step')];
  const setStep = i => { steps.forEach((s, k) => s.classList.toggle('on', k === i)); scr.forEach((im, k) => im.classList.toggle('on', k === i)); };
  if (steps.length) {
    setStep(0);
    const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(+e.target.dataset.s); }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => so.observe(s));
  }

  // 📝 bayonot: so'zlar scroll bilan birma-bir yonadi
  const st = document.getElementById('stmt'), ws = st ? [...st.querySelectorAll('.wd')] : [];
  const hero = document.getElementById('hero'), gz = document.getElementById('oyinlar');
  // 🔤 Lotin ↔ Кирилл kartasi o'zi almashib turadi
  const sc = document.querySelector('.ui-sc'); if (sc && !reduce) setInterval(() => sc.classList.toggle('flip'), 2600);
  if (reduce) { ws.forEach(w => w.classList.add('on')); return; }

  let tick = false;
  const frame = () => {
    tick = false; const vh = innerHeight;
    // 🎬 hero: telefonlar scroll bilan ko'tariladi va yoyiladi
    if (hero) { const r = hero.getBoundingClientRect(); if (r.bottom > 0) hero.style.setProperty('--s', Math.min(1, Math.max(0, -r.top / (vh * .7))).toFixed(3)); }
    if (st) { const r = st.getBoundingClientRect(); const k = Math.min(1, Math.max(0, (vh * .8 - r.top) / (vh * .6))); const n = Math.round(k * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < n)); }
    // 🧡 Gen Z lentasi: LAHZA yozuvlari qarama-qarshi tomonga suriladi
    if (gz) { const r = gz.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) gz.style.setProperty('--g', ((vh - r.top) / (vh + r.height)).toFixed(3)); }
  };
  const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
  frame(); addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
})();
