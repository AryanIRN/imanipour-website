/* Shared foundation: page includes loader + cursor + scroll progress + parallax + magnetic + nav */
(function () {
    async function loadIncludes() {
        const slots = document.querySelectorAll('[data-include]');
        await Promise.all([...slots].map(async (el) => {
            const url = el.dataset.include;
            try {
                const res = await fetch(url + '?t=' + Date.now());
                if (res.ok) el.innerHTML = await res.text();
            } catch (e) { console.error('Include fetch error:', e); }
        }));
    }

    function initNav() {
        const nav       = document.getElementById('site-nav');
        const hamburger = document.getElementById('hamburger');
        const navMenu   = document.getElementById('nav-menu');
        const bars      = hamburger ? hamburger.querySelectorAll('span') : [];
        const currentPath = window.location.pathname.split("/").pop() || "index.html";

        document.querySelectorAll('.nav-link').forEach(link => {
            if (link.getAttribute('href') === currentPath) {
                link.classList.add('text-rich-black', 'font-medium');
            }
        });

        if (hamburger && navMenu) {
            hamburger.addEventListener('click', () => {
                const open = navMenu.classList.toggle('open');
                if (bars[0]) bars[0].style.transform = open ? 'rotate(45deg) translate(5px, 5px)' : '';
                if (bars[1]) bars[1].style.opacity   = open ? '0' : '';
                if (bars[2]) bars[2].style.transform = open ? 'rotate(-45deg) translate(5px, -5px)' : '';
            });
        }
    }

    function initScrollEffects() {
        const nav      = document.getElementById('site-nav');
        const progress = document.getElementById('scroll-progress');
        const onScroll = () => {
            const y = window.scrollY;
            if (nav) nav.classList.toggle('scrolled', y > 40);
            const h = document.documentElement.scrollHeight - window.innerHeight;
            if (progress && h > 0) progress.style.width = (y / h * 100) + '%';

            document.querySelectorAll('[data-parallax]').forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.bottom < 0 || rect.top > window.innerHeight) return;
                const speed = parseFloat(el.dataset.parallax) || 0.15;
                const offset = (rect.top - window.innerHeight / 2) * speed;
                el.style.transform = `translate3d(0, ${offset}px, 0) scale(1.08)`;
            });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    function initCursor() {
        const dot  = document.getElementById('cursor-dot');
        const ring = document.getElementById('cursor-ring');
        if (!dot || !ring) return;
        if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

        let mx = window.innerWidth / 2, my = window.innerHeight / 2;
        let rx = mx, ry = my, dx = mx, dy = my;
        window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
        const loop = () => {
            dx += (mx - dx) * 0.6;
            dy += (my - dy) * 0.6;
            rx += (mx - rx) * 0.18;
            ry += (my - ry) * 0.18;
            dot.style.transform = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
            ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
            requestAnimationFrame(loop);
        };
        loop();

        document.addEventListener('mouseover', e => {
            if (e.target.closest('a, button, [role="button"], summary, label, input[type="range"]')) {
                ring.classList.add('hover');
            } else if (e.target.closest('p, h1, h2, h3, h4, h5, h6, span, li')) {
                ring.classList.add('text');
            }
        });
        document.addEventListener('mouseout', () => ring.classList.remove('hover', 'text'));
        document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
        document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
    }

    function initMagnetic() {
        document.querySelectorAll('.magnetic').forEach(btn => {
            btn.addEventListener('mousemove', e => {
                const r = btn.getBoundingClientRect();
                const x = e.clientX - r.left - r.width / 2;
                const y = e.clientY - r.top - r.height / 2;
                btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
            });
            btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
        });
    }

    function initSwipers() {
        if (typeof Swiper === 'undefined') return;
        if (document.querySelector('.review-swiper')) {
            new Swiper('.review-swiper', {
                loop: true,
                autoplay: { delay: 6000, disableOnInteraction: false },
                pagination: { el: '.swiper-pagination', clickable: true },
                spaceBetween: 32,
                slidesPerView: 1,
                speed: 900,
                breakpoints: { 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }
            });
        }
    }

    window.SiteFoundation = {
        bootstrap: async () => {
            await loadIncludes();
            if (typeof AOS !== 'undefined') {
                AOS.init({ once: true, offset: 80, duration: 1100, easing: 'ease-out-cubic' });
            }
            initNav();
            initScrollEffects();
            initCursor();
            initMagnetic();
            initSwipers();
        }
    };
})();
