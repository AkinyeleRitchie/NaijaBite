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

  // Use the same photo the card shows (uses standard src attribute).
  function cardImg(card) {
    var i = card.querySelector('.mm-img img');
    return (i && i.getAttribute('src')) || card.getAttribute('data-img');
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

  // Checkout calls this after the order has been sent, so the cart starts fresh.
  document.addEventListener('cart:clear', function () {
    cart = [];
    save();
    render();
  });

  syncWithMenu();
  render();
})();


/* ---------- Checkout: sends the order to WhatsApp ----------
   Listens for the 'cart:checkout' event the cart fires, shows a short details form inside the
   cart drawer, then opens WhatsApp with the whole order written out. The panel is built here,
   so every page that has the cart gets it with no HTML changes. */
(function () {
  var NUMBER = '2347061848291';            // WhatsApp number, digits only with country code
  var SAVED = 'naijabite_customer';        // remembers name and phone for next time
  var drawer = document.getElementById('cart-drawer');
  var checkoutBtn = document.getElementById('cart-checkout');
  if (!drawer || !checkoutBtn) return;

  var panel = document.createElement('section');
  panel.className = 'co-panel';
  panel.id = 'co-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'co-title');
  panel.innerHTML =
    '<header class="co-head">' +
      '<button class="co-back" type="button" id="co-back">&larr; Back to cart</button>' +
      '<h3 id="co-title">Your details</h3>' +
    '</header>' +
    '<form class="co-form" id="co-form" novalidate>' +
      '<p class="co-sum" id="co-sum"></p>' +
      '<div class="co-field"><label for="co-name">Your name</label>' +
        '<input id="co-name" type="text" autocomplete="name" placeholder="e.g. Tola Adeyemi">' +
        '<span class="co-err" id="err-co-name" role="alert"></span></div>' +
      '<div class="co-field"><label for="co-phone">Phone <span>(optional)</span></label>' +
        '<input id="co-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="e.g. 0706 184 8291">' +
        '<span class="co-err" id="err-co-phone" role="alert"></span></div>' +
      '<div class="co-field"><span class="co-label" id="co-type-label">How do you want it?</span>' +
        '<div class="co-pills" role="group" aria-labelledby="co-type-label">' +
          '<button class="co-pill is-selected" type="button" data-type="Pickup" aria-pressed="true">Pickup</button>' +
          '<button class="co-pill" type="button" data-type="Delivery" aria-pressed="false">Delivery</button>' +
        '</div></div>' +
      '<div class="co-field" id="co-addr-wrap" hidden><label for="co-address">Delivery address</label>' +
        '<textarea id="co-address" rows="3" autocomplete="street-address" placeholder="House number, street and area in Ado Ekiti"></textarea>' +
        '<span class="co-err" id="err-co-address" role="alert"></span></div>' +
      '<div class="co-field"><label for="co-note">Note <span>(optional)</span></label>' +
        '<textarea id="co-note" rows="2" placeholder="Less pepper, extra spoon, anything we should know"></textarea></div>' +
      '<p class="co-hint" id="co-hint">We confirm your total and pickup time on WhatsApp.</p>' +
      '<button class="cart-checkout co-send" type="submit">Send order on WhatsApp</button>' +
    '</form>' +
    '<div class="co-done" id="co-done" hidden tabindex="-1">' +
      '<div class="co-check" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
      '<h3>Order ready in WhatsApp</h3>' +
      '<p>Tap <strong>Send</strong> in WhatsApp to place it. We will reply to confirm your total and when it will be ready.</p>' +
      '<a class="co-again" id="co-again" href="#" target="_blank" rel="noopener">WhatsApp did not open? Tap here</a>' +
      '<button class="cart-checkout" type="button" id="co-finish">Done</button>' +
    '</div>';
  drawer.appendChild(panel);

  var form = panel.querySelector('#co-form');
  var done = panel.querySelector('#co-done');
  var nameIn = panel.querySelector('#co-name');
  var phoneIn = panel.querySelector('#co-phone');
  var addrIn = panel.querySelector('#co-address');
  var addrWrap = panel.querySelector('#co-addr-wrap');
  var noteIn = panel.querySelector('#co-note');
  var hint = panel.querySelector('#co-hint');
  var sum = panel.querySelector('#co-sum');
  var again = panel.querySelector('#co-again');
  var pills = Array.prototype.slice.call(panel.querySelectorAll('.co-pill'));
  var order = { items: [], total: 0 };
  var type = 'Pickup';

  function money(n) { return '\u20A6' + Number(n).toLocaleString('en-NG'); }

  // Remember the customer's name and phone on this device
  try {
    var saved = JSON.parse(localStorage.getItem(SAVED));
    if (saved) { nameIn.value = saved.name || ''; phoneIn.value = saved.phone || ''; }
  } catch (e) {}

  function setType(t) {
    type = t;
    pills.forEach(function (p) {
      var on = p.getAttribute('data-type') === t;
      p.classList.toggle('is-selected', on);
      p.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var delivery = t === 'Delivery';
    addrWrap.hidden = !delivery;
    hint.textContent = delivery
      ? 'We confirm your total, delivery fee and time on WhatsApp.'
      : 'We confirm your total and pickup time on WhatsApp.';
  }
  pills.forEach(function (p) {
    p.addEventListener('click', function () { setType(p.getAttribute('data-type')); });
  });

  function setErr(input, msg) {
    panel.querySelector('#err-' + input.id).textContent = msg;
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }
  [nameIn, phoneIn, addrIn].forEach(function (inp) {
    inp.addEventListener('input', function () { setErr(inp, ''); });
  });

  function validate() {
    var bad = null;
    var phone = phoneIn.value.trim();
    setErr(nameIn, ''); setErr(phoneIn, ''); setErr(addrIn, '');
    if (nameIn.value.trim().length < 2) { setErr(nameIn, 'Please enter your name.'); bad = bad || nameIn; }
    if (phone && phone.replace(/\D/g, '').length < 10) { setErr(phoneIn, 'Enter a full phone number, or leave it blank.'); bad = bad || phoneIn; }
    if (type === 'Delivery' && addrIn.value.trim().length < 8) { setErr(addrIn, 'Please enter your delivery address.'); bad = bad || addrIn; }
    if (bad) { bad.focus(); return false; }
    return true;
  }

  function buildMessage() {
    var lines = ['Hello NaijaBite, I would like to place an order.', '', 'ORDER'];
    order.items.forEach(function (i) {
      lines.push(i.qty + ' x ' + i.name + ' - ' + money(i.qty * i.price));
    });
    lines.push('', 'Subtotal: ' + money(order.total), '', 'Type: ' + type, 'Name: ' + nameIn.value.trim());
    if (phoneIn.value.trim()) lines.push('Phone: ' + phoneIn.value.trim());
    if (type === 'Delivery') lines.push('Address: ' + addrIn.value.trim());
    if (noteIn.value.trim()) lines.push('Note: ' + noteIn.value.trim());
    return lines.join('\n');
  }

  function openPanel() {
    form.hidden = false;
    done.hidden = true;
    panel.querySelector('#co-title').textContent = 'Your details';
    var n = 0;
    order.items.forEach(function (i) { n += i.qty; });
    sum.textContent = n + (n === 1 ? ' item' : ' items') + ' \u00B7 ' + money(order.total);
    panel.hidden = false;
    nameIn.focus();
  }
  function closePanel(refocus) {
    panel.hidden = true;
    if (refocus) checkoutBtn.focus();
  }

  document.addEventListener('cart:checkout', function (e) {
    var d = e.detail || {};
    if (!d.items || !d.items.length) return;
    // take a copy so later cart changes cannot alter the order being sent
    order = { items: d.items.map(function (i) { return { name: i.name, price: i.price, qty: i.qty }; }), total: d.total };
    openPanel();
  });

  panel.querySelector('#co-back').addEventListener('click', function () { closePanel(true); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    var url = 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(buildMessage());
    window.open(url, '_blank', 'noopener');
    again.href = url;
    try { localStorage.setItem(SAVED, JSON.stringify({ name: nameIn.value.trim(), phone: phoneIn.value.trim() })); } catch (err) {}
    document.dispatchEvent(new CustomEvent('cart:clear'));
    noteIn.value = '';
    form.hidden = true;
    done.hidden = false;
    panel.querySelector('#co-title').textContent = 'Thank you';
    done.focus();
  });

  panel.querySelector('#co-finish').addEventListener('click', function () {
    closePanel(false);
    document.getElementById('cart-close').click();
  });

  // Closing the drawer (X, overlay or Escape) also resets the panel
  new MutationObserver(function () {
    if (!drawer.classList.contains('is-open')) closePanel(false);
  }).observe(drawer, { attributes: true, attributeFilter: ['class'] });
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

/* ---------- Footer: white particles drifting up, down and all around ---------- */
(function () {
  var footer = document.querySelector('.site-footer');
  var canvas = footer && footer.querySelector('.ft-particles');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = 0, h = 0, dots = [], running = false, raf = 0, last = 0;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function make() {
    var angle = Math.random() * Math.PI * 2;   // any direction: up, down, sideways
    var speed = rand(8, 28);                   // px per second
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: rand(0.8, 2.8),
      a: rand(0.25, 0.85),
      ph: Math.random() * Math.PI * 2,         // wobble phase
      ws: rand(0.4, 1.2),                      // wobble speed
      wa: rand(6, 22),                         // wobble amount
      tw: rand(0.5, 1.5)                       // twinkle speed
    };
  }

  function resize() {
    var r = footer.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.max(30, Math.min(110, Math.round((w * h) / 9000)));
    dots = [];
    for (var i = 0; i < count; i++) dots.push(make());
    draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      var x = d.x + Math.sin(t * d.ws + d.ph) * d.wa;
      var y = d.y + Math.cos(t * d.ws * 0.8 + d.ph) * d.wa * 0.6;
      var tw = 0.65 + 0.35 * Math.sin(t * d.tw + d.ph);
      ctx.globalAlpha = d.a * tw;
      ctx.beginPath();
      ctx.arc(x, y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function step(now) {
    if (!running) return;
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      // wrap around the edges so they keep flowing everywhere
      if (d.x < -30) d.x = w + 30; else if (d.x > w + 30) d.x = -30;
      if (d.y < -30) d.y = h + 30; else if (d.y > h + 30) d.y = -30;
    }
    draw(now / 1000);
    raf = requestAnimationFrame(step);
  }

  function start() {
    if (running || reduce) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(step);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  resize();
  var resizeT;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(resize, 150);
  });

  // only animate while the footer is on screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries[0].isIntersecting ? start() : stop();
    }).observe(footer);
  } else {
    start();
  }
})();

/* ---------- Footer year ---------- */
(function () {
  var y = document.getElementById('ft-year');
  if (y) y.textContent = new Date().getFullYear();
})();