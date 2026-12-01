/* ============================================================
   Maison Élan — motion layer (vanilla JS, no libraries)
   Same feel the Framer Motion brief asks for, without React:
   - animates ONLY transform & opacity (GPU-friendly, no layout shift)
   - luxury easing [0.22, 1, 0.36, 1], durations 0.6–0.9s, nothing bouncy
   - full respect for the user's "reduced motion" OS setting
   ============================================================ */

// Shared settings (the vanilla version of src/animations/variants.js)
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'; // soft luxury ease-out
const D_FAST = 0.6;  // s
const D_MED = 0.75; // s
const D_SLOW = 0.9;  // s

// Respect the OS "reduce motion" setting everywhere
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- tiny helpers ---------- */

// Animate an element with a Web Animations API keyframe set
function animate(el, keyframes, options) {
  return el.animate(keyframes, { easing: EASE, fill: 'both', ...options });
}

// Fade-up reveal: from 24px below + transparent → natural position + opaque
function fadeUp(el, delay = 0, duration = D_MED) {
  if (reduced) return; // reduced motion: elements just appear
  animate(el,
    [{ transform: 'translateY(24px)', opacity: 0 },
    { transform: 'translateY(0)', opacity: 1 }],
    { duration, delay: delay * 1000 });
}

/* ============================================================
   1. PAGE LOAD — hero stagger + slow image zoom-out
   ============================================================ */
function initHeroLoad() {
  // Hero content pieces, in the order they should appear
  const pieces = [
    document.querySelector('section[aria-labelledby="hero-heading"] p'), // eyebrow
    document.querySelector('#hero-heading'),                             // h1
    document.querySelector('section[aria-labelledby="hero-heading"] > p.relative'), // sub text
    document.querySelector('section[aria-labelledby="hero-heading"] ul'), // buttons
  ].filter(Boolean);

  // Stagger 0.12s — subtle, refined
  pieces.forEach((el, i) => fadeUp(el, i * 0.12, D_MED));

  // Hero image: slow zoom-out from scale 1.08 → 1 (under 1s total feel)
  const heroImg = document.querySelector('img[fetchpriority="high"]');
  if (heroImg && !reduced) {
    animate(heroImg,
      [{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }],
      { duration: D_SLOW });
  }
}

/* ============================================================
   2. HEADER — slide down + fade on load, subtle shadow on scroll
   (no colors: we only translate the bar; scroll shadow uses the
   existing border, so we skip it to obey "no new styles")
   ============================================================ */
function initHeader() {
  const header = document.querySelector('header');
  if (!header) return;
  if (!reduced) {
    animate(header,
      [{ transform: 'translateY(-100%)', opacity: 0 },
      { transform: 'translateY(0)', opacity: 1 }],
      { duration: D_FAST });
  }
  // Framer's useScroll/useTransform equivalent: a gentle lift when scrolled
  // (transform only — a small negative translate, never layout properties)
  let last = 0;
  window.addEventListener('scroll', () => {
    if (reduced) return;
    const y = window.scrollY;
    // move up to 4px toward the viewport edge as you scroll down — barely there
    const lift = Math.min(4, y * 0.02);
    header.style.transform = `translateY(${-lift}px)`;
    last = y;
  }, { passive: true });
}

/* ============================================================
   3. SCROLL REVEAL — whileInView equivalent for headings, cards,
   offers, testimonials. Stagger 0.08s inside grids.
   ============================================================ */
function initReveal() {
  if (reduced) return; // no reveal animation for reduced-motion users

  const revealTargets = [
    // section headings (h2 blocks' parents)
    ...document.querySelectorAll('#destinations-heading, #featured-hotels-heading, #experience-heading, #offers-heading, #testimonials-heading, #newsletter-heading'),
    // destination cards, hotel cards, offer cards, testimonial cards
    ...document.querySelectorAll('#testimonial-track > article'),
  ];
  // grid stagger: cards inside the destination/hotel/offer grids
  const grids = document.querySelectorAll('main ul.grid');

  // Attach a reveal to each heading/card
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      fadeUp(entry.target, 0, D_MED);
      io.unobserve(entry.target); // animate once only (like viewport={{ once: true }})
    });
  }, { rootMargin: '-80px' }); // same as margin: "-80px"

  revealTargets.forEach((el) => io.observe(el));

  // Grid children get the 0.08s stagger
  grids.forEach((grid) => {
    const kids = [...grid.children];
    if (!kids.length) return;
    const gio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        kids.forEach((kid, i) => fadeUp(kid, i * 0.08, D_MED));
        gio.unobserve(entry.target);
      });
    }, { rootMargin: '-80px' });
    gio.observe(grid);
  });
}

/* ============================================================
   4. SCROLL-DRIVEN EFFECTS
   a) progress bar at the very top (scaleX, accent color class)
   b) parallax on hero + newsletter background images (max 40px)
   ============================================================ */
function initScrollEffects() {
  // --- progress bar: a fixed 3px bar using the existing gold class ---
  if (!document.getElementById('scroll-progress')) {
    const bar = document.createElement('div');
    bar.id = 'scroll-progress';
    // reuse the site's accent color class — no new colors
    bar.className = 'fixed top-0 left-0 z-50 h-[3px] w-full origin-left bg-[#a67c37]';
    bar.style.transform = 'scaleX(0)';
    document.body.prepend(bar);
  }
  const bar = document.getElementById('scroll-progress');
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = `scaleX(${p})`;
  }, { passive: true });

  // --- parallax: image moves up to 40px slower than the page ---
  if (reduced) return; // skip parallax for reduced motion
  const isSmall = window.matchMedia('(max-width: 767px)').matches;
  if (isSmall) return; // disabled on small screens (jank prevention)

  const layers = [
    document.querySelector('img[fetchpriority="high"]'),      // hero bg
    document.querySelector('section[aria-labelledby="newsletter-heading"] > img'), // newsletter bg
  ].filter(Boolean);

  const onScroll = () => {
    layers.forEach((img) => {
      const rect = img.getBoundingClientRect();
      // how far the section has traveled through the viewport (0..1)
      const progress = 1 - (rect.top + rect.height) / (window.innerHeight + rect.height);
      const shift = Math.max(-40, Math.min(40, progress * 40));
      // NOTE: hero already gets its load zoom via WAAPI; parallax adds a
      // translateY on the <img> itself — transform-only, no layout change.
      img.style.translate = `0 ${shift}px`;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ============================================================
   5. HOVER / TAP — cards lift with whileHover, buttons press
   (Framer whileHover/whileTap equivalents via CSS class + JS)
   ============================================================ */
function initHoverTap() {
  if (reduced) return;

  // Hotel/offer/testimonial cards: gentle lift on hover (transform only).
  // The cards already have hover:-translate-y-1; we add a spring-free
  // press effect on tap for tactility.
  document.querySelectorAll('article').forEach((card) => {
    card.addEventListener('pointerdown', () => {
      card.style.transform = 'translateY(-2px)';
    });
    ['pointerup', 'pointerleave'].forEach((ev) =>
      card.addEventListener(ev, () => { card.style.transform = ''; }));
  });

  // Buttons: press down 2% on tap
  document.querySelectorAll('a[class*="bg-"], button[type="submit"]').forEach((btn) => {
    btn.addEventListener('pointerdown', () => { btn.style.transform = 'scale(0.98)'; });
    ['pointerup', 'pointerleave'].forEach((ev) =>
      btn.addEventListener(ev, () => { btn.style.transform = ''; }));
  });
}

/* ============================================================
   6. MOBILE MENU — slide + fade with staggered links
   (works WITH the existing checkbox/JS logic — pure presentation)
   ============================================================ */
function initMenuMotion() {
  const checkbox = document.getElementById('nav-toggle');
  const menu = document.getElementById('mobile-menu');
  if (!checkbox || !menu) return;

  // animate in when the checkbox becomes checked (menu opens)
  checkbox.addEventListener('change', () => {
    if (reduced || !checkbox.checked) return;
    animate(menu,
      [{ transform: 'translateY(-8px)', opacity: 0 },
      { transform: 'translateY(0)', opacity: 1 }],
      { duration: D_FAST });
    // links stagger in
    [...menu.querySelectorAll('li')].forEach((li, i) =>
      fadeUp(li, i * 0.05, D_FAST));
  });
}

/* ============================================================
   7. PAGINATION — cards re-animate with stagger when page changes
   (observes the #hotel-list; the existing JS only toggles `hidden`,
   we watch for those changes and replay the reveal)
   ============================================================ */
function initPaginationMotion() {
  const list = document.getElementById('hotel-list');
  if (!list || reduced) return;

  const observer = new MutationObserver(() => {
    const visible = [...list.querySelectorAll('li:not(.hidden)')];
    visible.forEach((li, i) => {
      li.animate(
        [{ transform: 'translateY(16px)', opacity: 0 },
        { transform: 'translateY(0)', opacity: 1 }],
        { duration: D_MED * 1000, delay: i * 80, easing: EASE });
    });
  });
  // watch class attribute changes on the list's children
  observer.observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
}

/* ============================================================
   8. TESTIMONIALS — slide between cards
   The existing dots logic toggles `hidden`; on mobile we give the
   newly shown card a soft slide-in (transform only).
   ============================================================ */
function initTestimonialMotion() {
  const track = document.getElementById('testimonial-track');
  if (!track || reduced) return;
  const observer = new MutationObserver(() => {
    const visible = track.querySelector('article:not(.hidden)');
    if (visible && window.matchMedia('(max-width: 767px)').matches) {
      visible.animate(
        [{ transform: 'translateX(24px)', opacity: 0 },
        { transform: 'translateX(0)', opacity: 1 }],
        { duration: D_MED * 1000, easing: EASE });
    }
  });
  observer.observe(track, { subtree: true, attributes: true, attributeFilter: ['class'] });
}

/* ============================================================
   Boot everything after the DOM is ready
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initHeroLoad();
  initHeader();
  initReveal();
  initScrollEffects();
  initHoverTap();
  initMenuMotion();
  initPaginationMotion();
  initTestimonialMotion();
});
