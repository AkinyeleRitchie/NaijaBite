(function () {
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  var pre = document.getElementById('preloader');
  if (!pre) return;

  var bar = pre.querySelector('.pl-bar i');
  var pct = pre.querySelector('.pl-pct');
  var msg = pre.querySelector('.pl-msg');

  var messages = [
    'Lighting the stove...',
    'Stirring the jollof...',
    'Frying the plantain...',
    'Seasoning the suya...',
    'Plating your table...'
  ];

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MIN_TIME = reduce ? 400 : 1400;   // always show at least this long (ms)
  var MAX_TIME = 10000;                 // never block the site longer than this
  var start = performance.now();
  var loaded = document.readyState === 'complete';
  var shown = 0, finished = false, lastMsg = -1;

  window.addEventListener('load', function () { loaded = true; });

  function finish() {
    if (finished) return;
    finished = true;
    bar.style.transform = 'scaleX(1)';
    pct.textContent = '100%';
    msg.textContent = 'Dinner is served';
    setTimeout(function () {
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      pre.classList.add('is-done');
      document.body.classList.remove('is-loading');
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      var remove = function () {
        if (pre.parentNode) pre.parentNode.removeChild(pre);
        document.dispatchEvent(new Event('preloader:done'));
      };
      pre.addEventListener('transitionend', function (e) {
        if (e.target === pre && e.propertyName === 'transform') remove();
      });
      setTimeout(remove, 1500); // safety net
    }, 250);
  }

  function tick(now) {
    var t = now - start;
    // Climb to 90% while the page is still loading, then to 100% once it is ready
    var target = Math.min(loaded ? 100 : 90, (t / MIN_TIME) * (loaded ? 100 : 90));
    shown += (target - shown) * 0.2;

    bar.style.transform = 'scaleX(' + (shown / 100) + ')';
    pct.textContent = Math.round(shown) + '%';

    var idx = Math.min(messages.length - 1, Math.floor((shown / 100) * messages.length));
    if (idx !== lastMsg) { msg.textContent = messages[idx]; lastMsg = idx; }

    if ((loaded && t >= MIN_TIME && shown > 99) || t > MAX_TIME) return finish();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* ---------- Navbar menu (mobile) ---------- */
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');
  if (!toggle || !menu) return;

  function setOpen(open) {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  toggle.addEventListener('click', function () {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });
})();

/* ---------- Navbar background after scrolling ---------- */
(function () {
  var nav = document.querySelector('.site-nav');
  if (!nav) return;
  function update() { nav.classList.toggle('is-scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ---------- Scroll reveal for About section ---------- */
(function () {
  var items = document.querySelectorAll('.reveal-on-scroll');
  if (!items.length || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });

  items.forEach(function (el) { observer.observe(el); });
})();