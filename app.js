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
  var MIN_TIME = reduce ? 200 : 600;   // always show at least this long (ms)
  var MAX_TIME = 5000;                 // never block the site longer than this
  var start = performance.now();
  var loaded = document.readyState !== 'loading';
  var shown = 0, finished = false, lastMsg = -1;

  document.addEventListener('DOMContentLoaded', function () { loaded = true; });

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

/* ---------- Early Lazy-Load for Menu Images ---------- */
(function () {
  var lazyImgs = document.querySelectorAll('img[data-src]');
  if (!lazyImgs.length) return;

  function loadImg(img) {
    var src = img.getAttribute('data-src');
    if (!src) return;
    img.src = src;
    img.removeAttribute('data-src');
  }

  if (!('IntersectionObserver' in window)) {
    lazyImgs.forEach(loadImg);
    return;
  }

  var imgObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        loadImg(entry.target);
        imgObserver.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: '600px 0px' // Starts downloading 600px before entering the screen
  });

  lazyImgs.forEach(function (img) { imgObserver.observe(img); });
})();

/* ---------- Scroll reveal ---------- */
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

/* ---------- About: gentle scroll drift for the photo outline and badge ---------- */
(function () {
  var media = document.querySelector('.about-media');
  if (!media || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ticking = false;

  function update() {
    ticking = false;
    var r = media.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
    media.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(3));
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();

/* ---------- Cart ---------- */
(function () {
  var KEY = 'naijabite_cart';
  var fab = document.getElementById('cart-toggle');
  var drawer = document.getElementById('cart-drawer');
  var overlay = document.getElementById('cart-overlay');
  var closeBtn = document.getElementById('cart-close');
  var list = document.getElementById('cart-list');
  var emptyMsg = document.getElementById('cart-empty');
  var countEl = document.getElementById('cart-count');
  var subtotalEl = document.getElementById('cart-subtotal');
  var checkoutBtn = document.getElementById('cart-checkout');
  if (!fab || !drawer || !list) return;

  var cart = [];
  try {
    var saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) {
      cart = saved.filter(function (i) {
        return i && typeof i.id === 'string' && typeof i.name === 'string' &&
          isFinite(i.price) && isFinite(i.qty) && i.qty > 0;
      });
    }
  } catch (e) { cart = []; }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function money(n) { return '\u20A6' + Number(n).toLocaleString('en-NG'); }

  function totals() {
    var qty = 0, sum = 0;
    cart.forEach(function (i) { qty += i.qty; sum += i.qty * i.price; });
    return { qty: qty, sum: sum };
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function render() {
    list.textContent = '';
    cart.forEach(function (item) {
      var li = el('li', 'cart-item');

      var img = el('div', 'ci-img');
      img.appendChild(el('span', null, item.emoji || '\uD83C\uDF7D\uFE0F'));
      if (item.img) {
        var pic = document.createElement('img');
        pic.src = item.img;
        pic.alt = '';
        pic.addEventListener('error', function () { pic.remove(); });
        img.appendChild(pic);
      }

      var info = el('div', 'ci-info');
      info.appendChild(el('div', 'ci-name', item.name));
      info.appendChild(el('div', 'ci-price', money(item.price * item.qty)));

      var qty = el('div', 'ci-qty');
      var minus = el('button', null, '\u2212');
      minus.type = 'button';
      minus.setAttribute('aria-label', 'Remove one ' + item.name);
      minus.addEventListener('click', function () { change(item.id, -1); });
      var plus = el('button', null, '+');
      plus.type = 'button';
      plus.setAttribute('aria-label', 'Add one ' + item.name);
      plus.addEventListener('click', function () { change(item.id, 1); });
      qty.appendChild(minus);
      qty.appendChild(el('span', null, String(item.qty)));
      qty.appendChild(plus);
      info.appendChild(qty);

      var rm = el('button', 'ci-remove', 'Remove');
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Remove ' + item.name + ' from cart');
      rm.addEventListener('click', function () { change(item.id, -item.qty); });

      li.appendChild(img);
      li.appendChild(info);
      li.appendChild(rm);
      list.appendChild(li);
    });

    var t = totals();
    countEl.textContent = t.qty > 99 ? '99+' : String(t.qty);
    countEl.classList.toggle('has-items', t.qty > 0);
    fab.setAttribute('aria-label', 'Open cart, ' + t.qty + (t.qty === 1 ? ' item' : ' items'));
    subtotalEl.textContent = money(t.sum);
    emptyMsg.hidden = cart.length > 0;
    checkoutBtn.disabled = cart.length === 0;
  }

  function change(id, delta) {
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) {
        cart[i].qty += delta;
        if (cart[i].qty <= 0) cart.splice(i, 1);
        break;
      }
    }
    save();
    render();
  }

  // The price and name shown on each card are the single source of truth,
  // so you only ever edit them in one place in index.html.
  function cardPrice(card) {
    var p = card.querySelector('.mm-price');
    var n = p ? parseInt(p.textContent.replace(/[^0-9]/g, ''), 10) : NaN;
    return isFinite(n) ? n : Number(card.getAttribute('data-price'));
  }
  function cardName(card) {
    var t = card.querySelector('.mm-title');
    return t ? t.textContent.trim() : card.getAttribute('data-name');
  }

  // Use the same photo the card shows (supports both loaded src and pending data-src).
  function cardImg(card) {
    var i = card.querySelector('.mm-img img');
    return (i && (i.getAttribute('src') || i.getAttribute('data-src'))) || card.getAttribute('data-img');
  }

  function add(card) {
    var id = card.getAttribute('data-id');
    var found = cart.filter(function (i) { return i.id === id; })[0];
    if (found) {
      found.qty += 1;
    } else {
      cart.push({
        id: id,
        name: cardName(card),
        price: cardPrice(card),
        img: cardImg(card),
        emoji: card.getAttribute('data-emoji'),
        qty: 1
      });
    }
    save();
    render();
    fab.classList.remove('is-bump');
    void fab.offsetWidth; // restart the animation
    fab.classList.add('is-bump');
  }

  document.querySelectorAll('.mm-add').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.mm-card');
      if (!card) return;
      add(card);
      btn.textContent = 'Added \u2713';
      btn.classList.add('is-added');
      clearTimeout(btn._t);
      btn._t = setTimeout(function () {
        btn.textContent = 'Add to cart';
        btn.classList.remove('is-added');
      }, 1200);
    });
  });

  function setOpen(open) {
    drawer.classList.toggle('is-open', open);
    overlay.classList.toggle('is-open', open);
    drawer.inert = !open;
    document.body.classList.toggle('cart-open', open);
    fab.setAttribute('aria-expanded', open);
    if (open) closeBtn.focus(); else fab.focus({ preventScroll: true });
  }
  function isOpen() { return drawer.classList.contains('is-open'); }

  fab.addEventListener('click', function () { setOpen(!isOpen()); });
  closeBtn.addEventListener('click', function () { setOpen(false); });
  overlay.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) setOpen(false);
  });

  // Hook for your real checkout: listen for this event and send cart items wherever you take orders.
  checkoutBtn.addEventListener('click', function () {
    document.dispatchEvent(new CustomEvent('cart:checkout', { detail: { items: cart, total: totals().sum } }));
  });

  // Keep saved carts in step with the menu: refresh name, price and photo from the
  // cards on the page, and drop dishes that are no longer on the menu.
  function syncWithMenu() {
    var cards = {};
    document.querySelectorAll('.mm-card').forEach(function (c) {
      cards[c.getAttribute('data-id')] = c;
    });
    cart = cart.filter(function (item) {
      var card = cards[item.id];
      if (!card) return false;
      item.name = cardName(card);
      item.price = cardPrice(card);
      item.img = cardImg(card);
      item.emoji = card.getAttribute('data-emoji');
      return true;
    });
    save();
  }

  syncWithMenu();
  render();
})();


/* ---------- Reservations: photos drift right as you scroll down, back left as you scroll up ---------- */
(function () {
  var media = document.querySelector('.rs-media');
  if (!media || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ticking = false;

  function update() {
    ticking = false;
    var r = media.getBoundingClientRect();
    var vh = window.innerHeight;
    var q = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
    media.style.setProperty('--q', Math.max(-1, Math.min(1, q)).toFixed(3));
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();

/* ---------- Footer year ---------- */
(function () {
  var y = document.getElementById('ft-year');
  if (y) y.textContent = new Date().getFullYear();
})();