document.addEventListener('DOMContentLoaded', () => {

    /* ══════════════════════════════════════════════════════
       1. NAVBAR — scroll shadow + hide on scroll down
       ══════════════════════════════════════════════════════ */
    const nav        = document.querySelector('.main-navbar');
    const toggler     = document.querySelector('.navbar-toggler');
    const collapseEl  = document.querySelector('#navbarNav');
    let lastScrollY   = window.scrollY;

    nav.style.transition = 'transform 0.38s cubic-bezier(0.4,0,0.2,1), box-shadow 0.3s ease';

    window.addEventListener('scroll', () => {
        const current = window.scrollY;
        nav.classList.toggle('scrolled', current > 30);

        lastScrollY = current;
    }, { passive: true });

    /* ── Close mobile menu on outside click ── */
    document.addEventListener('click', e => {
        if (collapseEl?.classList.contains('show') && !nav.contains(e.target)) toggler?.click();
    });

    /* ══════════════════════════════════════════════════════
       2. DROPDOWN — smooth open / close with animation
       ══════════════════════════════════════════════════════ */
    document.querySelectorAll('.dropdown').forEach(dropdown => {
        const menu = dropdown.querySelector('.dropdown-menu');
        if (!menu || window.innerWidth < 992) return;

        let closeTimer;

        function openMenu() {
            clearTimeout(closeTimer);
            menu.style.display   = 'block';
            menu.style.animation = 'fadeDownMenu 0.22s cubic-bezier(0.22,1,0.36,1) forwards';
            menu.style.opacity   = '';
        }

        function closeMenu() {
            closeTimer = setTimeout(() => {
                menu.style.animation = 'fadeUpMenu 0.18s cubic-bezier(0.4,0,0.2,1) forwards';
                menu.addEventListener('animationend', () => {
                    menu.style.display   = '';
                    menu.style.animation = '';
                }, { once: true });
            }, 80);
        }

        dropdown.addEventListener('mouseenter', openMenu);
        dropdown.addEventListener('mouseleave', closeMenu);

        /* prevent Bootstrap's own show/hide on desktop */
        dropdown.addEventListener('show.bs.dropdown',  e => { if (window.innerWidth >= 992) e.preventDefault(); });
        dropdown.addEventListener('hide.bs.dropdown',  e => { if (window.innerWidth >= 992) e.preventDefault(); });
    });

    /* ══════════════════════════════════════════════════════
       3. SCROLL SPY
       ══════════════════════════════════════════════════════ */
    const spySections = [
        { id: 'home',         href: '#home'         },
        { id: 'about',        href: '#about'        },
        { id: 'our-products', href: '#our-products' },
    ];
    const navLinks = document.querySelectorAll('.main-navbar .nav-link');
    const navH     = nav ? nav.offsetHeight + 10 : 80;

    function setActive(href) {
        navLinks.forEach(l => {
            l.classList.remove('active');
            if (l.getAttribute('href') === href) l.classList.add('active');
        });
    }
    function onScroll() {
        if (window.scrollY < 80) { setActive('#home'); return; }
        let current = '#home';
        spySections.forEach(({ id, href }) => {
            const el = document.getElementById(id);
            if (el && el.getBoundingClientRect().top <= navH) current = href;
        });
        setActive(current);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ══════════════════════════════════════════════════════
       4. OUR BRANDS — click-to-center carousel
       ══════════════════════════════════════════════════════ */
    const track    = document.getElementById('sliderTrack');
    const dotsWrap = document.getElementById('dotsContainer');

    if (track) {
        const cards = Array.from(track.querySelectorAll('.product-card'));
        const TOTAL = cards.length;
        let active  = 1; /* start with middle card */

        /* ── تغيير 3: زيادة المسافة بين الكروت ── */
        function offset() {
            return window.innerWidth <= 580 ? 210   /* كان 178 */
                 : window.innerWidth <= 900 ? 275   /* كان 240 */
                 : 365;                             /* كان 308 */
        }

        function trackHeight() {
            const centerCard = cards[active] || cards[1];
            if (centerCard && centerCard.offsetHeight > 0) {
                return centerCard.offsetHeight + 16;
            }
            return window.innerWidth <= 580 ? 380 : window.innerWidth <= 900 ? 440 : 510;
        }

        /* ── Build dots ── */
        let dots = [];
        if (dotsWrap) {
            cards.forEach((_, i) => {
                const d = document.createElement('button');
                d.className = 'dot';
                d.setAttribute('aria-label', `Slide ${i + 1}`);
                d.addEventListener('click', () => goTo(i));
                dotsWrap.appendChild(d);
            });
            dots = [...dotsWrap.querySelectorAll('.dot')];
        }

        /* ── Position every card ── */
        function render() {
            track.style.height = (window.innerWidth <= 580 ? 380 : window.innerWidth <= 900 ? 440 : 510) + 'px';
            const off = offset();

            cards.forEach((card, i) => {
                let diff = i - active;
                if (diff >  Math.floor(TOTAL / 2)) diff -= TOTAL;
                if (diff < -Math.floor(TOTAL / 2)) diff += TOTAL;

                const isCenter = diff === 0;
                card.classList.toggle('is-center', isCenter);
                if (dots[i]) dots[i].classList.toggle('active', isCenter);

                if (isCenter) {
                    card.style.transform     = 'translateX(-50%) scale(1)';
                    card.style.opacity       = '1';
                    card.style.zIndex        = '3';
                    card.style.pointerEvents = 'auto';
                    card.style.boxShadow     =
                        '0 28px 64px rgba(44,26,14,0.22), 0 0 0 2.5px rgba(212,175,55,0.25), inset 0 1px 0 rgba(255,255,255,0.95)';

                } else if (Math.abs(diff) === 1) {
                    const dir = diff > 0 ? 1 : -1;
                    card.style.transform     = `translateX(calc(-50% + ${dir * off}px)) scale(0.86)`;
                    card.style.opacity       = '0.65';
                    card.style.zIndex        = '2';
                    card.style.pointerEvents = 'auto';
                    card.style.boxShadow     = '0 6px 24px rgba(44,26,14,0.08)';

                } else {
                    const dir = diff > 0 ? 1 : -1;
                    card.style.transform     = `translateX(calc(-50% + ${dir * off * 1.8}px)) scale(0.72)`;
                    card.style.opacity       = '0';
                    card.style.zIndex        = '0';
                    card.style.pointerEvents = 'none';
                    card.style.boxShadow     = 'none';
                }
            });
        }

        function fixHeight() {
            const c = cards[active] || cards[1];
            if (c && c.offsetHeight > 0) {
                track.style.height = (c.offsetHeight + 16) + 'px';
            }
        }

        function goTo(i) {
            active = ((i % TOTAL) + TOTAL) % TOTAL;
            render();
            setTimeout(fixHeight, 60);
        }

        /* ── Click side card → bring to center ── */
        cards.forEach((card, i) => {
            card.addEventListener('click', e => {
                if (i !== active) {
                    e.preventDefault();
                    e.stopPropagation();
                    goTo(i);
                }
            });
        });

        /* ── Swipe ── */
        let tx = 0;
        track.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
        track.addEventListener('touchend',   e => {
            const d = tx - e.changedTouches[0].clientX;
            if (Math.abs(d) > 40) goTo(active + (d > 0 ? 1 : -1));
        }, { passive: true });

        /* ── Keyboard ── */
        document.addEventListener('keydown', e => {
            if (e.key === 'ArrowLeft')  goTo(active - 1);
            if (e.key === 'ArrowRight') goTo(active + 1);
        });

        /* ── Resize ── */
        window.addEventListener('resize', render, { passive: true });

        /* ── Entrance ── */
        cards.forEach((card, i) => {
            const diff = i - active;
            card.style.opacity   = '0';
            card.style.transform = diff === 0
                ? 'translateX(-50%) translateY(40px) scale(0.94)'
                : `translateX(calc(-50% + ${(diff > 0 ? 1 : -1) * offset() * 0.6}px)) scale(0.82)`;
        });

        const io = new IntersectionObserver(entries => {
            if (!entries[0].isIntersecting) return;
            render();
            io.disconnect();
        }, { threshold: 0.15 });
        io.observe(track);
    }

    /* ══════════════════════════════════════════════════════
       5. EVENT CARDS — image slider (تغيير 5)
       ══════════════════════════════════════════════════════ */
    document.querySelectorAll('.event-card-img').forEach(cardImg => {
        const slider = cardImg.querySelector('.event-img-slider');
        if (!slider) return;

        const slides = slider.querySelectorAll('.event-img-slide');
        const dots   = cardImg.querySelectorAll('.event-img-dot');
        if (slides.length <= 1) return;

        slider.classList.add('js-ready');
        let current    = 0;
        let autoTimer  = null;

        /* إضافة أزرار السهم ديناميكياً */
        const prevBtn = document.createElement('button');
        const nextBtn = document.createElement('button');
        prevBtn.className = 'event-img-prev';
        nextBtn.className = 'event-img-next';
        prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
        nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
        prevBtn.setAttribute('aria-label', 'Previous image');
        nextBtn.setAttribute('aria-label', 'Next image');
        cardImg.appendChild(prevBtn);
        cardImg.appendChild(nextBtn);

        function goToSlide(n) {
            current = ((n % slides.length) + slides.length) % slides.length;
            slides.forEach((sl, i) => sl.classList.toggle('is-active', i === current));
            dots.forEach((d, i) => d.classList.toggle('active', i === current));
        }

        function startAuto() {
            stopAuto();
            autoTimer = setInterval(() => goToSlide(current + 1), 3500);
        }

        function stopAuto() {
            if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
        }

        /* نقاط */
        dots.forEach((dot, i) => {
            dot.addEventListener('click', e => {
                e.stopPropagation();
                goToSlide(i);
                startAuto();
            });
        });

        /* أسهم */
        prevBtn.addEventListener('click', e => {
            e.stopPropagation();
            goToSlide(current - 1);
            startAuto();
        });
        nextBtn.addEventListener('click', e => {
            e.stopPropagation();
            goToSlide(current + 1);
            startAuto();
        });

        /* swipe على موبايل */
        let touchStartX = 0;
        cardImg.addEventListener('touchstart', e => {
            touchStartX = e.touches[0].clientX;
        }, { passive: true });
        cardImg.addEventListener('touchend', e => {
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 35) {
                goToSlide(current + (diff > 0 ? 1 : -1));
                startAuto();
            }
        }, { passive: true });

        /* وقّف الـ auto-play لما المستخدم يحوّم */
        const parentCard = cardImg.closest('.event-card');
        if (parentCard) {
            parentCard.addEventListener('mouseenter', stopAuto);
            parentCard.addEventListener('mouseleave', startAuto);
        }

        /* ابدأ */
        goToSlide(0);
        startAuto();
    });

    /* ══════════════════════════════════════════════════════
       6. SCROLL REVEAL — elements slide up as they enter
       ══════════════════════════════════════════════════════ */
    const revealTargets = [
        { selector: '.premium-feature-card', delay: 90  },
        { selector: '.about-img-wrapper',    delay: 0   },
        { selector: '.about-body-text',      delay: 120 },
        { selector: '.timeline-item',        delay: 110 },
        { selector: '.event-card',           delay: 100 },
        { selector: '.cert-item',            delay: 85  },
        { selector: '.solution-item',        delay: 80  },
        { selector: '.products-header',      delay: 0   },
        { selector: '.solutions-header',     delay: 0   },
        { selector: '.certifications-header',delay: 0   },
        { selector: '.events-header',        delay: 0   },
        { selector: '.stat-box',             delay: 80  },
    ];

    revealTargets.forEach(({ selector, delay }) => {
        document.querySelectorAll(selector).forEach((el, i) => {
            el.style.opacity   = '0';
            el.style.transform = 'translateY(32px)';
            el.style.transition =
                `opacity 0.65s ease ${i * delay}ms,
                 transform 0.65s cubic-bezier(0.22,1,0.36,1) ${i * delay}ms`;
        });
    });

    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.style.opacity   = '1';
            entry.target.style.transform = 'translateY(0)';
            revealObserver.unobserve(entry.target);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });

    revealTargets.forEach(({ selector }) => {
        document.querySelectorAll(selector).forEach(el => revealObserver.observe(el));
    });

    /* ══════════════════════════════════════════════════════
       7. COUNTER ANIMATION — stats banner numbers
       ══════════════════════════════════════════════════════ */
    function animateCounter(el) {
        const raw    = el.textContent.trim();
        const num    = parseInt(raw.replace(/[^0-9]/g, ''), 10);
        const suffix = raw.replace(/[0-9]/g, '');
        if (!num) return;
        let start   = 0;
        const step  = Math.max(1, Math.floor(num / 60));
        const dur   = 1800;
        const iv    = dur / (num / step);
        const timer = setInterval(() => {
            start += step;
            if (start >= num) { el.textContent = num + suffix; clearInterval(timer); return; }
            el.textContent = start + suffix;
        }, iv);
    }

    const statsObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.querySelectorAll('.stat-number').forEach(animateCounter);
            statsObserver.unobserve(entry.target);
        });
    }, { threshold: 0.4 });

    document.querySelectorAll('.stats-banner').forEach(el => statsObserver.observe(el));

    /* ══════════════════════════════════════════════════════
       8. SMOOTH SCROLL — all internal anchor links
       ══════════════════════════════════════════════════════ */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', e => {
            const target = document.querySelector(anchor.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            const top = target.getBoundingClientRect().top + window.scrollY - (nav?.offsetHeight || 70) - 10;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });

    /* ══════════════════════════════════════════════════════
       9. CURSOR GLOW — gold aura (desktop only)
       ══════════════════════════════════════════════════════ */
    if (window.matchMedia('(pointer: fine)').matches) {
        const glow = document.createElement('div');
        glow.id = 'cursor-glow';
        Object.assign(glow.style, {
            position: 'fixed', width: '380px', height: '380px',
            borderRadius: '50%', pointerEvents: 'none', zIndex: '0',
            background: 'radial-gradient(circle, rgba(212,175,55,0.06) 0%, transparent 70%)',
            transform: 'translate(-50%, -50%)',
            transition: 'left 0.1s linear, top 0.1s linear',
            left: '-999px', top: '-999px',
        });
        document.body.appendChild(glow);
        window.addEventListener('mousemove', e => {
            glow.style.left = e.clientX + 'px';
            glow.style.top  = e.clientY + 'px';
        }, { passive: true });
    }

    /* ══════════════════════════════════════════════════════
       10. HERO PARALLAX — soft background drift on scroll
       ══════════════════════════════════════════════════════ */
    const heroItems = document.querySelectorAll('.carousel-item');
    window.addEventListener('scroll', () => {
        const sy = window.scrollY;
        heroItems.forEach(item => {
            item.style.backgroundPositionY = `calc(50% + ${sy * 0.22}px)`;
        });
    }, { passive: true });

    /* ══════════════════════════════════════════════════════
       11. FEATURE CARDS — ripple on click
       ══════════════════════════════════════════════════════ */
    document.querySelectorAll('.premium-feature-card').forEach(card => {
        card.style.position = 'relative';
        card.style.overflow = 'hidden';
        card.addEventListener('click', e => {
            const ripple = document.createElement('span');
            const rect   = card.getBoundingClientRect();
            const size   = Math.max(rect.width, rect.height);
            Object.assign(ripple.style, {
                position: 'absolute', borderRadius: '50%',
                width: size + 'px', height: size + 'px',
                left: (e.clientX - rect.left - size / 2) + 'px',
                top:  (e.clientY - rect.top  - size / 2) + 'px',
                background: 'rgba(212,175,55,0.18)',
                transform: 'scale(0)', pointerEvents: 'none',
                animation: 'rippleOut 0.55s ease forwards',
            });
            card.appendChild(ripple);
            ripple.addEventListener('animationend', () => ripple.remove());
        });
    });

    /* ══════════════════════════════════════════════════════
       12. EVENT CARDS — subtle 3D tilt on mouse move
       ══════════════════════════════════════════════════════ */
    /* الميلان على اللابتوب بس (اللي عنده ماوس) — على الموبايل بيبوّظ الصور في Safari */
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover) document.querySelectorAll('.event-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transition = 'transform 0.1s ease, box-shadow 0.4s ease';
        });
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const xPct = (e.clientX - rect.left)  / rect.width  - 0.5;
            const yPct = (e.clientY - rect.top)   / rect.height - 0.5;
            card.style.transform =
                `translateY(-4px) rotateY(${xPct * 5}deg) rotateX(${-yPct * 5}deg)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transition = 'transform 0.5s cubic-bezier(0.22,1,0.36,1), box-shadow 0.4s ease';
            card.style.transform  = '';
        });
    });

    /* ══════════════════════════════════════════════════════
       13. TIMELINE ICONS — lift on hover
       ══════════════════════════════════════════════════════ */
    document.querySelectorAll('.timeline-item').forEach(item => {
        const icon = item.querySelector('.timeline-icon');
        if (!icon) return;
        icon.style.transition = 'transform 0.35s cubic-bezier(0.22,1,0.36,1), color 0.3s, border-color 0.3s';
        item.addEventListener('mouseenter', () => { icon.style.transform = 'translateY(-6px) scale(1.08)'; });
        item.addEventListener('mouseleave', () => { icon.style.transform = ''; });
    });

});

/* ── Inject extra keyframes ── */
(function () {
    const s = document.createElement('style');
    s.textContent = `
        @keyframes fadeUpMenu {
            from { opacity: 1; transform: translateY(0);      }
            to   { opacity: 0; transform: translateY(-10px);  }
        }
        @keyframes rippleOut {
            to { transform: scale(2.6); opacity: 0; }
        }
    `;
    document.head.appendChild(s);
})();