/* The pink circle replaces the mouse cursor. It sits exactly on the pointer,
   grows over links, buttons, cards and photos, and shrinks while pressed.
   Only on fine pointers (mouse, not touch). */
(function () {
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (!finePointer) return;

  var dot = document.createElement('div');
  dot.className = 'cursor-circle';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  var interactive = 'a, button, .card, .landing-pill, .map-inset, .photo-inset, .exp-track';

  document.addEventListener('pointermove', function (e) {
    document.documentElement.classList.add('has-cursor-circle');
    dot.style.transform = 'translate3d(' + e.clientX + 'px, ' + e.clientY + 'px, 0) translate(-50%, -50%)';
    dot.classList.add('is-visible');
    var hit = e.target && e.target.closest ? e.target.closest(interactive) : null;
    dot.classList.toggle('is-active', !!hit);
  });

  document.addEventListener('pointerdown', function () { dot.classList.add('is-press'); });
  document.addEventListener('pointerup', function () { dot.classList.remove('is-press'); });

  document.documentElement.addEventListener('pointerleave', function () {
    dot.classList.remove('is-visible');
  });
})();
