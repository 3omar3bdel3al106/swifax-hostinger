(function () {
  var STORAGE_KEY = 'cv-lang';
  var btn = document.getElementById('cv-translate-btn');
  var label = document.getElementById('cv-translate-label');
  var translatable = document.querySelectorAll('[data-en][data-ar]');

  function applyLang(lang) {
    translatable.forEach(function (el) {
      el.textContent = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-ar');
    });
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
    label.textContent = lang === 'en' ? 'AR' : 'EN';
  }

  var savedLang = localStorage.getItem(STORAGE_KEY) || 'ar';
  applyLang(savedLang);

  btn.addEventListener('click', function () {
    var current = localStorage.getItem(STORAGE_KEY) || 'ar';
    var next = current === 'en' ? 'ar' : 'en';
    localStorage.setItem(STORAGE_KEY, next);
    applyLang(next);
  });
})();