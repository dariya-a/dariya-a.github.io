/* Home background photo: the colour is revealed in a soft circle that follows the pointer.
   Where the pointer has not been, the photo stays black and white. */
(function () {
  var landing = document.querySelector('.landing');
  var photo = document.querySelector('.landing-photo');
  if (!landing || !photo) return;

  var RADIUS = 200; // px, size of the colour circle

  var follow = function (e) {
    var box = landing.getBoundingClientRect();
    photo.style.setProperty('--px', (e.clientX - box.left) + 'px');
    photo.style.setProperty('--py', (e.clientY - box.top) + 'px');
    photo.style.setProperty('--pr', RADIUS + 'px');
  };

  var hide = function () {
    photo.style.setProperty('--pr', '0px');
  };

  landing.addEventListener('pointermove', follow);
  landing.addEventListener('pointerdown', follow);
  landing.addEventListener('pointerleave', hide);
  landing.addEventListener('pointercancel', hide);
})();
