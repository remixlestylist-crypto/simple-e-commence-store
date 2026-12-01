// Maison Élan — testimonial pagination dots
// Clicking a dot highlights the matching testimonial card and updates the dots.

document.querySelectorAll('nav[aria-label="Testimonial navigation"] button').forEach((dot, index) => {
    dot.addEventListener('click', () => {
        const cards = document.querySelectorAll('section[aria-label="Guest testimonials"] article');

        // update dot states (no color change — we toggle between the two classes already on the page)
        document.querySelectorAll('nav[aria-label="Testimonial navigation"] button').forEach((d) => {
            d.classList.toggle('bg-[#a67c37]', d === dot);
            d.classList.toggle('bg-stone-300', d !== dot);
            d.setAttribute('aria-pressed', d === dot ? 'true' : 'false');
        });

        // highlight the selected testimonial card
        cards.forEach((card, i) => {
            const active = i === index;
            card.classList.toggle('border-[#a67c37]', active);
            card.classList.toggle('shadow-md', active);
            card.classList.toggle('border-stone-200', !active);
            card.classList.toggle('shadow-sm', !active);
        });
    });
});
/* ============================================================
   HOTELS PAGE — PAGINATION
   Shows perPage hotel cards at a time, generates the page
   number buttons from the card count, and keeps the current
   page in the URL (?page=2) so refreshing keeps your place.
   ============================================================ */

// How many hotel cards to show per page. Change this number any time.
const perPage = 5;

// These are the classes ALREADY used in hotels.html — copied, not invented.
const ACTIVE_CLASSES = 'flex h-10 w-10 items-center justify-center bg-[#9c742f] text-sm font-semibold text-white';
const INACTIVE_CLASSES = 'flex h-10 w-10 items-center justify-center border border-stone-200 text-sm text-stone-600 transition hover:border-[#9c742f] hover:text-[#9c742f]';
const DISABLED_CLASSES = ' opacity-40 cursor-not-allowed pointer-events-none';

function initHotelPagination() {
    const list = document.getElementById('hotel-list');
    const nav = document.getElementById('pagination');
    if (!list || !nav) return; // not on the hotels page — do nothing

    // All hotel cards (li.hotel-card inside the results list)
    const cards = Array.from(list.querySelectorAll(':scope > li.hotel-card'));
    const totalPages = Math.ceil(cards.length / perPage);

    // Bonus-ready: `cards` here can later be replaced by the subset
    // that matches your sidebar filters, e.g. filterCards() result.

    // Fewer cards than one page → show everything, hide the pagination bar.
    if (totalPages <= 1) {
        cards.forEach((c) => (c.style.display = ''));
        nav.classList.add('hidden');
        return;
    }

    // --- Build the page number buttons into the <ul> ---
    const ul = nav.querySelector('ul');
    ul.querySelectorAll('[data-page]').forEach((el) => el.remove());

    const prevBtn = nav.querySelector('[data-prev]');
    const nextBtn = nav.querySelector('[data-next]');

    for (let n = 1; n <= totalPages; n++) {
        const li = document.createElement('li');
        li.dataset.page = n;
        li.innerHTML =
            '<button type="button" aria-label="Go to page ' + n + '" class="' +
            (n === 1 ? ACTIVE_CLASSES : INACTIVE_CLASSES) + '">' + n + '</button>';
        li.querySelector('button').addEventListener('click', () => goToPage(n));
        // Insert before the Next <li> so order is: Previous, 1..N, Next
        ul.insertBefore(li, nextBtn.closest('li'));
    }

    // --- Show only the cards for the requested page ---
    function render(page) {
        cards.forEach((card, i) => {
            // Card belongs to this page if its index falls in the page's slice
            const show = i >= (page - 1) * perPage && i < page * perPage;
            // 'hidden' is Tailwind's standard display:none utility
            card.classList.toggle('hidden', !show);
        });

        // Highlight the active number (swap the two existing class sets)
        ul.querySelectorAll('[data-page] button').forEach((btn) => {
            const n = Number(btn.textContent);
            const isActive = n === page;
            btn.className = isActive ? ACTIVE_CLASSES : INACTIVE_CLASSES;
            // aria-current="page" only on the active number (accessibility)
            if (isActive) btn.setAttribute('aria-current', 'page');
            else btn.removeAttribute('aria-current');
        });

        // Previous disabled on page 1, Next disabled on the last page.
        // Disabled look = reduced opacity + no pointer cursor (fits the design).
        prevBtn.disabled = page === 1;
        prevBtn.className =
            'flex h-10 items-center gap-1 border border-stone-200 px-4 text-sm text-stone-600 transition hover:border-[#9c742f] hover:text-[#9c742f]' +
            (page === 1 ? DISABLED_CLASSES : '');
        nextBtn.disabled = page === totalPages;
        nextBtn.className =
            'flex h-10 items-center gap-1 border border-stone-200 px-4 text-sm text-stone-600 transition hover:border-[#9c742f] hover:text-[#9c742f]' +
            (page === totalPages ? DISABLED_CLASSES : '');
    }

    // --- Change page: update URL (?page=2), render, scroll up smoothly ---
    function goToPage(page) {
        page = Math.min(Math.max(1, page), totalPages); // clamp to valid range
        // Put the page in the URL so refresh / share keeps the same page
        const url = new URL(window.location.href);
        url.searchParams.set('page', page);
        window.history.replaceState(null, '', url);
        render(page);
        // Scroll smoothly back to the top of the hotel list
        list.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    prevBtn.addEventListener('click', () => {
        const current = Number(new URLSearchParams(window.location.search).get('page') || 1);
        goToPage(current - 1);
    });
    nextBtn.addEventListener('click', () => {
        const current = Number(new URLSearchParams(window.location.search).get('page') || 1);
        goToPage(current + 1);
    });

    // --- On load: read ?page= from the URL (default 1) ---
    const startPage = Math.min(Math.max(1, Number(new URLSearchParams(window.location.search).get('page') || 1)), totalPages);
    render(startPage);
}

// Run once the page is ready (script is loaded with defer)
document.addEventListener('DOMContentLoaded', () => {
    initHotelPagination();
    initTestimonialCarousel();
    initNewsletterForm();
    initMobileNav();
});

/* ============================================================
   MOBILE NAVIGATION (all pages)
   Works together with the CSS checkbox hack: the JS button
   toggles the hidden #nav-toggle checkbox, updates ARIA state,
   swaps the hamburger/X icons, and closes on link click,
   Escape, or resize to desktop width.
   ============================================================ */

function initMobileNav() {
    const checkbox = document.getElementById('nav-toggle');      // hidden checkbox (CSS toggle)
    const btn = document.getElementById('nav-toggle-btn');       // visible hamburger button
    const menu = document.getElementById('mobile-menu');         // the dropdown panel
    if (!checkbox || !btn || !menu) return; // page without a mobile menu — do nothing

    // Keep ARIA in sync with the checkbox state
    function syncState() {
        const open = checkbox.checked;
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    }

    // Close the menu automatically on scroll (mobile) — only while it's open
    window.addEventListener('scroll', () => {
        if (checkbox.checked) closeMenu(false);
    }, { passive: true });

    function closeMenu(focusBack) {
        checkbox.checked = false;
        syncState();
        if (focusBack) btn.focus(); // focus returns to the hamburger after Escape
    }

    // Button click flips the checkbox (JS is in charge, CSS just reacts)
    btn.addEventListener('click', () => {
        checkbox.checked = !checkbox.checked;
        syncState();
    });

    // Close when any link inside the menu is clicked (then follow the link)
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => closeMenu(false)));

    // Close on Escape and return focus to the hamburger
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && checkbox.checked) closeMenu(true);
    });

    // Close automatically when the window is resized up to desktop width
    window.addEventListener('resize', () => {
        if (window.innerWidth >= 1024 && checkbox.checked) closeMenu(false); // lg = 1024px
    });

    syncState();
}

/* ============================================================
   HOMEPAGE — TESTIMONIAL CAROUSEL
   Mobile: one card at a time (scroll-snap + swipe).
   Desktop: all 3 cards stay visible (layout unchanged).
   Dots switch the active card; auto-play every 6s.
   ============================================================ */

// Classes copied from index.html — active & inactive dot styles
const DOT_ACTIVE = 'h-2 w-2 rounded-full bg-[#a67c37]';
const DOT_INACTIVE = 'h-2 w-2 rounded-full bg-stone-300 transition hover:bg-[#a67c37]';

function initTestimonialCarousel() {
    const track = document.getElementById('testimonial-track');
    const dotsNav = document.querySelector('nav[aria-label="Testimonial navigation"]');
    const section = document.getElementById('testimonials-heading')?.closest('section');
    if (!track || !dotsNav || !section) return; // not on the homepage

    const cards = Array.from(track.querySelectorAll(':scope > article'));
    const dots = Array.from(dotsNav.querySelectorAll('button[data-dot]'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = 0;
    let autoplayId = null;

    // --- Show one card at a time on mobile, all cards on desktop ---
    // (The grid layout classes are untouched; on mobile we hide
    // non-active cards and show the active one.)
    function applyResponsiveView() {
        const isMobile = window.matchMedia('(max-width: 767px)').matches; // below md:
        cards.forEach((card, i) => {
            card.classList.toggle('hidden', isMobile && i !== current);
        });
    }

    // --- Update which dot is active (swap existing class sets) ---
    function updateDots() {
        dots.forEach((dot, i) => {
            dot.className = i === current ? DOT_ACTIVE : DOT_INACTIVE;
            dot.setAttribute('aria-pressed', i === current ? 'true' : 'false');
        });
    }

    // --- Go to a testimonial: swap cards on mobile / highlight on desktop ---
    function goTo(index) {
        current = (index + cards.length) % cards.length; // wraps around
        applyResponsiveView();
        updateDots();
        // Gentle fade/slide cue on the visible card (skipped for reduced motion)
        const visible = cards[current];
        if (!reducedMotion) {
            visible.classList.add('translate-x-2', 'opacity-0');
            requestAnimationFrame(() => {
                visible.classList.remove('translate-x-2', 'opacity-0');
            });
        }
    }

    // --- Auto-play every 6 seconds ---
    function startAutoplay() {
        if (reducedMotion || autoplayId) return; // respect reduced-motion, avoid doubles
        autoplayId = setInterval(() => goTo(current + 1), 6000);
    }
    function stopAutoplay() {
        clearInterval(autoplayId);
        autoplayId = null;
    }

    // Clicking a dot shows that testimonial and stops auto-play (user took control)
    dots.forEach((dot) => {
        dot.addEventListener('click', () => {
            stopAutoplay();
            goTo(Number(dot.dataset.dot) - 1);
        });
    });

    // Pause while hovering or focusing the section (keyboard users included)
    section.addEventListener('mouseenter', stopAutoplay);
    section.addEventListener('mouseleave', startAutoplay);
    section.addEventListener('focusin', stopAutoplay);
    section.addEventListener('focusout', startAutoplay);

    // Left / Right arrow keys (only when focus is inside the section)
    section.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') goTo(current - 1);
        if (e.key === 'ArrowRight') goTo(current + 1);
    });

    // Touch swipe on mobile: record start X, compare on end
    let touchStartX = null;
    track.addEventListener('touchstart', (e) => (touchStartX = e.touches[0].clientX), { passive: true });
    track.addEventListener('touchend', (e) => {
        if (touchStartX === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) goTo(dx < 0 ? current + 1 : current - 1); // swipe left = next
        touchStartX = null;
    }, { passive: true });

    // If the user prefers reduced motion: no autoplay, no sliding animation
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', () => {
        stopAutoplay();
    });

    applyResponsiveView();
    updateDots();
    startAutoplay();
}

/* ============================================================
   HOMEPAGE — NEWSLETTER FORM
   Demo mode: validates the email and shows a message, but does
   not store anything. The real sending code lives in
   sendSubscription(email) — connect Formspree / EmailJS / Mailchimp there.
   ============================================================ */

function initNewsletterForm() {
    const form = document.getElementById('newsletter-form');
    const input = document.getElementById('newsletter-email');
    const message = document.getElementById('newsletter-message');
    const button = form?.querySelector('button[type="submit"]');
    if (!form || !input || !message || !button) return; // not on the homepage

    let isSending = false; // spam guard: ignore clicks while a send is in flight

    // Show a message under the form (announced politely to screen readers)
    function showMessage(text, isError) {
        message.textContent = text;
        message.classList.remove('hidden');
        // Existing palette only: soft red for errors, warm gold for success
        message.classList.toggle('text-red-300', !!isError);
        message.classList.toggle('text-[#d4a04a]', !isError);
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault(); // stop the page from reloading
        if (isSending) return; // duplicate-submission guard

        const email = input.value.trim();
        // Simple but solid email check (HTML5 pattern equivalent)
        const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        if (!email) {
            showMessage('Please enter your email address.', true);
            input.focus();
            return;
        }
        if (!valid) {
            showMessage('Please enter a valid email address, e.g. name@example.com.', true);
            input.focus();
            return;
        }

        // Valid → send it (demo mode unless sendSubscription is connected)
        isSending = true;
        button.disabled = true;
        const originalText = button.textContent;
        button.textContent = 'Subscribing...';

        try {
            await sendSubscription(email);
            showMessage("Thank you, you're subscribed!", false);
            input.value = ''; // clear the input after success
        } catch {
            showMessage('Something went wrong. Please try again.', true);
        } finally {
            // Always restore the button, even if sending failed
            isSending = false;
            button.disabled = false;
            button.textContent = originalText;
        }
    });
}

/* ============================================================
   sendSubscription(email) — THE ONLY FUNCTION TO EDIT LATER
   Demo mode right now: waits 800ms and resolves (nothing saved).

   HOW TO CONNECT A REAL SERVICE:

   • Formspree (easiest): create a form at formspree.io, then replace
     the demo code with:
       const res = await fetch('https://formspree.io/f/YOUR_FORM_ID', {
         method: 'POST',
         headers: { 'Accept': 'application/json' },
         body: JSON.stringify({ email })
       });
       if (!res.ok) throw new Error('send failed');

   • EmailJS: add their SDK <script> to index.html, then:
       await emailjs.send('SERVICE_ID', 'TEMPLATE_ID', { email }, 'PUBLIC_KEY');

   • Mailchimp: use a serverless function (Netlify/Vercel) that calls the
     Mailchimp API with your list ID — never put the API key in this file.
   ============================================================ */
async function sendSubscription(email) {
    // eslint-disable-next-line no-unused-vars
    void email; // demo mode: the email is not stored anywhere
    await new Promise((resolve) => setTimeout(resolve, 800));
}
