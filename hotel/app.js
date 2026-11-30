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
