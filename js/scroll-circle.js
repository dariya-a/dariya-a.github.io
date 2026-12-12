/* A small pink circle on the right edge that moves down the page as you scroll,
   easing smoothly toward the scroll position. It replaces the cursor dot.
   Under reduced motion it jumps to the position with no easing. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dot = document.createElement('div');
  dot.className = 'scroll-circle';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  var target = 0, current = 0;
  function update() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    target = max > 0 ? window.scrollY / max : 0;
    document.body.classList.toggle('is-scrolled', window.scrollY > window.innerHeight * 0.6);
  }
  function tick() {
    current = reduce ? target : current + (target - current) * 0.12;
    var travel = Math.max(window.innerHeight - 48 - 14, 0);
    dot.style.transform = 'translate3d(0, ' + (current * travel) + 'px, 0)';
    requestAnimationFrame(tick);
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
  tick();
})();
