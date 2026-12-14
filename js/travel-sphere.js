/* Hobbies page: the travel photos on a WebGL sphere you can drag to spin.
   The grid below is plain HTML and is the default, so the page still works
   if WebGL or the Three.js CDN is unavailable. Captions are the user's own. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

(function () {
  var mount = document.getElementById('travel-sphere');
  var sphereView = document.getElementById('travel-view-sphere');
  var gridView = document.getElementById('travel-view-grid');
  var lightbox = document.getElementById('travel-lightbox');
  if (!mount || !sphereView || !gridView) return;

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
    { file: 'tn-gatlinburg-street.jpg', caption: 'A brick walkway of shops, Tennessee.' }
  ];
  var BASE = 'images/travel/';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;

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

  /* ---------- view switching ---------- */
  var current = 'grid';
  var sphereOK = false;
  var setView = function (name) {
    if (name === 'sphere' && !sphereOK) name = 'grid';
    if (name === current) return;
    current = name;
    sphereView.hidden = name !== 'sphere';
    gridView.hidden = name !== 'grid';
    if (name === 'sphere') {
      resize(); // the container was hidden at start-up, so measure it now
      startLoop();
    } else {
      stopLoop();
    }
  };

  /* Scrolling picks the view: scrolling down through the section shows the grid,
     scrolling back up shows the sphere. Large jumps (such as the hero's link to
     this section) do not switch, so that link lands on the sphere. */
  var section = document.querySelector('.travel-section');
  var dir = 'down', lastY = window.scrollY, ticking = false, ignoreUntil = 0;
  var jumpLinks = document.querySelectorAll('a[href="#travel-heading"]');
  jumpLinks.forEach(function (a) {
    // A link jump is a smooth scroll, so ignore it for a moment and land on the sphere.
    a.addEventListener('click', function () { ignoreUntil = Date.now() + 1500; setView('sphere'); });
  });
  var onScroll = function () {
    var y = window.scrollY, delta = y - lastY;
    lastY = y;
    if (delta === 0 || Math.abs(delta) > 200 || Date.now() < ignoreUntil) return;
    dir = delta > 0 ? 'down' : 'up';
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var r = section.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        setView(dir === 'down' ? 'grid' : 'sphere');
      }
    });
  };

  /* ---------- WebGL sphere ---------- */
  var renderer = null, scene, camera, group, loader;
  var planes = [];
  var raf = 0, running = false;
  var yaw = 0, pitch = 0.15, vYaw = 0, vPitch = 0;
  var dragging = false, moved = 0, lastX = 0, lastY = 0, downX = 0, downY = 0;
  var userTouched = false;
  var pointer = new THREE.Vector2(-2, -2);
  var ray = new THREE.Raycaster();
  var hovered = null;

  var radius = function () { return mount.clientWidth < 640 ? 2.5 : 3.8; };
  var planeHeight = function () { return mount.clientWidth < 640 ? 1.0 : 1.5; };

  var layoutPlanes = function () {
    var R = radius(), h = planeHeight();
    planes.forEach(function (m) {
      m.userData.height = h;
      m.position.copy(m.userData.dir).multiplyScalar(R);
      m.scale.set(h * m.userData.aspect, h, 1);
    });
  };

  var resize = function () {
    if (!renderer) return;
    var w = mount.clientWidth, hgt = mount.clientHeight || Math.round(w * 0.9);
    renderer.setSize(w, hgt, false);
    camera.aspect = w / hgt;
    camera.updateProjectionMatrix();
    layoutPlanes();
  };

  var pick = function () {
    ray.setFromCamera(pointer, camera);
    var hits = ray.intersectObjects(planes, false);
    return hits.length ? hits[0].object : null;
  };

  var init = function () {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: true });
    } catch (err) {
      return false;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    var canvas = renderer.domElement;
    canvas.className = 'travel-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Sphere of travel photos. Drag to spin. Select a photo to open it.');
    mount.appendChild(canvas);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 11);
    group = new THREE.Group();
    scene.add(group);
    loader = new THREE.TextureLoader();

    // Fibonacci sphere: an even spread of the 15 photos.
    var N = PHOTOS.length, golden = Math.PI * (3 - Math.sqrt(5));
    PHOTOS.forEach(function (p, i) {
      var y = N === 1 ? 0 : 1 - (i / (N - 1)) * 2;
      var r = Math.sqrt(Math.max(0, 1 - y * y));
      var a = golden * i;
      var dir = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      var mat = new THREE.MeshBasicMaterial({ color: 0x2a2a2e, side: THREE.DoubleSide });
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      mesh.userData.index = i;
      mesh.userData.dir = dir;
      mesh.userData.aspect = 1.5;
      group.add(mesh);
      planes.push(mesh);
      loader.load(BASE + p.file, function (tex) {
        tex.colorSpace = THREE.SRGBColorSpace;
        mat.map = tex;
        mat.color.set(0xffffff);
        mat.needsUpdate = true;
        mesh.userData.aspect = tex.image.width / tex.image.height;
        layoutPlanes();
      });
    });

    layoutPlanes();
    resize();
    window.addEventListener('resize', resize);

    canvas.style.touchAction = 'none';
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

    if (!userTouched && !reduce) vYaw += 0.0005; // slow idle spin until the visitor touches it
    yaw += vYaw;
    pitch = Math.max(-1.1, Math.min(1.1, pitch + vPitch));
    vYaw *= 0.94;
    vPitch *= 0.94;
    group.rotation.set(pitch, yaw, 0, 'YXZ');
    group.updateMatrixWorld();

    // Photos always face the viewer.
    var inv = group.quaternion.clone().invert();
    planes.forEach(function (m) { m.quaternion.copy(inv); });

    // The photo under the pointer grows slightly.
    hovered = (!dragging && pointer.x > -2) ? pick() : null;
    renderer.domElement.style.cursor = hovered ? 'pointer' : (dragging ? 'grabbing' : 'grab');
    planes.forEach(function (m) {
      var k = m === hovered ? 1.08 : 1;
      var h = m.userData.height * k;
      var w = h * m.userData.aspect;
      m.scale.x += (w - m.scale.x) * 0.15;
      m.scale.y += (h - m.scale.y) * 0.15;
    });

    renderer.render(scene, camera);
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

  // Only animate while the sphere is on screen.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (current !== 'sphere') return;
        if (en.isIntersecting) startLoop(); else stopLoop();
      });
    }, { threshold: 0.05 });
    io.observe(mount);
  }

  /* ---------- start ---------- */
  sphereOK = init();
  if (sphereOK) {
    setView('sphere');
    window.addEventListener('scroll', onScroll, { passive: true });
  } else {
    setView('grid');
  }
})();
