/* 🎬 Ochilish animatsiyasi: bir sessiyada bir marta. Sahifa chizilishidan OLDIN ishlaydi (miltillash bo'lmasin) */
(function () {
  var h = document.documentElement, skip = false;
  try { skip = sessionStorage.getItem('lz_intro') === '1'; sessionStorage.setItem('lz_intro', '1'); } catch (e) {}
  if (skip || matchMedia('(prefers-reduced-motion: reduce)').matches || /bot|crawl|spider|lighthouse/i.test(navigator.userAgent)) h.classList.add('nointro');
  else h.classList.add('intro');
})();
