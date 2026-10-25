document.addEventListener('DOMContentLoaded', () => {
    // Fade-in reveal effect for each product row as it scrolls into view
    const rows = document.querySelectorAll('.molto-row');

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

    // ===================== Language Toggle (English / Arabic) =====================
    const langBtn = document.getElementById('langToggleBtn');
    const langLabel = document.getElementById('langToggleLabel');
    const htmlRoot = document.getElementById('htmlRoot');
    const translatable = document.querySelectorAll('[data-en][data-ar]');

    function applyLanguage(lang) {
        translatable.forEach(el => {
            el.textContent = lang === 'ar' ? el.getAttribute('data-ar') : el.getAttribute('data-en');
        });
        if (lang === 'ar') {
            htmlRoot.setAttribute('lang', 'ar');
            htmlRoot.setAttribute('dir', 'rtl');
            langLabel.textContent = 'English';
        } else {
            htmlRoot.setAttribute('lang', 'en');
            htmlRoot.setAttribute('dir', 'ltr');
            langLabel.textContent = 'العربية';
        }
        localStorage.setItem('moltobella-lang', lang);
    }

    if (langBtn) {
        langBtn.addEventListener('click', () => {
            const current = localStorage.getItem('moltobella-lang') || 'en';
            applyLanguage(current === 'en' ? 'ar' : 'en');
        });
    }

    // تطبيق اللغة المحفوظة عند تحميل الصفحة (تفضل زي ما هي بعد الـ refresh)
    const savedLang = localStorage.getItem('moltobella-lang') || 'en';
    applyLanguage(savedLang);
});