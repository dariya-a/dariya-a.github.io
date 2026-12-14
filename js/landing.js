/* Home landing: a full-screen video that scrubs with horizontal mouse movement,
   a typewriter line, and pill buttons that appear after a short delay.
   Under reduced motion the text shows at once and the video does not scrub. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SENSITIVITY = 0.8;
  var video = document.querySelector('.landing-video');
  var typed = document.querySelector('.typed-text');
  var caret = document.querySelector('.typed-caret');
  var pills = document.querySelector('.landing-pills');

  // Scrub: the video moves forward and back with the mouse's horizontal movement.
  if (video && !reduce) {
    video.muted = true;
    var prevX = null, targetTime = 0, seeking = false;
    var hasDuration = function () { return isFinite(video.duration) && video.duration > 0; };

    var requestSeek = function () {
      if (!hasDuration() || seeking) return;
      if (Math.abs(video.currentTime - targetTime) < 0.001) return;
      seeking = true;
      video.currentTime = targetTime;
    };

    video.addEventListener('seeked', function () {
      seeking = false;
      if (Math.abs(video.currentTime - targetTime) > 0.01) requestSeek();
    });

    var moveBy = function (x) {
      if (prevX === null) { prevX = x; return; }
      var delta = x - prevX;
      prevX = x;
      if (!hasDuration()) return;
      var offset = (delta / window.innerWidth) * SENSITIVITY * video.duration;
      targetTime = Math.min(Math.max(targetTime + offset, 0), video.duration);
      requestSeek();
    };

    window.addEventListener('mousemove', function (e) { moveBy(e.clientX); });

    // Touch screens: a horizontal finger drag scrubs the same way.
    window.addEventListener('touchstart', function (e) {
      // iOS shows a video frame only after it has been played once; unlock with a quick play and pause.
      if (video.paused && video.readyState >= 1) {
        var p = video.play();
        if (p && p.then) p.then(function () { video.pause(); }).catch(function () {});
      }
      prevX = e.touches[0].clientX;
    }, { passive: true });
    window.addEventListener('touchmove', function (e) { moveBy(e.touches[0].clientX); }, { passive: true });
  }

  // Typewriter: starts after 600ms, one character every 38ms.
  if (typed) {
    var text = typed.parentElement.getAttribute('aria-label') || '';
    if (reduce) {
      typed.textContent = text;
      if (caret) caret.style.display = 'none';
    } else {
      // Hidden copy of the rest of the text, so the paragraph already has its
      // final height and the name above it does not move while typing.
      var ghost = document.createElement('span');
      ghost.className = 'typed-ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.textContent = text;
      typed.parentElement.appendChild(ghost);
      window.setTimeout(function () {
        var i = 0;
        var iv = window.setInterval(function () {
          i = Math.min(i + 1, text.length);
          typed.textContent = text.slice(0, i);
          ghost.textContent = text.slice(i);
          if (i >= text.length) {
            window.clearInterval(iv);
            if (caret) caret.style.display = 'none';
          }
        }, 38);
      }, 600);
    }
  }

  // Pill buttons appear 400ms after load, whether or not the typing has finished.
  if (pills) {
    if (reduce) pills.classList.add('is-visible');
    else window.setTimeout(function () { pills.classList.add('is-visible'); }, 400);
  }

  // Copy the email address when its pill is clicked.
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(btn.getAttribute('data-copy'));
    });
  });
})();

// Header: once the page has scrolled past the top, the header becomes a light bar
// so its white text stays readable over the light content.
(function () {
  var body = document.body;
  if (!body || !body.classList.contains('home-landing')) return;
  var update = function () {
    body.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
