/* Cinematic landing: crossfade between the stacked clips every 6 seconds.
   Off under reduced motion; the first clip stays on screen. */
(function () {
  var clips = Array.prototype.slice.call(document.querySelectorAll('.landing-clip'));
  if (clips.length < 2) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var i = 0;
  setInterval(function () {
    clips[i].classList.remove('is-active');
    i = (i + 1) % clips.length;
    clips[i].classList.add('is-active');
  }, 6000);
})();
