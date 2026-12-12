/* Travel page: an interactive map of the places in the photos, and a lightbox
   for viewing each photo larger with previous and next buttons or arrow keys.
   Plain JavaScript, no build step. If Leaflet fails to load, the photos still work. */
(function () {
  var mapEl = document.getElementById('travel-map');

  // Coordinates are city-level only. Each pin links to the state section with its photos.
  var places = [
    { name: 'St. Petersburg, Florida', lat: 27.7676, lng: -82.6403, note: 'Waterfront walk, park lawn, and marina.', anchor: 'florida' },
    { name: 'Clearwater Beach, Florida', lat: 27.9780, lng: -82.8274, note: 'White sand and clear water.', anchor: 'florida' },
    { name: 'Miami Beach, Florida', lat: 25.7907, lng: -80.1300, note: 'Ocean view and palms from above.', anchor: 'florida' },
    { name: 'Nashville, Tennessee', lat: 36.1485, lng: -86.8057, note: 'The Parthenon replica in Centennial Park.', anchor: 'tennessee' },
    { name: 'Gatlinburg, Tennessee', lat: 35.7143, lng: -83.5102, note: 'Shops on the brick walkway and a mountain stream.', anchor: 'tennessee' },
    { name: 'Chattanooga, Tennessee', lat: 35.0456, lng: -85.3097, note: 'The aquarium tunnel.', anchor: 'tennessee' }
  ];

  if (mapEl && window.L) {
    var map = L.map(mapEl, { scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 12,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    var points = [];
    places.forEach(function (p) {
      var marker = L.marker([p.lat, p.lng]).addTo(map);
      var popup = document.createElement('div');
      var title = document.createElement('strong');
      title.textContent = p.name;
      var note = document.createElement('p');
      note.textContent = p.note;
      note.style.margin = '0.3rem 0';
      var link = document.createElement('a');
      link.href = '#' + p.anchor;
      link.textContent = 'See the photos';
      popup.appendChild(title);
      popup.appendChild(note);
      popup.appendChild(link);
      marker.bindPopup(popup);
      points.push([p.lat, p.lng]);
    });
    map.fitBounds(points, { padding: [40, 40] });
  } else if (mapEl) {
    mapEl.hidden = true;
  }

  // Lightbox for the photos in the travel grids (the video is left alone).
  var photos = Array.prototype.slice.call(document.querySelectorAll('.travel-grid .work-figure img'));
  if (!photos.length || typeof HTMLDialogElement === 'undefined') return;

  var dialog = document.createElement('dialog');
  dialog.className = 'travel-lightbox';
  dialog.setAttribute('aria-label', 'Photo viewer');
  dialog.innerHTML =
    '<button type="button" class="lb-close" aria-label="Close photo">Close</button>' +
    '<button type="button" class="lb-prev" aria-label="Previous photo">&#8249;</button>' +
    '<figure><img alt="" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"><figcaption></figcaption></figure>' +
    '<button type="button" class="lb-next" aria-label="Next photo">&#8250;</button>';
  document.body.appendChild(dialog);

  var shown = dialog.querySelector('img');
  var caption = dialog.querySelector('figcaption');
  var index = 0;

  function show(i) {
    index = (i + photos.length) % photos.length;
    var img = photos[index];
    shown.src = img.currentSrc || img.src;
    shown.alt = img.alt;
    var fig = img.closest('figure');
    caption.textContent = fig && fig.querySelector('figcaption') ? fig.querySelector('figcaption').textContent : '';
  }

  photos.forEach(function (img, i) {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', function () {
      show(i);
      dialog.showModal();
    });
  });

  dialog.querySelector('.lb-close').addEventListener('click', function () { dialog.close(); });
  dialog.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
  dialog.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) dialog.close();
  });
  document.addEventListener('keydown', function (e) {
    if (!dialog.open) return;
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
})();
