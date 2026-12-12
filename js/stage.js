/* Home stage: scales the 1440x960 layout to fit the window, runs the entrance,
   the experience list drift and the How I work steps from one clock. Reduced
   motion shows everything settled. On narrow screens the stage is a plain column. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var viewport = document.querySelector('.stage-viewport');
  var stage = document.querySelector('.stage');
  if (!viewport || !stage) return;

  function fit() {
    if (window.matchMedia('(max-width: 820px)').matches) {
      stage.style.removeProperty('--s');
      return;
    }
    var s = Math.min(viewport.clientWidth / 1440, viewport.clientHeight / 960);
    stage.style.setProperty('--s', s);
  }
  fit();
  window.addEventListener('resize', fit);

  var items = Array.prototype.slice.call(document.querySelectorAll('.stage .reveal'));
  items.forEach(function (el, i) {
    if (reduce) el.classList.add('in');
    else window.setTimeout(function () { el.classList.add('in'); }, 150 + i * 80);
  });

  var track = document.querySelector('.exp-track');
  var steps = Array.prototype.slice.call(document.querySelectorAll('.how-step'));
  if (reduce) {
    if (steps[0]) steps[0].classList.add('is-active');
    return;
  }

  var start = performance.now();
  function frame(now) {
    var t = (now - start) / 1000;
    if (track) {
      var half = track.scrollHeight / 2;
      if (half > 0) track.style.transform = 'translateY(' + (-((t * 9) % half)) + 'px)';
    }
    if (steps.length) {
      var idx = Math.floor(t / 2) % steps.length;
      steps.forEach(function (el, i) { el.classList.toggle('is-active', i === idx); });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
