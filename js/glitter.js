/* Home background photo: glitter follows the pointer (or finger) across the photo,
   and a click or tap bursts more sparkles. Skipped under reduced motion. */
(function () {
  var landing = document.querySelector('.landing');
  var canvas = document.querySelector('.landing-glitter');
  if (!landing || !canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var ctx = canvas.getContext('2d');
  var COLOURS = ['#ffffff', '#ffe9b0', '#ffd1dc', '#f07a95', '#fff7d6'];
  var MAX = 260;
  var particles = [];
  var running = false;
  var lastSpawn = 0;
  var lastX = null, lastY = null;
  var width = 0, height = 0, dpr = 1;

  var resize = function () {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var box = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  var rand = function (a, b) { return a + Math.random() * (b - a); };

  var spawn = function (x, y, count, speed) {
    for (var i = 0; i < count && particles.length < MAX; i++) {
      var angle = rand(0, Math.PI * 2);
      var v = rand(0.3, 1) * speed;
      particles.push({
        x: x + rand(-6, 6),
        y: y + rand(-6, 6),
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - rand(0, 0.6),
        size: rand(1.6, 4.2),
        life: 1,
        decay: rand(0.012, 0.03),
        spin: rand(0, Math.PI),
        twinkle: rand(0.05, 0.15),
        colour: COLOURS[Math.floor(Math.random() * COLOURS.length)]
      });
    }
    if (!running) {
      running = true;
      window.requestAnimationFrame(step);
    }
  };

  // A four-point sparkle: two thin crossing diamonds.
  var drawSparkle = function (p) {
    var s = p.size * (0.6 + 0.4 * Math.sin(p.spin));
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.colour;
    ctx.shadowColor = p.colour;
    ctx.shadowBlur = 12;
    ctx.translate(p.x, p.y);
    ctx.beginPath();
    ctx.moveTo(0, -s * 4); ctx.lineTo(s * 0.6, 0);
    ctx.lineTo(0, s * 4); ctx.lineTo(-s * 0.6, 0);
    ctx.closePath();
    ctx.moveTo(-s * 4, 0); ctx.lineTo(0, s * 0.6);
    ctx.lineTo(s * 4, 0); ctx.lineTo(0, -s * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  var step = function () {
    ctx.clearRect(0, 0, width, height);
    particles = particles.filter(function (p) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.97;
      p.vy = p.vy * 0.97 + 0.01; // gentle fall
      p.spin += p.twinkle;
      p.life -= p.decay;
      return p.life > 0;
    });
    particles.forEach(drawSparkle);
    if (particles.length) {
      window.requestAnimationFrame(step);
    } else {
      running = false;
    }
  };

  var local = function (e) {
    var box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  landing.addEventListener('pointermove', function (e) {
    var p = local(e);
    var now = performance.now();
    // Spawn while moving, but not on every event, so the trail stays light.
    if (now - lastSpawn > 16) {
      var moved = lastX === null ? 0 : Math.hypot(p.x - lastX, p.y - lastY);
      if (moved > 2) {
        spawn(p.x, p.y, Math.min(4, 1 + Math.floor(moved / 12)), 1.2);
        lastSpawn = now;
      }
    }
    lastX = p.x;
    lastY = p.y;
  });

  landing.addEventListener('pointerdown', function (e) {
    var p = local(e);
    spawn(p.x, p.y, 36, 3.2);
  });

  landing.addEventListener('pointerleave', function () {
    lastX = null;
    lastY = null;
  });
})();
