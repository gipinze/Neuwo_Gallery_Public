(function () {
  'use strict';
  var DATA = JSON.parse(document.getElementById('data').textContent || '{}');
  var cats = DATA.categories || [], formats = DATA.formats || [], features = DATA.features || [];
  var catName = {}; cats.forEach(function (c) { catName[c.id] = c.title; });
  var $ = function (id) { return document.getElementById(id); };
  var state = { cat: 'all', q: '', list: formats.slice(), current: -1 };

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  var ICON_FILM = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
  var ICON_DESK = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 20h8M12 16v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var ICON_PHONE = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 18.5h2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var ICON_SPARK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" fill="currentColor"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="currentColor" opacity=".7"/></svg>';

  /* picture with neat placeholder until it loads */
  function picture(f, big, bare) {
    var ph = el('div', { class: 'ph', 'aria-hidden': 'true' }, bare ? [] : [el('small', { text: catName[f.category] || 'Neuwo' }), el('strong', { text: f.name })]);
    var img = el('img', { src: f.image, alt: big ? (f.name + ' format, shown step by step') : '', loading: big ? 'eager' : 'lazy', decoding: 'async', width: '1600', height: '1140' });
    img.addEventListener('load', function () { img.classList.add('ok'); ph.style.visibility = 'hidden'; });
    img.addEventListener('error', function () { img.remove(); });
    return [ph, img];
  }

  /* hero stats */
  var nFilms = formats.reduce(function (a, f) { return a + (f.films || []).length; }, 0);
  [[formats.length, 'ad formats'], [cats.length, 'families'], [features.length, 'smart features'], [nFilms, 'short films']].forEach(function (s) {
    $('hero-stats').appendChild(el('li', null, [el('b', { text: String(s[0]) }), el('span', { text: s[1] })]));
  });
  document.querySelectorAll('.hero-in > *').forEach(function (n, i) { n.classList.add('reveal'); n.style.animationDelay = (i * 70) + 'ms'; });

  /* hero art: three format pictures */
  ['interscroller', 'in-image', 'topscroll'].forEach(function (id) {
    var f = formats.find(function (x) { return x.id === id; }) || formats[0]; if (!f) return;
    $('hero-art').appendChild(el('div', { class: 'tile' }, picture(f, false, true)));
  });

  /* chips */
  function chip(id, label, n) {
    return el('button', { type: 'button', class: 'chip', 'data-cat': id, 'aria-pressed': String(state.cat === id), onclick: function () { state.cat = id; render(); } },
      [document.createTextNode(label), el('small', { text: String(n) })]);
  }
  function renderChips() {
    var box = $('chips'); box.textContent = '';
    box.appendChild(chip('all', 'All', formats.length));
    cats.forEach(function (c) { box.appendChild(chip(c.id, c.title, formats.filter(function (f) { return f.category === c.id; }).length)); });
  }

  function matches(f, q) {
    if (!q) return true;
    var hay = [f.name, f.pitch, (f.points || []).join(' '), catName[f.category], (f.films || []).map(function (x) { return x.label + ' ' + (x.device === 'phone' ? 'phone mobile' : 'desktop'); }).join(' ')].join(' ').toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
  }

  function card(f, i) {
    var thumb = el('div', { class: 'thumb' }, picture(f, false, true));
    var n = (f.films || []).length;
    if (n) thumb.appendChild(el('span', { class: 'film-badge', html: ICON_FILM + n + (n === 1 ? ' film' : ' films') }));
    var btn = el('button', { type: 'button', 'aria-label': f.name + ': open details', onclick: function () { open(i, btn); } }, [
      thumb,
      el('div', { class: 'body' }, [
        el('span', { class: 'cat', text: catName[f.category] || '' }),
        el('h3', { text: f.name }),
        f.pitch ? el('p', { text: f.pitch }) : null,
        el('span', { class: 'more', html: 'See the format <i aria-hidden="true">&rarr;</i>' })
      ])
    ]);
    var li = el('li', { class: 'card' }, [btn]);
    li.style.animationDelay = Math.min(i, 12) * 35 + 'ms';
    return li;
  }

  function render() {
    var q = state.q.trim().toLowerCase();
    state.list = formats.filter(function (f) { return (state.cat === 'all' || f.category === state.cat) && matches(f, q); });
    document.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-cat') === state.cat)); });
    var grid = $('grid'); grid.textContent = '';
    state.list.forEach(function (f, i) { grid.appendChild(card(f, i)); });
    $('empty').hidden = state.list.length > 0;
    $('count').textContent = state.list.length === formats.length ? formats.length + ' formats' : state.list.length + ' of ' + formats.length + ' formats';
  }

  /* features */
  features.forEach(function (f) {
    $('feat-grid').appendChild(el('li', { class: 'feat' }, [
      el('div', { class: 'dot', html: ICON_SPARK }),
      el('h3', { text: f.name }),
      f.pitch ? el('p', { text: f.pitch }) : null
    ]));
  });

  /* detail view */
  var dlg = $('detail'), lastFocus = null, film = { device: 'desktop', idx: 0 };
  function stopVideos() { dlg.querySelectorAll('video').forEach(function (v) { try { v.pause(); } catch (e) {} }); }

  function open(i, from) {
    var f = state.list[i]; if (!f) return;
    state.current = i; lastFocus = from || lastFocus;
    stopVideos();
    $('d-cat').textContent = (catName[f.category] || '') + '  ·  ' + (i + 1) + ' / ' + state.list.length;
    $('d-title').textContent = f.name;
    $('d-pitch').textContent = f.pitch || '';
    $('d-pitch').hidden = !f.pitch;
    var pts = $('d-points'); pts.textContent = '';
    (f.points || []).forEach(function (p) { pts.appendChild(el('li', { text: p })); });
    pts.hidden = !(f.points || []).length;
    var pic = $('d-pic'); pic.textContent = ''; picture(f, true).forEach(function (n) { pic.appendChild(n); });
    var films = f.films || [];
    var hasD = films.some(function (x) { return x.device === 'desktop'; }), hasP = films.some(function (x) { return x.device === 'phone'; });
    film.device = hasD ? (hasP && window.matchMedia('(max-width: 600px)').matches ? 'phone' : 'desktop') : 'phone';
    film.idx = 0;
    $('d-films').hidden = !films.length;
    var seg = $('d-seg'); seg.textContent = '';
    if (hasD && hasP) {
      [['desktop', 'Desktop', ICON_DESK], ['phone', 'Phone', ICON_PHONE]].forEach(function (d) {
        seg.appendChild(el('button', { type: 'button', 'data-dev': d[0], 'aria-pressed': String(film.device === d[0]), html: d[2] + d[1], onclick: function () { film.device = d[0]; film.idx = 0; renderFilms(f, true); } }));
      });
      seg.hidden = false;
    } else {
      seg.hidden = !films.length;
      if (films.length) seg.appendChild(el('button', { type: 'button', 'aria-pressed': 'true', disabled: 'disabled', html: (hasD ? ICON_DESK + 'Desktop' : ICON_PHONE + 'Phone') }));
    }
    renderFilms(f, false);
    if (!dlg.open) { dlg.showModal(); document.body.classList.add('locked'); }
    else { dlg.classList.remove('swap'); void dlg.offsetWidth; dlg.classList.add('swap'); }
    dlg.scrollTop = 0;
    try { history.replaceState(null, '', '#' + f.id); } catch (e) {}
  }

  function renderFilms(f, play) {
    stopVideos();
    var list = (f.films || []).filter(function (x) { return x.device === film.device; });
    $('d-seg').querySelectorAll('button[data-dev]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-dev') === film.device)); });
    var tabs = $('d-tabs'); tabs.textContent = '';
    if (list.length > 1) list.forEach(function (x, k) {
      tabs.appendChild(el('button', { type: 'button', 'aria-pressed': String(k === film.idx), text: x.label, onclick: function () { film.idx = k; renderFilms(f, true); } }));
    });
    var stage = $('d-stage'); stage.textContent = '';
    var x = list[film.idx]; if (!x) return;
    var v = el('video', { controls: '', muted: '', playsinline: '', preload: 'none', poster: x.poster, width: String(x.w), height: String(x.h), 'aria-label': x.label + ', ' + (x.device === 'phone' ? 'phone' : 'desktop') + ' film' }, [
      el('source', { src: x.webm, type: 'video/webm' }),
      el('source', { src: x.mp4, type: 'video/mp4' })
    ]);
    v.muted = true;
    var cap = el('p', { class: 'caption', 'aria-live': 'polite' });
    var last = -1;
    function showCap(force) {
      var t = v.currentTime, k = -1;
      (x.captions || []).forEach(function (c, j) { if (t + 0.05 >= c.t) k = j; });
      if (k === last && !force) return; last = k;
      var c = x.captions && x.captions[Math.max(k, 0)];
      cap.classList.add('fade');
      setTimeout(function () {
        cap.textContent = '';
        cap.appendChild(el('small', { text: x.label }));
        cap.appendChild(document.createTextNode(c ? c.text : ''));
        cap.classList.remove('fade');
      }, force ? 0 : 160);
    }
    v.addEventListener('timeupdate', function () { showCap(false); });
    v.addEventListener('seeked', function () { showCap(false); });
    var dev = el('div', { class: 'device ' + x.device }, [v]);
    stage.appendChild(dev); stage.appendChild(cap);
    showCap(true);
    if (play) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }

  function close() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', function () {
    stopVideos(); document.body.classList.remove('locked');
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  $('d-close').addEventListener('click', close);
  function step(d) { var n = state.list.length; if (!n) return; open((state.current + d + n) % n); }
  $('d-prev').addEventListener('click', function () { step(-1); });
  $('d-next').addEventListener('click', function () { step(1); });
  dlg.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|VIDEO/.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });

  /* search */
  var t;
  $('q').addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { state.q = e.target.value; render(); }, 120); });

  renderChips(); render();

  function fromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var i = formats.findIndex(function (f) { return f.id === id; });
    if (i < 0) return;
    state.cat = 'all'; state.q = ''; $('q').value = ''; render();
    open(i, null);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
