/* A small pink dot that follows the mouse with a slight delay, and grows over
   links, buttons, photos and the map. Only on fine pointers (mouse, not touch)
   and not when reduced motion is on. The normal cursor stays visible. */
(function () {
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduce) return;

  var dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  var x = 0, y = 0, tx = 0, ty = 0;
  var active = /a|button|\.card|\.work-figure|\.travel-map|\.profile/;

  document.addEventListener('pointermove', function (e) {
    tx = e.clientX;
    ty = e.clientY;
    dot.classList.add('is-visible');
    var hit = e.target && e.target.closest ? e.target.closest('a, button, .card, .work-figure, .travel-map, .profile') : null;
    dot.classList.toggle('is-active', !!hit);
  });

  document.documentElement.addEventListener('pointerleave', function () {
    dot.classList.remove('is-visible');
  });

  function tick() {
    x += (tx - x) * 0.18;
    y += (ty - y) * 0.18;
    dot.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0) translate(-50%, -50%)';
    requestAnimationFrame(tick);
  }
  tick();
})();
