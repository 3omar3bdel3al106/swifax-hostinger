document.addEventListener('DOMContentLoaded', () => {
    // Fade-in reveal effect for each product row as it scrolls into view
    const rows = document.querySelectorAll('.velden-row');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.15 });

    rows.forEach(row => {
        row.style.opacity = '0';
        row.style.transform = 'translateY(30px)';
        row.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(row);
    });

    // Apply saved language preference on load (defaults to English)
    const savedLang = localStorage.getItem('velden-lang') || 'en';
    applyLanguage(savedLang);
});

/**
 * Applies the given language ('en' or 'ar') to every element carrying
 * data-en / data-ar attributes, without touching page direction or
 * layout order — only the text content changes.
 */
function applyLanguage(lang) {
    document.querySelectorAll('[data-en]').forEach(el => {
        const text = lang === 'ar' ? el.getAttribute('data-ar') : el.getAttribute('data-en');
        if (text !== null) {
            el.innerHTML = text;
        }
    });

    document.body.classList.toggle('lang-ar', lang === 'ar');

    const btnText = document.getElementById('langBtnText');
    if (btnText) {
        btnText.textContent = lang === 'ar' ? 'English' : 'العربية';
    }

    document.documentElement.setAttribute('lang', lang);

    localStorage.setItem('velden-lang', lang);
}

/**
 * Toggles between English and Arabic and persists the choice
 * so it survives a page refresh.
 */
function toggleLanguage() {
    const current = localStorage.getItem('velden-lang') || 'en';
    const next = current === 'ar' ? 'en' : 'ar';
    applyLanguage(next);
}