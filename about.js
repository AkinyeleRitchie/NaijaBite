/* About page only. Nav, scroll reveal and footer particles live in app.js */

/* Staff reel: two extra copies make the left-to-right loop seamless
   (the CSS slides the track by exactly one third). */
(function () {
  var track = document.querySelector('.ab-track');
  var first = track && track.querySelector('.ab-set');
  if (!first) return;
  for (var i = 0; i < 2; i++) {
    var copy = first.cloneNode(true);
    copy.classList.add('ab-clone');
    copy.setAttribute('aria-hidden', 'true');
    track.appendChild(copy);
  }
})();
