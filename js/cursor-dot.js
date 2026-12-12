/* A small pink dot that sits exactly on the mouse pointer, and grows over
   links, buttons, photos and the map. Only on fine pointers (mouse, not touch)
   and not when reduced motion is on. Once the pointer moves, the normal cursor
   is hidden (html.has-cursor-dot) so only the dot shows. */
(function () {
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduce) return;

  var dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  document.addEventListener('pointermove', function (e) {
    document.documentElement.classList.add('has-cursor-dot');
    dot.style.transform = 'translate3d(' + e.clientX + 'px, ' + e.clientY + 'px, 0) translate(-50%, -50%)';
    dot.classList.add('is-visible');
    var hit = e.target && e.target.closest ? e.target.closest('a, button, .card, .work-figure, .travel-map, .profile') : null;
    dot.classList.toggle('is-active', !!hit);
  });

  document.documentElement.addEventListener('pointerleave', function () {
    dot.classList.remove('is-visible');
  });
})();
