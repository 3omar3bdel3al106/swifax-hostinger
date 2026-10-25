document.addEventListener('DOMContentLoaded', () => {
    // Subtle fade-in for the catalog image
    const img = document.querySelector('.pralinee-catalog-img');
    if (img) {
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.7s ease';
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        observer.observe(img);
    }
});