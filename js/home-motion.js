/* Home page: the intro text brightens word by word as you scroll.
   Uses GSAP and ScrollTrigger. If they do not load, or the visitor has asked
   for reduced motion, the text stays fully visible and nothing moves. */
(function () {
  var lede = document.querySelector('.intro-row .lede');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!lede || reduce || !window.gsap || !window.ScrollTrigger) return;

  var text = lede.textContent.replace(/\s+/g, ' ').trim();
  var words = text.split(' ');
  lede.setAttribute('aria-label', text);
  lede.textContent = '';
  words.forEach(function (word, i) {
    var span = document.createElement('span');
    span.className = 'word';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = word + (i < words.length - 1 ? ' ' : '');
    lede.appendChild(span);
  });

  gsap.registerPlugin(ScrollTrigger);
  gsap.fromTo(
    lede.querySelectorAll('.word'),
    { opacity: 0.18 },
    {
      opacity: 1,
      stagger: 0.1,
      ease: 'none',
      scrollTrigger: { trigger: lede, start: 'top 85%', end: 'bottom 50%', scrub: true }
    }
  );
})();
