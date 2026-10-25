document.addEventListener('DOMContentLoaded', () => {
    // Fade-in reveal effect for each product card as it scrolls into view
    const cards = document.querySelectorAll('.juna-card');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.15 });

    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(24px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(card);
    });

    // Apply saved language preference on load (defaults to English)
    const savedLang = localStorage.getItem('juna-lang') || 'en';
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

    localStorage.setItem('juna-lang', lang);
}

/**
 * Toggles between English and Arabic and persists the choice
 * so it survives a page refresh.
 */
function toggleLanguage() {
    const current = localStorage.getItem('juna-lang') || 'en';
    const next = current === 'ar' ? 'en' : 'ar';
    applyLanguage(next);
}