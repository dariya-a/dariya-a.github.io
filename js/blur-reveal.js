/* Headings on the dark pages reveal word by word as you scroll: blur, fade and rise.
   Uses GSAP and ScrollTrigger. Without them, headings simply show. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || !window.ScrollTrigger || reduce) return;
  gsap.registerPlugin(ScrollTrigger);

  document.querySelectorAll('.landing-page h2:not(.visually-hidden)').forEach(function (h) {
    var text = h.textContent.replace(/\s+/g, ' ').trim();
    var words = text.split(' ');
    h.setAttribute('aria-label', text);
    h.textContent = '';
    words.forEach(function (w, i) {
      var span = document.createElement('span');
      span.className = 'word';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = w + (i < words.length - 1 ? ' ' : '');
      h.appendChild(span);
    });
    gsap.fromTo(h.querySelectorAll('.word'),
      { filter: 'blur(10px)', opacity: 0, y: 50 },
      { filter: 'blur(0px)', opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power2.out',
        scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
  });
})();
