document.addEventListener('DOMContentLoaded', () => {
    // Fade-in reveal for benefit items
    const items = document.querySelectorAll('.benefit-item');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, i * 100);
            }
        });
    }, { threshold: 0.2 });

    items.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(item);
    });

    // Apply saved language preference on load (defaults to English)
    const savedLang = localStorage.getItem('services-lang') || 'en';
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

    localStorage.setItem('services-lang', lang);
}

/**
 * Toggles between English and Arabic and persists the choice
 * so it survives a page refresh.
 */
function toggleLanguage() {
    const current = localStorage.getItem('services-lang') || 'en';
    const next = current === 'ar' ? 'en' : 'ar';
    applyLanguage(next);
}