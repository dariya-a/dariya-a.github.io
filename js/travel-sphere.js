/* Hobbies page: the travel photos start as a sphere. As you scroll down, the
   photos move from the sphere into a grid, and scrolling back up reverses it.
   The grid below is plain HTML and is shown instead if WebGL is unavailable.
   Captions are the user's own. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

(function () {
  var stage = document.getElementById('travel-view-sphere');
  var mount = document.getElementById('travel-sphere');
  var gridView = document.getElementById('travel-view-grid');
  var lightbox = document.getElementById('travel-lightbox');
  if (!stage || !mount || !gridView) return;

  var PHOTOS = [
    { file: 'fl-st-petersburg-waterfront.jpg', caption: 'Waterfront walkway with the skyline behind it, St. Petersburg.' },
    { file: 'fl-st-petersburg-park.jpg', caption: 'A park lawn under the palms, St. Petersburg.' },
    { file: 'fl-st-petersburg-marina.jpg', caption: 'Yachts at the marina, with towers across the water.' },
    { file: 'fl-sea-oats-ocean.jpg', caption: 'Sea oats and the ocean, Florida.' },
    { file: 'fl-beach-path.jpg', caption: 'A sandy beach entrance under sea grape, Florida.' },
    { file: 'fl-miami-beach-view.jpg', caption: 'The ocean and palms from above, Florida.' },
    { file: 'fl-clearwater-beach.jpg', caption: 'Clear water and white sand, Florida.' },
    { file: 'fl-beach-flowers.jpg', caption: 'Yellow dune flowers above the beach, Florida.' },
    { file: 'tn-aquarium-tunnel.jpg', caption: 'Walking through the aquarium tunnel, Tennessee.' },
    { file: 'tn-park-field.jpg', caption: 'A park field framed by tall trees, Tennessee.' },
    { file: 'tn-parthenon-nashville.jpg', caption: 'The Parthenon replica, Nashville.' },
    { file: 'tn-geese.jpg', caption: 'A goose and her goslings on the water, Tennessee.' },
    { file: 'tn-mountain-mall-bear.jpg', caption: 'The bear at The Mountain Mall, Tennessee.' },
    { file: 'tn-river-rocks.jpg', caption: 'A mountain stream over the rocks, Tennessee.' },
    { file: 'tn-gatlinburg-street.jpg', caption: 'A brick walkway of shops, Tennessee.' },
    { file: 'tr-palm-parking.jpg', caption: 'Palm trees and parked cars outside a seaside building.' },
    { file: 'tr-lake-skyline.jpg', caption: 'The city skyline across a lake on a cloudy day.' },
    { file: 'tr-fence-field-mountains.jpg', caption: 'A wooden fence across a dry field, with mountains in the distance.' },
    { file: 'tr-sunset-windshield.jpg', caption: 'Mountain peaks at sunset, seen through a car windshield.' },
    { file: 'tr-hydrangeas-pink-building.jpg', caption: 'White hydrangeas under a tree in front of a pink brick building.' },
    { file: 'tr-river-towers.jpg', caption: 'Tall towers beside a green river on a sunny day.' },
    { file: 'tr-cafe-hydrangeas.jpg', caption: 'Hydrangeas and cafe umbrellas beside a tall building.' },
    { file: 'tr-pink-sunset-mountains.jpg', caption: 'A pink sunset over mountains and fields.' },
    { file: 'tr-river-skyscrapers.jpg', caption: 'Skyscrapers above a river, with a tour boat on the water.' },
    { file: 'tr-harbor-skyline-dusk.jpg', caption: 'Sailboats in a harbor with the city skyline at dusk.' },
    { file: 'tr-flower-stall.jpg', caption: 'Roses and gerbera daisies at a flower stall.' },
    { file: 'tr-delicate-arch.jpg', caption: 'Delicate Arch in the red desert, Utah.' },
    { file: 'tr-marina-boats.jpg', caption: 'Boats moored along a marina under a blue sky.' },
    { file: 'tr-capitol-night.jpg', caption: 'The state capitol lit up at night, Utah.' },
    { file: 'tr-teton-trail.jpg', caption: 'A trail through pines below snowy mountain peaks.' },
    { file: 'tr-sunset-hillside.jpg', caption: 'A pink sunset over a hillside and parked cars.' },
    { file: 'tr-cabin-window.jpg', caption: 'A view through a log cabin window to mountains and a green field.' },
    { file: 'tr-snowy-ridge.jpg', caption: 'A snow-covered mountain ridge with dark pine trees.' },
    { file: 'tr-street-mountains.jpg', caption: 'A sunny street with a traffic light and mountains behind it.' },
    { file: 'tr-plane-sunset.jpg', caption: 'Sunset clouds seen from an airplane window, past the wing.' }
  ];
  var BASE = 'images/travel/';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;

  var GAP = 16;           // px between grid cells
  var MAX_GRID_W = 1200;  // px, the widest the grid gets
  var FOV = 42;           // camera field of view, degrees
  var DIST = 11;          // camera distance from the picture plane (z = 0)

  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- lightbox ---------- */
  var lastFocus = null;
  var openPhoto = function (i, opener) {
    if (!lightbox) return;
    var p = PHOTOS[i];
    var img = lightbox.querySelector('img');
    img.src = BASE + p.file;
    img.alt = p.caption;
    lightbox.querySelector('figcaption').textContent = p.caption;
    lastFocus = opener || null;
    lightbox.hidden = false;
    lightbox.querySelector('.travel-lightbox-close').focus();
  };
  var closePhoto = function () {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lastFocus) lastFocus.focus();
  };
  if (lightbox) {
    lightbox.querySelector('.travel-lightbox-close').addEventListener('click', closePhoto);
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closePhoto(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePhoto(); });
  }
  gridView.querySelectorAll('[data-photo]').forEach(function (btn) {
    btn.addEventListener('click', function () { openPhoto(Number(btn.getAttribute('data-photo')), btn); });
  });

  /* ---------- sphere and grid ---------- */
  var renderer = null, scene, camera, canvas, loader;
  var planes = [];
  var layout = {};
  var raf = 0, running = false;
  var yaw = 0, pitch = 0.15, vYaw = 0, vPitch = 0;
  var dragging = false, moved = 0, lastX = 0, lastY = 0, downX = 0, downY = 0;
  var userTouched = false;
  var pointer = new THREE.Vector2(-2, -2);
  var ray = new THREE.Raycaster();
  var hovered = null;

  var radius = function () { return mount.clientWidth < 640 ? 2.5 : 3.8; };
  var planeHeight = function () { return mount.clientWidth < 640 ? 1.0 : 1.5; };

  // Grid and scroll positions, in pixels of the sticky stage. Called on resize.
  var computeLayout = function () {
    var W = mount.clientWidth, H = mount.clientHeight, vw = window.innerWidth;
    var cols = vw >= 900 ? 4 : (vw >= 560 ? 3 : 2);
    var gridW = Math.min(MAX_GRID_W, W - (vw < 600 ? 32 : 64));
    var cellW = (gridW - GAP * (cols - 1)) / cols;
    var cellH = cellW * 1.25;
    var rows = Math.ceil(PHOTOS.length / cols);
    var gridH = rows * cellH + (rows - 1) * GAP;
    var gridTop = H * 0.1;
    layout = {
      W: W,
      H: H,
      cols: cols,
      cellW: cellW,
      cellH: cellH,
      gridLeft: (W - gridW) / 2,
      gridTop: gridTop,
      morph: H * 0.9,                                   // scroll distance for sphere → grid
      maxShift: Math.max(0, gridTop + gridH - H * 0.92), // scroll distance the grid then moves up
      k: (2 * Math.tan(FOV * Math.PI / 360) * DIST) / H  // world units per pixel at z = 0
    };
  };

  var pick = function () {
    ray.setFromCamera(pointer, camera);
    var hits = ray.intersectObjects(planes, false);
    return hits.length ? hits[0].object : null;
  };

  var update = function () {
    var L = layout;
    var t = -stage.getBoundingClientRect().top;             // how far the stage has scrolled
    var p = clamp(t / L.morph, 0, 1);
    var e = p * p * (3 - 2 * p);                             // eased: 0 = sphere, 1 = grid
    var shift = clamp(t - L.morph, 0, L.maxShift);           // the grid then scrolls up

    if (!userTouched && !reduce) vYaw += 0.0005;             // slow idle spin
    yaw += vYaw;
    pitch = clamp(pitch + vPitch, -1.1, 1.1);
    vYaw *= 0.94;
    vPitch *= 0.94;
    var spin = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));

    var R = radius(), h = planeHeight();
    var gw = L.cellW * L.k, gh = L.cellH * L.k;
    var cellAspect = L.cellW / L.cellH;

    planes.forEach(function (m, i) {
      var d = m.userData;

      // Where the photo sits on the sphere, and where it sits in the grid.
      var sp = d.dir.clone().multiplyScalar(R).applyQuaternion(spin);
      var col = i % L.cols, row = Math.floor(i / L.cols);
      var cx = L.gridLeft + col * (L.cellW + GAP) + L.cellW / 2;
      var cy = L.gridTop + row * (L.cellH + GAP) + L.cellH / 2 - shift;
      var gx = (cx - L.W / 2) * L.k, gy = (L.H / 2 - cy) * L.k;

      m.position.set(sp.x + (gx - sp.x) * e, sp.y + (gy - sp.y) * e, sp.z * (1 - e));
      m.quaternion.identity();                                // every photo stays flat and facing the viewer

      var hover = m === hovered ? 1.08 : 1;
      var sw = h * d.aspect * hover, sh = h * hover;
      m.scale.set(sw + (gw - sw) * e, sh + (gh - sh) * e, 1);

      // Photos show whole on the sphere and fill their cell in the grid.
      if (d.tex) {
        var a = d.aspect, rx = 1, ry = 1, ox = 0, oy = 0;
        if (a > cellAspect) { rx = cellAspect / a; ox = (1 - rx) / 2; }
        else { ry = a / cellAspect; oy = (1 - ry) / 2; }
        d.tex.repeat.set(1 + (rx - 1) * e, 1 + (ry - 1) * e);
        d.tex.offset.set(ox * e, oy * e);
      }
    });

    renderer.render(scene, camera);
  };

  var resize = function () {
    if (!renderer) return;
    var W = mount.clientWidth, H = mount.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    computeLayout();
    // The stage is tall: the sticky sphere stays on screen while the photos move.
    stage.style.height = (layout.H + layout.morph + layout.maxShift + layout.H * 0.1) + 'px';
  };

  var init = function () {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: true });
    } catch (err) {
      return false;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    canvas = renderer.domElement;
    canvas.className = 'travel-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Travel photos: a sphere that turns into a grid as you scroll down. Drag to spin. Select a photo to open it.');
    mount.appendChild(canvas);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    camera.position.set(0, 0, DIST);
    loader = new THREE.TextureLoader();

    // Fibonacci sphere: an even spread of the 15 photos.
    var N = PHOTOS.length, golden = Math.PI * (3 - Math.sqrt(5));
    PHOTOS.forEach(function (p, i) {
      var y = N === 1 ? 0 : 1 - (i / (N - 1)) * 2;
      var r = Math.sqrt(Math.max(0, 1 - y * y));
      var a = golden * i;
      var mat = new THREE.MeshBasicMaterial({ color: 0x2a2a2e, side: THREE.DoubleSide });
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      mesh.userData.index = i;
      mesh.userData.dir = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      mesh.userData.aspect = 1.5;
      mesh.userData.tex = null;
      scene.add(mesh);
      planes.push(mesh);
      loader.load(BASE + p.file, function (tex) {
        tex.colorSpace = THREE.SRGBColorSpace;
        mat.map = tex;
        mat.color.set(0xffffff);
        mat.needsUpdate = true;
        mesh.userData.aspect = tex.image.width / tex.image.height;
        mesh.userData.tex = tex;
      });
    });

    resize();
    window.addEventListener('resize', resize);

    // pan-y: vertical swipes scroll the page; horizontal drags spin the sphere.
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', function (e) {
      dragging = true;
      moved = 0;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      userTouched = true;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      lastX = e.clientX;
      lastY = e.clientY;
      vYaw += dx * 0.0009;
      vPitch += dy * 0.0009;
    });
    canvas.addEventListener('pointerup', function (e) {
      dragging = false;
      var dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist < 6 && moved < 10) {
        var hit = pick();
        if (hit) openPhoto(hit.userData.index, canvas);
      }
    });
    canvas.addEventListener('pointerleave', function () {
      dragging = false;
      pointer.set(-2, -2);
    });
    return true;
  };

  var frame = function () {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    hovered = (!dragging && pointer.x > -2) ? pick() : null;
    if (canvas) canvas.style.cursor = hovered ? 'pointer' : (dragging ? 'grabbing' : 'grab');
    update();
  };

  var startLoop = function () {
    if (running || !renderer) return;
    running = true;
    frame();
  };
  var stopLoop = function () {
    running = false;
    cancelAnimationFrame(raf);
  };

  /* ---------- start ---------- */
  // Show the sphere stage only when WebGL works; otherwise the grid stays.
  stage.hidden = false;
  gridView.hidden = true;
  if (init()) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) startLoop(); else stopLoop(); });
      }, { threshold: 0 });
      io.observe(stage);
    } else {
      startLoop();
    }
  } else {
    stage.hidden = true;
    gridView.hidden = false;
  }
})();
