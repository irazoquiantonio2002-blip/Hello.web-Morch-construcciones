/* ================================================================
   MORCH CONSTRUCCIONES — MAIN.JS v3
   100% Vanilla JavaScript · Sin librerías externas
   Animaciones premium nivel Big Tech
   ================================================================ */
'use strict';

/* ================================================================
   UTILIDADES
   ================================================================ */
const lerp         = (a, b, t) => a + (b - a) * t;
const clamp        = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeOutExpo  = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
const easeOutBack  = t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ================================================================
   ESTADO GLOBAL
   ================================================================ */
const STATE = {
    menuOpen: false,
    siteReady: false,
    countersStarted: false,
    scrollY: 0,
    mouse: { x: 0, y: 0 },
    parallax: { x: 0, y: 0, tx: 0, ty: 0 },
};

/* ================================================================
   1. LOADER PREMIUM
   ================================================================ */
function initLoader() {
    const loader = document.getElementById('site-loader');
    const bar    = document.getElementById('loader-bar');
    const logo   = document.getElementById('loader-logo');

    if (!loader) { startSite(); return; }

    /* Mostrar logo con delay */
    setTimeout(() => logo && logo.classList.add('visible'), 250);

    /* Animar barra de progreso con rAF */
    const duration  = 1600;
    const startTime = performance.now();

    (function tick(now) {
        const p = Math.min((now - startTime) / duration, 1);
        const e = easeInOutCubic(p);
        if (bar) bar.style.width = (e * 100) + '%';
        if (p < 1) {
            requestAnimationFrame(tick);
        } else {
            setTimeout(hideLoader, 300);
        }
    })(startTime);

    function hideLoader() {
        loader.classList.add('is-hidden');
        setTimeout(() => {
            loader.style.display = 'none';
            startSite();
        }, 780);
    }
}

/* ================================================================
   2. INICIO DEL SITIO (post-loader)
   ================================================================ */
function startSite() {
    STATE.siteReady = true;
    document.body.classList.add('site-ready');
    startHeroEntrance();
    initParticles();
    initMouseParallax();
    initCursorGlow();
    initStatTilt();
}

/* ================================================================
   3. HERO ENTRANCE — Secuencia escalonada premium
   ================================================================ */
function prepareTitleReveal() {
    /* Envolver cada .title-line en .title-inner para mask reveal.
       Si la línea tiene title-accent, moverla al inner para que
       background-clip:text funcione sobre el elemento que tiene el texto */
    document.querySelectorAll('.hero-title .title-line').forEach(line => {
        if (line.querySelector('.title-inner')) return; /* ya procesado */

        const inner = document.createElement('span');
        inner.className = 'title-inner';

        /* Mover title-accent al inner (evita que -webkit-text-fill-color:transparent
           se aplique al padre sin texto directo y deje la línea invisible) */
        if (line.classList.contains('title-accent')) {
            inner.classList.add('title-accent');
            line.classList.remove('title-accent');
        }

        inner.innerHTML = line.innerHTML;
        line.innerHTML  = '';
        line.appendChild(inner);
    });
}

function startHeroEntrance() {
    const badge     = document.getElementById('hero-badge');
    const subtitle  = document.getElementById('hero-subtitle');
    const buttons   = document.getElementById('hero-buttons');
    const statsWrap = document.getElementById('hero-stats');
    const statCards = document.querySelectorAll('.stat-card');
    const inners    = document.querySelectorAll('.hero-title .title-inner');
    const orbs      = document.querySelectorAll('.orb');
    const scrollInd = document.querySelector('.scroll-indicator');
    const canvas    = document.getElementById('hero-canvas');

    /* Orbs — entran primero para crear ambiente */
    orbs.forEach((orb, i) => setTimeout(() => orb.classList.add('visible'), i * 300));

    /* Canvas fade in */
    if (canvas) setTimeout(() => canvas.classList.add('active'), 600);

    /* Título mask reveal — CSS transitions, activadas por clase */
    inners.forEach((inner, i) => setTimeout(() => inner.classList.add('visible'), 200 + i * 160));

    /* Badge */
    setTimeout(() => reveal(badge), 280);

    /* Subtítulo */
    setTimeout(() => reveal(subtitle), 780);

    /* Botones */
    setTimeout(() => reveal(buttons), 960);

    /* Stats wrapper */
    setTimeout(() => reveal(statsWrap), 1100);

    /* Stat cards con stagger tipo spring */
    setTimeout(() => {
        statCards.forEach((card, i) => {
            setTimeout(() => {
                card.style.opacity   = '1';
                card.style.transform = 'translateY(0) scale(1)';
            }, i * 130);
        });
        /* Contadores arrancan junto con las stats */
        initCounters();
    }, 1200);

    /* Scroll indicator */
    setTimeout(() => scrollInd && scrollInd.classList.add('visible'), 2000);
}

/* Aplica la revelación de un elemento (maneja both CSS transition y animation) */
function reveal(el) {
    if (!el) return;
    /* Cancelar la animación CSS fallback para que no interfiera */
    el.style.animation = 'none';
    el.style.opacity   = '1';
    el.style.transform = 'translateY(0)';
}

/* ================================================================
   4. CANVAS — Sistema de partículas flotantes
   ================================================================ */
function initParticles() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let W, H, particles = [], rafId;

    function resize() {
        W = canvas.width  = canvas.offsetWidth;
        H = canvas.height = canvas.offsetHeight;
    }

    /* Clase Partícula */
    function Particle(isInitial) {
        this.reset(isInitial);
    }

    Particle.prototype.reset = function(initial) {
        this.x    = Math.random() * W;
        this.y    = initial ? Math.random() * H : H + 10;
        this.vx   = (Math.random() - 0.5) * 0.22;
        this.vy   = -(Math.random() * 0.38 + 0.12);
        this.r    = Math.random() * 1.6 + 0.3;
        this.maxO = Math.random() * 0.32 + 0.07;
        this.o    = initial ? this.maxO * Math.random() : 0;
        this.life = initial ? Math.floor(Math.random() * 150) : 0;
        this.maxL = Math.floor(Math.random() * 220 + 110);
    };

    Particle.prototype.update = function() {
        this.x += this.vx;
        this.y += this.vy;
        this.life++;
        const p = this.life / this.maxL;
        if      (p < 0.15) this.o = (p / 0.15) * this.maxO;
        else if (p > 0.72) this.o = ((1 - p) / 0.28) * this.maxO;
        else               this.o = this.maxO;
        if (this.life >= this.maxL || this.y < -10) this.reset(false);
    };

    Particle.prototype.draw = function() {
        ctx.save();
        ctx.globalAlpha = this.o;
        ctx.fillStyle   = '#fff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    function spawn(count) {
        particles = Array.from({ length: count }, (_, i) => new Particle(i < count * 0.7));
    }

    function tick() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        rafId = requestAnimationFrame(tick);
    }

    /* Resize observer */
    if (window.ResizeObserver) {
        new ResizeObserver(() => { resize(); spawn(72); }).observe(canvas.parentElement);
    } else {
        window.addEventListener('resize', () => { resize(); spawn(72); });
    }

    resize();
    spawn(72);
    tick();

    /* Pausar cuando el hero no es visible */
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) { if (!rafId) tick(); }
            else { cancelAnimationFrame(rafId); rafId = null; }
        }, { threshold: 0 }).observe(canvas.parentElement);
    }
}

/* ================================================================
   5. PARALLAX — Movimiento suave con el mouse (rAF)
   ================================================================ */
function initMouseParallax() {
    const hero   = document.querySelector('.hero');
    const bg     = document.querySelector('.hero-bg-img');
    const orbs   = document.querySelectorAll('.orb');
    if (!hero || !bg) return;

    const { parallax } = STATE;
    let active = false;

    hero.addEventListener('mousemove', e => {
        const r  = hero.getBoundingClientRect();
        parallax.tx = (e.clientX - r.left - r.width  / 2) / (r.width  / 2) * 18;
        parallax.ty = (e.clientY - r.top  - r.height / 2) / (r.height / 2) * 12;
        STATE.mouse.x = e.clientX - r.left;
        STATE.mouse.y = e.clientY - r.top;
        active = true;
    }, { passive: true });

    hero.addEventListener('mouseleave', () => {
        parallax.tx = 0;
        parallax.ty = 0;
        active = false;
    });

    (function tick() {
        parallax.x = lerp(parallax.x, parallax.tx, 0.055);
        parallax.y = lerp(parallax.y, parallax.ty, 0.055);

        bg.style.transform = `scale(1.10) translate(${parallax.x * 0.42}px,${parallax.y * 0.42}px)`;

        orbs.forEach((orb, i) => {
            const f = 0.18 + i * 0.11;
            orb.style.transform = `translate(${parallax.x * f}px,${parallax.y * f}px)`;
        });

        requestAnimationFrame(tick);
    })();
}

/* ================================================================
   6. CURSOR GLOW
   ================================================================ */
function initCursorGlow() {
    const glow = document.getElementById('cursor-glow');
    const hero  = document.querySelector('.hero');
    if (!glow || !hero) return;

    let gx = 0, gy = 0, tx = 0, ty = 0, on = false;

    hero.addEventListener('mousemove', e => {
        const r = hero.getBoundingClientRect();
        tx = e.clientX - r.left;
        ty = e.clientY - r.top;
        if (!on) { glow.style.opacity = '1'; on = true; }
    }, { passive: true });

    hero.addEventListener('mouseleave', () => {
        glow.style.opacity = '0';
        on = false;
    });

    (function tick() {
        gx = lerp(gx, tx, 0.08);
        gy = lerp(gy, ty, 0.08);
        glow.style.left = gx + 'px';
        glow.style.top  = gy + 'px';
        requestAnimationFrame(tick);
    })();
}

/* ================================================================
   7. 3D TILT — Stat Cards (perspectiva en hover)
   ================================================================ */
function initStatTilt() {
    document.querySelectorAll('.stat-card').forEach(card => {
        let rx = 0, ry = 0, trx = 0, try_ = 0, rafId = null;

        function tick() {
            rx  = lerp(rx,  trx,  0.10);
            ry  = lerp(ry,  try_, 0.10);
            card.style.transform = `perspective(420px) rotateX(${ry}deg) rotateY(${rx}deg) translateY(0) scale(1)`;
            rafId = requestAnimationFrame(tick);
        }

        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            trx  =  (e.clientX - r.left  - r.width  / 2) / (r.width  / 2) * 12;
            try_ = -(e.clientY - r.top   - r.height / 2) / (r.height / 2) *  8;
            if (!rafId) tick();
        });

        card.addEventListener('mouseleave', () => {
            trx = 0; try_ = 0;
            setTimeout(() => {
                cancelAnimationFrame(rafId); rafId = null;
                card.style.transform = '';
            }, 500);
        });
    });
}

/* ================================================================
   8. CONTADORES ANIMADOS — Vanilla rAF con easing
   ================================================================ */
function initCounters() {
    if (STATE.countersStarted) return;
    STATE.countersStarted = true;

    document.querySelectorAll('.stat-number[data-count]').forEach(el => {
        const target = parseInt(el.dataset.count, 10);
        const dur    = 2200;
        const t0     = performance.now();

        (function tick(now) {
            const progress = Math.min((now - t0) / dur, 1);
            el.textContent  = Math.round(easeOutExpo(progress) * target);
            if (progress < 1) requestAnimationFrame(tick);
        })(t0);
    });
}

/* ================================================================
   9. NAVBAR — Sticky + scroll activo + menú móvil
   ================================================================ */
function initNavbar() {
    const header   = document.getElementById('site-header');
    const toggle   = document.getElementById('menu-toggle');
    const navMenu  = document.getElementById('nav-menu');
    const overlay  = document.getElementById('mobile-overlay');
    const navLinks = document.querySelectorAll('.nav-link');

    const openMenu = () => {
        STATE.menuOpen = true;
        navMenu.classList.add('is-open');
        toggle.classList.add('is-open');
        overlay.classList.add('is-visible');
        toggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    };

    const closeMenu = () => {
        STATE.menuOpen = false;
        navMenu.classList.remove('is-open');
        toggle.classList.remove('is-open');
        overlay.classList.remove('is-visible');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    };

    toggle?.addEventListener('click', () => STATE.menuOpen ? closeMenu() : openMenu());
    overlay?.addEventListener('click', closeMenu);
    navLinks.forEach(l => l.addEventListener('click', closeMenu));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && STATE.menuOpen) closeMenu(); });

    window.addEventListener('scroll', () => {
        STATE.scrollY = window.scrollY;
        header.classList.toggle('scrolled', STATE.scrollY > 60);

        /* Active link */
        let current = '';
        document.querySelectorAll('section[id]').forEach(s => {
            if (STATE.scrollY >= s.offsetTop - 110) current = s.id;
        });
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${current}`));
    }, { passive: true });
}

/* ================================================================
   10. SCROLL ANIMATIONS — Vanilla JS con IntersectionObserver
   ================================================================ */

/* Función reutilizable: revela elementos con stagger */
function staggerReveal(elements, { delay = 0, step = 105, dur = 660, ease = 'cubic-bezier(0.16,1,0.3,1)' } = {}) {
    elements.forEach((el, i) => {
        const d = delay + i * step;
        el.style.transition = `opacity ${dur}ms ${ease} ${d}ms, transform ${dur}ms ${ease} ${d}ms`;
        /* Force reflow para que la transición se dispare */
        void el.offsetHeight;
        el.style.opacity   = '1';
        el.style.transform = 'translateY(0) scale(1)';
    });
}

function initScrollAnimations() {
    const groups = document.querySelectorAll('.animate-stagger');
    if (!('IntersectionObserver' in window)) {
        groups.forEach(g => g.classList.add('is-visible'));
        return;
    }

    const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const children = Array.from(entry.target.children);
            entry.target.classList.remove('js-ready');
            staggerReveal(children);
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.10, rootMargin: '0px 0px -40px 0px' });

    groups.forEach(g => { g.classList.add('js-ready'); obs.observe(g); });
}

function initSectionHeaders() {
    if (!('IntersectionObserver' in window)) return;

    const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const els = ['.section-tag', '.section-title-text', '.section-divider', '.section-desc']
                .map(s => entry.target.querySelector(s)).filter(Boolean);
            staggerReveal(els, { step: 80, delay: 0 });
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.25 });

    document.querySelectorAll('.section-header').forEach(h => obs.observe(h));
}

function initBenefitItems() {
    const items = document.querySelectorAll('.benefit-item');
    if (!items.length || !('IntersectionObserver' in window)) return;

    /* Pre-ocultar vía JS (sin JS quedan visibles) */
    items.forEach(el => { el.style.opacity = '0'; el.style.transform = 'translateY(32px)'; });

    const section = document.querySelector('#beneficios');
    if (!section) return;

    new IntersectionObserver((entries, obs) => {
        if (!entries[0].isIntersecting) return;
        staggerReveal(Array.from(items), { step: 80 });
        obs.disconnect();
    }, { threshold: 0.10 }).observe(section);
}

function initProcessAnimation() {
    const steps = document.querySelectorAll('.process-step');
    if (!steps.length || !('IntersectionObserver' in window)) return;

    steps.forEach(el => { el.style.opacity = '0'; el.style.transform = 'translateX(28px)'; });

    const container = document.querySelector('.process-timeline');
    if (!container) return;

    new IntersectionObserver((entries, obs) => {
        if (!entries[0].isIntersecting) return;
        steps.forEach((el, i) => {
            setTimeout(() => {
                el.style.transition = 'opacity 620ms cubic-bezier(0.16,1,0.3,1), transform 620ms cubic-bezier(0.16,1,0.3,1)';
                el.style.opacity   = '1';
                el.style.transform = 'translateX(0)';
            }, i * 140);
        });
        obs.disconnect();
    }, { threshold: 0.10 }).observe(container);
}

function initPromiseSection() {
    const inner = document.querySelector('.promise-inner');
    if (!inner || !('IntersectionObserver' in window)) return;

    new IntersectionObserver((entries, obs) => {
        if (!entries[0].isIntersecting) return;
        staggerReveal(Array.from(inner.children), { step: 100 });
        obs.disconnect();
    }, { threshold: 0.20 }).observe(inner);
}

/* ================================================================
   11. GALERÍA — 3D hover
   ================================================================ */
function initGallery3D() {
    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('mousemove', e => {
            const r = item.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width  - 0.5;
            const y = (e.clientY - r.top)  / r.height - 0.5;
            item.style.transform = `perspective(600px) rotateY(${x * 6}deg) rotateX(${-y * 4}deg) scale(1.025)`;
            item.style.transition = 'transform 0.1s ease';
        });
        item.addEventListener('mouseleave', () => {
            item.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1)';
            item.style.transform  = '';
        });
    });
}

/* ================================================================
   12. SERVICE CARDS — Icon wobble premium
   ================================================================ */
function initServiceCards() {
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            const icon = card.querySelector('.service-icon-wrap');
            if (!icon) return;
            const t0 = performance.now();
            (function wobble(now) {
                const t = (now - t0) / 480;
                if (t >= 1) { icon.style.transform = ''; return; }
                icon.style.transform = `rotate(${Math.sin(t * Math.PI * 4) * 9 * (1 - t)}deg)`;
                requestAnimationFrame(wobble);
            })(t0);
        });
    });
}

/* ================================================================
   13. FORMULARIO DE CONTACTO
   ================================================================ */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        const name    = form.querySelector('#name')?.value.trim();
        const phone   = form.querySelector('#phone')?.value.trim();
        const service = form.querySelector('#service')?.value;
        const message = form.querySelector('#message')?.value.trim();

        if (!name || !phone || !service || !message) {
            shakeEl(form);
            form.querySelectorAll('[required]').forEach(f => {
                if (!f.value.trim() || (f.tagName === 'SELECT' && !f.value)) {
                    f.style.borderColor = 'var(--red)';
                    f.style.background  = 'rgba(192,57,43,0.05)';
                    f.addEventListener('input', () => { f.style.borderColor = ''; f.style.background = ''; }, { once: true });
                }
            });
            return;
        }

        const text = encodeURIComponent(`Hola MORCH 👋\n\n*Nombre:* ${name}\n*Teléfono:* ${phone}\n*Servicio:* ${service}\n\n*Mensaje:*\n${message}`);
        window.open(`https://wa.me/5217451061189?text=${text}`, '_blank', 'noopener,noreferrer');

        const btn = form.querySelector('button[type="submit"]');
        const orig = btn.innerHTML;
        btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> ¡Enviado con éxito!';
        btn.style.background = 'linear-gradient(135deg,#27AE60,#1E8449)';
        setTimeout(() => { btn.innerHTML = orig; btn.style.background = ''; form.reset(); }, 3500);
    });
}

function shakeEl(el) {
    const seq = [0, -8, 8, -6, 6, -3, 3, 0];
    let i = 0;
    const id = setInterval(() => {
        el.style.transform = `translateX(${seq[i]}px)`;
        if (++i >= seq.length) { clearInterval(id); el.style.transform = ''; }
    }, 55);
}

/* ================================================================
   14. SMOOTH SCROLL
   ================================================================ */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const href = a.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
        });
    });
}

/* ================================================================
   15. WHATSAPP FLOAT
   ================================================================ */
function initWhatsAppPulse() {
    const wa = document.querySelector('.whatsapp-float');
    if (!wa) return;
    let timer;
    window.addEventListener('scroll', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            wa.style.transition = 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)';
            wa.style.transform  = 'scale(1.18)';
            setTimeout(() => { wa.style.transform = ''; }, 450);
        }, 1400);
    }, { passive: true });
}

/* ================================================================
   16. FALLBACK — Garantía de visibilidad a los 4.5s
   ================================================================ */
function initVisibilityFallback() {
    setTimeout(() => {
        /* Grupos stagger */
        document.querySelectorAll('.animate-stagger.js-ready').forEach(g => {
            g.classList.remove('js-ready');
            staggerReveal(Array.from(g.children));
        });
        /* Benefit items y process steps */
        document.querySelectorAll('.benefit-item, .process-step').forEach(el => {
            if (parseFloat(getComputedStyle(el).opacity) < 0.5) {
                el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                el.style.opacity    = '1';
                el.style.transform  = 'none';
            }
        });
        /* Hero elements */
        const heroEls = ['#hero-badge', '#hero-subtitle', '#hero-buttons', '#hero-stats'];
        heroEls.forEach(sel => {
            const el = document.querySelector(sel);
            if (el && parseFloat(getComputedStyle(el).opacity) < 0.5) {
                el.style.animation  = 'none';
                el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                el.style.opacity    = '1';
                el.style.transform  = 'none';
            }
        });
        /* Title inners */
        document.querySelectorAll('.title-inner:not(.visible)').forEach(el => el.classList.add('visible'));
        /* Stat cards */
        document.querySelectorAll('.stat-card').forEach(c => {
            c.style.opacity   = '1';
            c.style.transform = '';
        });
        if (!STATE.countersStarted) initCounters();
    }, 4500);
}

/* ================================================================
   17. INIT PRINCIPAL
   ================================================================ */
function init() {
    /* Preparar DOM para efectos */
    prepareTitleReveal();

    /* Loader → startSite() → startHeroEntrance() */
    initLoader();

    /* Independientes del loader */
    initNavbar();
    initSmoothScroll();
    initContactForm();
    initGallery3D();
    initServiceCards();
    initWhatsAppPulse();
    initVisibilityFallback();

    /* Scroll-driven animations */
    initScrollAnimations();
    initSectionHeaders();
    initBenefitItems();
    initProcessAnimation();
    initPromiseSection();
}

/* ================================================================
   ARRANQUE
   ================================================================ */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
