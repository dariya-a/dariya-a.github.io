/* Home background photo: glitter follows the pointer (or finger) across the photo,
   and a click or tap bursts more sparkles. Skipped under reduced motion. */
(function () {
  var landing = document.querySelector('.landing');
  var canvas = document.querySelector('.landing-glitter');
  if (!landing || !canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var ctx = canvas.getContext('2d');
  var COLOURS = ['#ffffff', '#ffe9b0', '#ffd1dc', '#f07a95', '#fff7d6'];
  var MAX = 140;
  var SPRITE = 40; // px, size of each pre-drawn sparkle
  var particles = [];
  var running = false;
  var lastSpawn = 0;
  var lastX = null, lastY = null;
  var width = 0, height = 0, dpr = 1;

  // Each colour is drawn once into a small image. Drawing an image per particle is far
  // cheaper than drawing shapes with a shadow blur on every frame.
  var sprites = COLOURS.map(function (colour) {
    var c = document.createElement('canvas');
    c.width = c.height = SPRITE;
    var g = c.getContext('2d');
    var mid = SPRITE / 2;
    var glow = g.createRadialGradient(mid, mid, 0, mid, mid, mid);
    glow.addColorStop(0, colour);
    glow.addColorStop(0.25, colour);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, SPRITE, SPRITE);
    // Four-point star: two thin crossing diamonds, in the same colour.
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(mid, mid - mid * 0.95); g.lineTo(mid + 2, mid);
    g.lineTo(mid, mid + mid * 0.95); g.lineTo(mid - 2, mid);
    g.closePath();
    g.moveTo(mid - mid * 0.95, mid); g.lineTo(mid, mid + 2);
    g.lineTo(mid + mid * 0.95, mid); g.lineTo(mid, mid - 2);
    g.closePath();
    g.fill();
    return c;
  });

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
        scale: rand(0.25, 0.6),
        life: 1,
        decay: rand(0.02, 0.04),
        sprite: sprites[Math.floor(Math.random() * sprites.length)]
      });
    }
    if (!running) {
      running = true;
      window.requestAnimationFrame(step);
    }
  };

  var step = function () {
    ctx.clearRect(0, 0, width, height);
    var live = [];
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.97;
      p.vy = p.vy * 0.97 + 0.01; // gentle fall
      p.life -= p.decay;
      if (p.life > 0) {
        var size = SPRITE * p.scale;
        ctx.globalAlpha = p.life;
        ctx.drawImage(p.sprite, p.x - size / 2, p.y - size / 2, size, size);
        live.push(p);
      }
    }
    ctx.globalAlpha = 1;
    particles = live;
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
    // Spawn while moving, but at most about every 40ms, so the trail stays light.
    if (now - lastSpawn > 40) {
      var moved = lastX === null ? 0 : Math.hypot(p.x - lastX, p.y - lastY);
      if (moved > 4) {
        spawn(p.x, p.y, Math.min(3, 1 + Math.floor(moved / 16)), 1);
        lastSpawn = now;
      }
    }
    lastX = p.x;
    lastY = p.y;
  });

  landing.addEventListener('pointerdown', function (e) {
    var p = local(e);
    spawn(p.x, p.y, 28, 2.8);
  });

  landing.addEventListener('pointerleave', function () {
    lastX = null;
    lastY = null;
  });
})();
