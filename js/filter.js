// Filter tabs on the home page (All / Analytics / Creative).
// Without JavaScript every card stays visible.
(function () {
  var buttons = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('[data-theme]');
  if (!buttons.length || !cards.length) return;

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      var choice = button.getAttribute('data-filter');

      buttons.forEach(function (other) {
        other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
      });

      cards.forEach(function (card) {
        var show = choice === 'all' || card.getAttribute('data-theme') === choice;
        card.hidden = !show;
      });
    });
  });
})();
