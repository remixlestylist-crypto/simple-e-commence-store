# Maison Élan — Hotel Website

A multi-page luxury hotel website built with **HTML + Tailwind CSS (browser CDN) + vanilla JavaScript**. The project also includes React, Framer Motion, and Vite for building React-powered UI.

## 📂 Project structure

```
tailwinds-site/
└── hotel/
    ├── index.html              → Homepage (hero + search, destinations, featured hotels,
    │                             experience, offers, testimonials, newsletter)
    ├── app.js                  → ALL site JavaScript (mobile-nav is CSS-only)
    ├── package.json            → React, Framer Motion, and Vite dependencies/scripts
    ├── vite.config.mjs         → Vite configuration for all HTML pages
    ├── README.md               → This file
    └── pages/
        ├── hotels.html         → Hotel listing + working pagination (?page=N)
        ├── hotel-details.html  → Azure Pearl Resort detail page
        ├── booking.html        → Booking form page
        ├── contact.html        → Contact + FAQ page
        └── 1images/            → Optimized images (all < 300 KB)
        └── 1images-original/   → Uncompressed originals (backup — do not deploy)
```

## 🚀 Running the site

Install dependencies and start the Vite development server:

```bash
cd hotel
npm install
npm run dev
```

Vite supports the existing static pages and their `?page=` URL feature. Create React components in `.jsx` files and animate them with Framer Motion as needed. The current pages remain HTML and vanilla JavaScript.

To create a production build or preview it locally:

```bash
npm run build
npm run preview
```

## ✨ Features

| Feature | Where | How it works |
|---|---|---|
| Mobile hamburger menu | all pages | Pure CSS checkbox hack (`#nav-toggle` + `peer-checked:flex`), no JS |
| Hotel pagination | `pages/hotels.html` | JS shows `perPage = 5` cards, generates page buttons, syncs `?page=N` in the URL, disables Prev/Next at the ends |
| Testimonial carousel | `index.html` | Dots + auto-play (6 s, pauses on hover/focus, stops on click), arrow keys, touch swipe, 1-card-at-a-time on mobile, respects `prefers-reduced-motion` |
| Newsletter form | `index.html` | Client-side validation, "Subscribing..." state, aria-live status message, spam/duplicate guard. **Demo mode** — see below |
| Testimonial dots | `index.html` | Highlight the matching card |

## 📧 Connecting the newsletter to a real service

Everything lives in **one function in `app.js`: `sendSubscription(email)`**. It currently runs in
demo mode (waits 800 ms, stores nothing). Pick ONE of these:

### Option A — Formspree (easiest, no backend)
1. Create a form at [formspree.io](https://formspree.io) → you get an ID like `xyzabcd`.
2. Replace the body of `sendSubscription` with:
```js
const res = await fetch('https://formspree.io/f/YOUR_FORM_ID', {
  method: 'POST',
  headers: { 'Accept': 'application/json' },
  body: JSON.stringify({ email })
});
if (!res.ok) throw new Error('send failed');
```

### Option B — EmailJS
1. Add their SDK to `index.html`: `<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3"></script>`
2. In `sendSubscription`:
```js
await emailjs.send('SERVICE_ID', 'TEMPLATE_ID', { email }, 'PUBLIC_KEY');
```

### Option C — Mailchimp
Never put your API key in front-end code. Create a tiny serverless function
(Netlify/Vercel) that calls the Mailchimp API with your list ID, and have
`sendSubscription` `fetch()` that function's URL instead.

## 🖼️ Image pipeline

Originals are kept in `pages/1images-original/`. Optimized copies (JPEG q75,
resized to display size: hero 1600 px, cards 800 px, avatars 96×96) live in
`pages/1images/`. To re-optimize after adding images:

```bash
cd hotel/pages/1images
magick newphoto.jpg -resize 800x -quality 75 newphoto.jpg   # cards
magick newphoto.jpg -resize 1600x -quality 75 newphoto.jpg  # hero / full-width
magick portrait.jpg -resize 96x96\! -quality 75 portrait.jpg # avatars
```

Rules: every `<img>` has `width`/`height` (no layout shift), hero uses
`loading="eager" fetchpriority="high"`, everything else `loading="lazy"`.

## ♿ Accessibility notes

- Mobile menu, dots, and pagination are real buttons/labels with `aria-label`s
- Active page number gets `aria-current="page"`; active dot uses `aria-pressed`
- Newsletter status uses `aria-live="polite"`; email input has `sr-only` label + `autocomplete="email"`
- Hover effects are wrapped in `@media(hover:hover)` so touch devices don't get sticky hovers

## 🧪 Quick test checklist

- [ ] Resize to 360 px → hamburger menu opens, one testimonial at a time
- [ ] `pages/hotels.html` → click pages 1/2, Previous/Next, refresh on `?page=2`
- [ ] Homepage → click each dot, wait 6 s for auto-play, hover pauses it
- [ ] Newsletter → empty email, wrong email, valid email (button shows "Subscribing...")
- [ ] Lighthouse mobile audit before/after deploying

---

© 2026 Maison Élan. Student project.
