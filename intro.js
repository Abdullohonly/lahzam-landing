/* 🎬 Ochilish animatsiyasi: har kirishda (qidiruv botlaridan tashqari). Sahifa chizilishidan OLDIN ishlaydi */
(function () {
  var h = document.documentElement;
  if (/bot|crawl|spider|lighthouse|preview/i.test(navigator.userAgent)) h.classList.add('nointro');
  else h.classList.add('intro');
})();
