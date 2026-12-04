/* Menu page only. Nav, scroll reveal, the cart and footer particles live in your app.js.
   Edit dishes, prices and descriptions in the MENU list below. Prices are numbers in naira.

   Load this file BEFORE app.js (see the bottom of menu.html). It draws the dishes first,
   and app.js then picks up each dish's hidden "twin" card and wires it to your existing cart,
   so app.js needs no changes for the menu page itself. */
(function () {
  'use strict';

  /* Optional dish photos: put images/menu/<id>.webp (for example images/menu/amala.webp).
     A dish without a photo shows its emoji. Set to false to skip looking for photos. */
  var PHOTOS = true;
  var IMG_DIR = 'images/menu/';

  var MENU = [
    {
      id: 'rice',
      items: [
        { id: 'jollof-rice', name: 'Jollof rice', price: 2000, unit: 'per plate', emoji: '\uD83C\uDF5B', popular: true, desc: 'Smoky party-style jollof, cooked slow in a rich pepper base.' },
        { id: 'fried-rice', name: 'Fried rice', price: 2200, unit: 'per plate', emoji: '\uD83C\uDF5A', desc: 'Rice tossed with mixed vegetables, liver and spices.' },
        { id: 'white-rice', name: 'White rice', price: 1500, unit: 'per plate', emoji: '\uD83C\uDF5A', desc: 'Fluffy steamed rice, perfect with stew or soup.' },
        { id: 'ofada-rice', name: 'Ofada rice', price: 2500, unit: 'per plate', emoji: '\uD83C\uDF5B', desc: 'Local ofada rice served with spicy ofada sauce.' },
        { id: 'chinese-rice', name: 'Chinese rice', price: 2500, unit: 'per plate', emoji: '\uD83E\uDD62', desc: 'Wok-style rice with vegetables, egg and soy seasoning.' }
      ]
    },
    {
      id: 'swallow',
      items: [
        { id: 'amala', name: 'Amala', price: 1500, unit: 'per wrap', emoji: '\uD83E\uDD63', popular: true, desc: 'Smooth yam-flour amala, stirred hot and wrapped to order.' },
        { id: 'pounded-yam', name: 'Pounded yam', price: 2000, unit: 'per wrap', emoji: '\uD83C\uDF60', popular: true, desc: 'Fresh yam, pounded soft and stretchy.' },
        { id: 'fufu', name: 'Fufu', price: 1500, unit: 'per wrap', emoji: '\uD83E\uDD63', desc: 'Light, fluffy cassava fufu.' },
        { id: 'eba', name: 'Eba', price: 1200, unit: 'per wrap', emoji: '\uD83E\uDD63', desc: 'Golden garri swallow, firm and hot.' },
        { id: 'semo', name: 'Semo', price: 1500, unit: 'per wrap', emoji: '\uD83E\uDD63', desc: 'Smooth semolina swallow, served steaming.' }
      ]
    },
    {
      id: 'soups',
      items: [
        { id: 'ewedu', name: 'Ewedu', price: 1000, unit: 'per bowl', emoji: '\uD83C\uDF72', desc: 'Silky jute-leaf soup, blended fresh.' },
        { id: 'egusii', name: 'Egusi', price: 2500, unit: 'per bowl', emoji: '\uD83C\uDF72', popular: true, desc: 'Ground melon seed soup cooked with leafy greens.' },
        { id: 'gbegiri', name: 'Gbegiri', price: 1200, unit: 'per bowl', emoji: '\uD83C\uDF72', popular: true, desc: 'Smooth bean soup. Perfect with ewedu and amala.' },
        { id: 'efo-riro', name: 'Efo riro', price: 2000, unit: 'per bowl', emoji: '\uD83E\uDD6C', desc: 'Rich vegetable soup in a peppery stew base.' },
        { id: 'okra', name: 'Okra soup', price: 1800, unit: 'per bowl', emoji: '\uD83C\uDF72', desc: 'Thick, silky okra soup with a kick of pepper.' },
        { id: 'ogbono', name: 'Ogbono', price: 2000, unit: 'per bowl', emoji: '\uD83C\uDF72', desc: 'Draw soup made with ground ogbono seed.' }
      ]
    },
    {
      id: 'proteins',
      items: [
        { id: 'beef', name: 'Beef', price: 800, unit: 'per piece', emoji: '\uD83E\uDD69', desc: 'Tender beef simmered in our rich stew.' },
        { id: 'goat-meat', name: 'Goat meat', price: 1500, unit: 'per piece', emoji: '\uD83C\uDF56', desc: 'Slow-cooked until it falls off the bone.' },
        { id: 'fried-chicken', name: 'Fried chicken', price: 3000, unit: 'per piece', emoji: '\uD83C\uDF57', desc: 'Seasoned, crisp outside and juicy inside.' },
        { id: 'turkey', name: 'Turkey', price: 4500, unit: 'per piece', emoji: '\uD83C\uDF57', desc: 'Well-seasoned turkey, fried golden.' },
        { id: 'catfish', name: 'Peppered catfish', price: 4500, unit: 'per portion', emoji: '\uD83D\uDC1F', desc: 'Smoky catfish in a hot pepper sauce.' },
        { id: 'ponmo', name: 'Ponmo', price: 500, unit: 'per piece', emoji: '\uD83C\uDF56', desc: 'Soft, well-seasoned cow skin.' },
        { id: 'gizzard', name: 'Peppered gizzard', price: 2500, unit: 'per portion', emoji: '\uD83C\uDF57', desc: 'Chicken gizzard tossed in spicy pepper sauce.' },
        { id: 'suya', name: 'Suya', price: 3000, unit: 'per portion', emoji: '\uD83C\uDF62', popular: true, desc: 'Grilled beef rubbed with yaji spice, onions and tomato.' }
      ]
    },
    {
      id: 'drinks',
      items: [
        { id: 'hollandia', name: 'Hollandia yoghurt', price: 1500, unit: 'per bottle', emoji: '\uD83E\uDD5B', desc: 'Chilled drinking yoghurt.' },
        { id: 'coke', name: 'Coke', price: 700, unit: 'per bottle', emoji: '\uD83E\uDD64', desc: 'Ice-cold and fizzy.' },
        { id: 'fanta', name: 'Fanta', price: 700, unit: 'per bottle', emoji: '\uD83E\uDD64', desc: 'Sweet, bright orange soda.' },
        { id: 'teem', name: 'Teem', price: 700, unit: 'per bottle', emoji: '\uD83E\uDD64', desc: 'Crisp lemon-lime soda.' },
        { id: 'schweppes', name: 'Schweppes', price: 700, unit: 'per bottle', emoji: '\uD83E\uDD64', desc: 'Dry, bubbly and refreshing.' },
        { id: 'sprite', name: 'Sprite', price: 700, unit: 'per bottle', emoji: '\uD83E\uDD64', desc: 'Clear, crisp lemon-lime.' },
        { id: 'malta', name: 'Malta Guinness', price: 900, unit: 'per bottle', emoji: '\uD83E\uDD64', desc: 'Rich, malty and non-alcoholic.' },
        { id: 'chapman', name: 'Chapman', price: 2500, unit: 'per glass', emoji: '\uD83C\uDF79', desc: 'Fruity, fizzy and alcohol-free.' },
        { id: 'zobo', name: 'Zobo', price: 1200, unit: 'per glass', emoji: '\uD83C\uDF79', desc: 'Hibiscus drink with ginger, served cold.' },
        { id: 'water', name: 'Bottled water', price: 300, unit: 'per bottle', emoji: '\uD83D\uDCA7', desc: 'Cold and plain.' }
      ]
    },
    {
      id: 'snacks',
      items: [
        { id: 'bread', name: 'Fresh bread', price: 1500, unit: 'per loaf', tag: 'Bread', emoji: '\uD83C\uDF5E', desc: 'Soft sliced loaf, baked fresh.' },
        { id: 'meat-pie', name: 'Meat pie', price: 1000, unit: 'each', tag: 'Pastry', emoji: '\uD83E\uDD67', popular: true, desc: 'Flaky pastry packed with spiced minced meat.' },
        { id: 'sausage-roll', name: 'Sausage roll', price: 800, unit: 'each', tag: 'Pastry', emoji: '\uD83E\uDD50', desc: 'Buttery pastry wrapped around a juicy sausage.' },
        { id: 'egg-roll', name: 'Egg roll', price: 800, unit: 'each', tag: 'Pastry', emoji: '\uD83E\uDD50', desc: 'Soft dough around a whole boiled egg.' },
        { id: 'doughnut', name: 'Doughnut', price: 900, unit: 'each', tag: 'Pastry', emoji: '\uD83C\uDF69', desc: 'Light, sugary and freshly fried.' },
        { id: 'puff-puff', name: 'Puff-puff', price: 500, unit: 'per bag', tag: 'Snack', emoji: '\uD83E\uDDC6', desc: 'Golden, pillowy dough balls.' },
        { id: 'chin-chin', name: 'Chin chin', price: 850, unit: 'per pack', tag: 'Snack', emoji: '\uD83C\uDF6A', desc: 'Crunchy, lightly sweet and moreish.' },
        { id: 'cake-slize', name: 'Cake slice', price: 2500, unit: 'per slice', tag: 'Cake', emoji: '\uD83C\uDF70', desc: 'Soft, moist cake cut fresh.' }
      ]
    }
  ];

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function money(n) { return '\u20A6' + Number(n).toLocaleString('en-NG'); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- The add to cart button ----------
     Rest: gold pill, round knob on the left.
     Hover: a fill sweeps across while the knob glides to the right.
     Click: the knob turns into a check, the label flips to "Added", sparks burst
     and a copy of the dish flies into the cart button. */
  var ADD_HTML =
    '<span class="mn-add-fill"></span>' +
    '<span class="mn-add-knob"><svg class="mn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path class="mn-ico-plus" d="M12 5v14M5 12h14"/>' +
    '<path class="mn-ico-check" d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg></span>' +
    '<span class="mn-add-label"><span class="mn-add-roll"><span>Add to cart</span><span aria-hidden="true">Added</span></span></span>';

  /* Each dish gets a hidden twin that uses your cart's own classes (.mm-card, .mm-title,
     .mm-price, .mm-add). app.js binds to the twin; our button just clicks it. */
  var stubs = el('div', 'mn-stubs');
  stubs.setAttribute('aria-hidden', 'true');
  stubs.style.display = 'none';

  function buildStub(item) {
    var s = el('div', 'mm-card');
    s.setAttribute('data-id', item.id);
    s.setAttribute('data-name', item.name);
    s.setAttribute('data-price', item.price);
    s.setAttribute('data-img', PHOTOS ? IMG_DIR + item.id + '.webp' : '');
    s.setAttribute('data-emoji', item.emoji);
    s.appendChild(el('span', 'mm-title', item.name));
    s.appendChild(el('span', 'mm-price', money(item.price)));
    var a = el('button', 'mm-add', 'Add to cart');
    a.type = 'button';
    s.appendChild(a);
    stubs.appendChild(s);
    return a;
  }

  function buildAdd(item, twin) {
    var b = el('button', 'mn-add');
    b.type = 'button';
    b.setAttribute('aria-label', 'Add ' + item.name + ' to cart');
    b.innerHTML = ADD_HTML; // fixed markup, no dish data inside
    b.addEventListener('click', function () { onAdd(item, b, twin); });
    return b;
  }

  function buildCard(item, index) {
    var card = el('article', 'mn-card');
    card.setAttribute('data-id', item.id);
    card.style.setProperty('--i', index % 2);

    var chip = el('span', 'mn-chip');
    card.appendChild(chip);

    var thumb = el('div', 'mn-thumb');
    thumb.appendChild(el('span', 'mn-emoji', item.emoji));
    if (PHOTOS) {
      var img = document.createElement('img');
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', function () { img.remove(); });
      img.src = IMG_DIR + item.id + '.webp';
      thumb.appendChild(img);
    }
    card.appendChild(thumb);

    var body = el('div', 'mn-body');
    var top = el('div', 'mn-top');
    top.appendChild(el('h3', 'mn-name', item.name));
    var leader = el('span', 'mn-leader');
    leader.setAttribute('aria-hidden', 'true');
    top.appendChild(leader);
    top.appendChild(el('span', 'mn-price', money(item.price)));
    body.appendChild(top);

    if (item.desc) body.appendChild(el('p', 'mn-desc', item.desc));

    var meta = el('div', 'mn-meta');
    if (item.popular) meta.appendChild(el('span', 'mn-pill is-hot', 'Popular'));
    if (item.tag) meta.appendChild(el('span', 'mn-pill', item.tag));
    if (item.unit) meta.appendChild(el('span', 'mn-unit', item.unit));
    if (meta.childNodes.length) body.appendChild(meta);

    var foot = el('div', 'mn-foot');
    foot.appendChild(buildAdd(item, buildStub(item)));
    body.appendChild(foot);

    card.appendChild(body);
    return card;
  }

  /* ---------- Render ---------- */
  MENU.forEach(function (cat) {
    var grid = document.querySelector('.mn-grid[data-cat="' + cat.id + '"]');
    if (!grid) return;
    cat.items.forEach(function (item, i) { grid.appendChild(buildCard(item, i)); });
  });
  document.body.appendChild(stubs);

  /* ---------- Cards rise in as they scroll into view ---------- */
  var cards = document.querySelectorAll('.mn-card');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    cards.forEach(function (c) { io.observe(c); });
  } else {
    cards.forEach(function (c) { c.classList.add('is-in'); });
  }

  /* ---------- Adding to the cart (the cart itself lives in app.js) ---------- */
  var live = document.getElementById('mn-live');

  function onAdd(item, btn, twin) {
    var card = btn.closest('.mn-card');

    twin.click();   // app.js adds the dish to your cart (and saves it)
    updateChips();

    if (!reduce) { sparks(btn); fly(btn, card, item); }

    btn.classList.add('is-added');
    btn.classList.remove('is-pop');
    void btn.offsetWidth; // restart the pop
    btn.classList.add('is-pop');
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.classList.remove('is-added', 'is-pop'); }, 1700);

    if (live) live.textContent = item.name + ' added to cart';
  }

  // Wiggle the round cart button again when the flying dish lands
  function bumpFab() {
    var fab = document.getElementById('cart-toggle');
    if (!fab) return;
    fab.classList.remove('is-bump');
    void fab.offsetWidth;
    fab.classList.add('is-bump');
  }

  // A round copy of the dish arcs up and into the cart button
  function fly(btn, card, item) {
    var fab = document.getElementById('cart-toggle');
    var knob = btn.querySelector('.mn-add-knob');
    var dot = el('div', 'mn-fly');
    if (!fab || !knob || typeof dot.animate !== 'function') return;

    var img = card.querySelector('.mn-thumb img');
    if (img && img.complete && img.naturalWidth) {
      dot.style.backgroundImage = 'url("' + img.src + '")';
    } else {
      dot.textContent = item.emoji;
    }
    document.body.appendChild(dot);

    var size = 46;
    var a = knob.getBoundingClientRect();
    var b = fab.getBoundingClientRect();
    var sx = a.left + a.width / 2 - size / 2, sy = a.top + a.height / 2 - size / 2;
    var ex = b.left + b.width / 2 - size / 2, ey = b.top + b.height / 2 - size / 2;
    var mx = sx + (ex - sx) * 0.5, my = Math.min(sy, ey) - 110;

    var anim = dot.animate([
      { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(.5)', opacity: 0 },
      { transform: 'translate(' + sx + 'px,' + (sy - 16) + 'px) scale(1.12)', opacity: 1, offset: 0.14 },
      { transform: 'translate(' + mx + 'px,' + my + 'px) scale(1)', opacity: 1, offset: 0.55 },
      { transform: 'translate(' + ex + 'px,' + ey + 'px) scale(.26)', opacity: 0.6 }
    ], { duration: 820, easing: 'cubic-bezier(.45,.05,.4,1)' });
    anim.onfinish = function () { dot.remove(); bumpFab(); };
  }

  // A small burst of gold, pepper and cream dots from the knob
  function sparks(btn) {
    var knob = btn.querySelector('.mn-add-knob');
    if (!knob || typeof knob.animate !== 'function') return;
    var r = knob.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var colors = ['#f0a81c', '#d6281f', '#fdf3cf', '#ffbd3a'];
    var count = 9;
    for (var i = 0; i < count; i++) {
      var s = el('i', 'mn-spark');
      s.style.background = colors[i % colors.length];
      document.body.appendChild(s);
      var ang = (Math.PI * 2 / count) * i + Math.random() * 0.5;
      var dist = 34 + Math.random() * 28;
      var an = s.animate([
        { transform: 'translate(' + cx + 'px,' + cy + 'px) scale(1)', opacity: 1 },
        { transform: 'translate(' + (cx + Math.cos(ang) * dist) + 'px,' + (cy + Math.sin(ang) * dist) + 'px) scale(0)', opacity: 0 }
      ], { duration: 520 + Math.random() * 180, easing: 'cubic-bezier(.2,.8,.3,1)' });
      an.onfinish = (function (n) { return function () { n.remove(); }; })(s);
    }
  }

  /* ---------- "2 in cart" chip on each dish (read from your saved cart) ---------- */
  function savedCart() {
    try {
      var c = JSON.parse(localStorage.getItem('naijabite_cart'));
      return Array.isArray(c) ? c : [];
    } catch (e) { return []; }
  }
  function updateChips() {
    var qty = {};
    savedCart().forEach(function (i) { qty[i.id] = i.qty; });
    cards.forEach(function (card) {
      var q = qty[card.getAttribute('data-id')] || 0;
      var chip = card.querySelector('.mn-chip');
      chip.textContent = q > 0 ? q + ' in cart' : '';
      chip.classList.toggle('has-qty', q > 0);
    });
  }
  // The cart panel's + / − / Remove buttons change quantities too
  var drawer = document.getElementById('cart-drawer');
  if (drawer) drawer.addEventListener('click', function () { setTimeout(updateChips, 0); });
  updateChips();

  /* ---------- Category tabs: highlight the section you are reading ---------- */
  var tabsBar = document.querySelector('.mn-tabs');
  var tabsIn = document.querySelector('.mn-tabs-in');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.mn-tabs a'));
  var sections = tabs.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var current = -1, ticking = false;

  function setActive(idx) {
    if (idx === current) return;
    current = idx;
    tabs.forEach(function (a, i) {
      a.classList.toggle('is-active', i === idx);
      if (i === idx) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (idx > -1 && tabsIn && tabsIn.scrollWidth > tabsIn.clientWidth) {
      var a = tabs[idx];
      tabsIn.scrollTo({ left: a.offsetLeft - (tabsIn.clientWidth - a.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  function spy() {
    ticking = false;
    if (!tabsBar) return;
    var line = tabsBar.getBoundingClientRect().bottom + 80;
    var idx = -1;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) idx = i; });
    setActive(idx);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  spy();
})();
