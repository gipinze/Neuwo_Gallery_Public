/* Loaded as a module after the Neuwo Web UI Library's neuwo.js, so the <neuwo-*> elements are defined when this runs. */
(function () {
  'use strict';
  var DATA = JSON.parse(document.getElementById('data').textContent || '{}');
  var cats = DATA.categories || [], formats = DATA.formats || [], features = DATA.features || [];
  var catName = {}, catOpt = {}; cats.forEach(function (c) { catName[c.id] = c.title; catOpt[c.id] = !!c.optional; });
  /* "Sticky footer (adhesion / anchor ad)": the name with its market name in brackets */
  function full(f) { return f.market ? f.name + ' (' + f.market + ')' : f.name; }
  var $ = function (id) { return document.getElementById(id); };
  var state = { cat: 'all', q: '', list: formats.slice(), current: -1 };

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  var ICON_FILM = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
  var ICON_SPARK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" fill="currentColor"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="currentColor" opacity=".7"/></svg>';

  /* a toggle pill: <neuwo-button> carrying aria-pressed (the element copies aria-* onto its <button>) */
  function pill(label, pressed, onclick, count) {
    return el('neuwo-button', { variant: 'glass', size: 'sm', 'aria-pressed': String(pressed), onclick: onclick },
      [label, count != null ? el('span', { class: 'pill-group__count', text: String(count) }) : null]);
  }
  function badge(text, attrs) { return el('neuwo-badge', attrs || {}, [text]); }

  /* picture with a placeholder until it loads; "soon" formats show only the placeholder and never request the file */
  function picture(f, big, bare) {
    if (f.soon) return [el('div', { class: 'visual__placeholder visual__placeholder--soon neuwo-background__gradient', role: big ? 'img' : null, 'aria-label': big ? (f.name + ': picture coming soon') : null, 'aria-hidden': big ? null : 'true' }, [
      el('span', { class: 'neuwo-eyebrow visual__placeholder-kicker', text: 'Coming soon' }),
      el('strong', { class: 'visual__placeholder-name', text: f.name })
    ])];
    var ph = el('div', { class: 'visual__placeholder neuwo-background__gradient', 'aria-hidden': 'true' }, bare ? [] : [
      el('span', { class: 'neuwo-eyebrow visual__placeholder-kicker', text: catName[f.category] || 'Neuwo' }),
      el('strong', { class: 'visual__placeholder-name', text: f.name })
    ]);
    var img = el('img', { class: 'visual__img', src: f.image, alt: big ? (f.name + ', shown on a page') : '', loading: big ? 'eager' : 'lazy', decoding: 'async', width: '1800', height: '720' });
    img.addEventListener('load', function () { img.classList.add('is-loaded'); ph.style.visibility = 'hidden'; });
    img.addEventListener('error', function () { img.remove(); });
    return [ph, img];
  }

  /* hero stats */
  var nFilms = formats.reduce(function (a, f) { return a + (f.films || []).length; }, 0);
  var nFam = cats.filter(function (c) { return !c.optional; }).length;
  if ($('hero-stats')) [[formats.length, 'ad formats'], [nFam, 'families'], [features.length, 'smart features'], [nFilms, 'short films']].forEach(function (s) {
    $('hero-stats').appendChild(el('li', { class: 'stats-panel__cell' }, [
      el('span', { class: 'stats-panel__num', text: String(s[0]) }),
      el('span', { class: 'stats-panel__desc', text: s[1] })
    ]));
  });
  document.querySelectorAll('.hero__text > *').forEach(function (n, i) { n.style.animationDelay = (i * 70) + 'ms'; });

  /* hero art: three format pictures */
  if ($('hero-art')) ['interscroller', 'in-image', 'topscroll'].forEach(function (id) {
    var f = formats.find(function (x) { return x.id === id; }) || formats[0]; if (!f) return;
    $('hero-art').appendChild(el('div', { class: 'hero__tile' }, picture(f, false, true)));
  });

  /* family filter */
  function renderChips() {
    var box = $('chips'); box.textContent = '';
    [{ id: 'all', title: 'All' }].concat(cats).forEach(function (c) {
      var n = c.id === 'all' ? formats.length : formats.filter(function (f) { return f.category === c.id; }).length;
      var b = pill(c.optional ? c.title + ' (optional)' : c.title, state.cat === c.id, function () { state.cat = c.id; render(); }, n);
      b.setAttribute('data-cat', c.id);
      box.appendChild(b);
    });
  }

  function matches(f, q) {
    if (!q) return true;
    var hay = [f.name, f.market || '', f.optional ? 'optional next level' : '', f.pitch, (f.points || []).join(' '), catName[f.category], (f.films || []).map(function (x) { return x.label + ' ' + (x.device === 'phone' ? 'phone mobile' : x.device); }).join(' ')].join(' ').toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
  }

  function card(f, i) {
    var thumb = el('span', { class: 'format-card__thumb' }, picture(f, false, true));
    var n = (f.films || []).length, fb = null;
    if (n) { // in the tag row (8 Dec 2026): on the picture it covered the phone of the wireframe still
      fb = el('neuwo-badge', { class: 'format-card__films', variant: 'green', size: 's', html: ICON_FILM });
      fb.appendChild(document.createTextNode(n + (n === 1 ? ' film' : ' films')));
    }
    var btn = el('button', { type: 'button', class: 'format-card__button', 'aria-label': full(f) + ': open details', onclick: function () { open(i, btn); } }, [
      thumb,
      el('span', { class: 'format-card__body' }, [
        el('span', { class: 'format-card__badges' }, [
          badge(catName[f.category] || '', { size: 's', uppercase: '' }),
          f.optional ? badge('Optional', { size: 's', uppercase: '', variant: 'green' }) : null,
          f.soon ? badge('Coming soon', { size: 's', uppercase: '', borderless: '' }) : null,
          fb
        ]),
        el('h3', { class: 'format-card__title' }, [f.name, f.market ? el('span', { class: 'format-card__market', text: ' (' + f.market + ')' }) : null]),
        f.pitch ? el('p', { class: 'format-card__text', text: f.pitch }) : null,
        el('span', { class: 'format-card__more', html: 'See the format <span class="format-card__arrow" aria-hidden="true">&rarr;</span>' })
      ])
    ]);
    var li = el('li', { class: 'format-card' }, [btn]);
    li.style.animationDelay = Math.min(i, 12) * 35 + 'ms';
    return li;
  }

  function render() {
    var q = state.q.trim().toLowerCase();
    state.list = formats.filter(function (f) { return (state.cat === 'all' || f.category === state.cat) && matches(f, q); });
    $('chips').querySelectorAll('neuwo-button').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-cat') === state.cat)); });
    var grid = $('grid'); grid.textContent = '';
    state.list.forEach(function (f, i) { grid.appendChild(card(f, i)); });
    $('empty').hidden = state.list.length > 0;
    $('count').textContent = state.list.length === formats.length ? formats.length + ' formats' : state.list.length + ' of ' + formats.length + ' formats';
  }

  /* features */
  if ($('feat-grid')) features.forEach(function (f) {
    $('feat-grid').appendChild(el('li', { class: 'feature-card' }, [
      el('span', { class: 'feature-card__icon', html: ICON_SPARK }),
      el('h3', { class: 'feature-card__title', text: f.name }),
      f.pitch ? el('p', { class: 'feature-card__text', text: f.pitch }) : null
    ]));
  });

  /* detail view */
  var dlg = $('detail'), lastFocus = null, film = { device: 'desktop', idx: 0 };
  function stopVideos() { dlg.querySelectorAll('video').forEach(function (v) { try { v.pause(); } catch (e) {} }); }

  function open(i, from) {
    var f = state.list[i]; if (!f) return;
    state.current = i; lastFocus = from || lastFocus;
    stopVideos();
    $('d-cat').textContent = (catName[f.category] || '') + (f.optional ? ' · optional' : '');
    $('d-pos').textContent = (i + 1) + ' / ' + state.list.length;
    $('d-title').textContent = full(f);
    $('d-pitch').textContent = f.pitch || '';
    $('d-pitch').hidden = !f.pitch;
    var pts = $('d-points'); pts.textContent = '';
    (f.points || []).forEach(function (p) { pts.appendChild(el('li', null, [badge(p, { variant: 'green' })])); });
    pts.hidden = !(f.points || []).length;
    var pic = $('d-pic'); pic.textContent = ''; picture(f, true).forEach(function (n) { pic.appendChild(n); });
    // 20 Dec 2026: a card can list its parts ("sections": name, text, small picture), e.g. the Companion card's widgets
    var secs = f.sections || [], sg = $('d-secs-grid');
    if (sg) { $('d-secs').hidden = !secs.length; sg.textContent = '';
      $('d-secs-note').textContent = f.sectionsNote || ''; $('d-secs-note').hidden = !f.sectionsNote; }
    if (sg) secs.forEach(function (x) {
      sg.appendChild(el('li', { class: 'sec' }, [
        el('img', { class: 'sec__img', src: x.image, alt: '', loading: 'lazy', decoding: 'async', width: '900', height: '540' }),
        el('strong', { class: 'sec__name', text: x.name }),
        el('span', { class: 'sec__text', text: x.text })
      ]));
    });
    var films = f.films || [];
    // devices in this order (8 Dec 2026: + tablet); the first one present, or the phone on a narrow screen
    var DEVS = [['desktop', 'Desktop'], ['tablet', 'Tablet'], ['phone', 'Phone']];
    var present = DEVS.filter(function (d) { return films.some(function (x) { return x.device === d[0]; }); });
    var narrow = window.matchMedia('(max-width: 37.5rem)').matches;
    film.device = present.length ? present[0][0] : 'desktop';
    if (narrow && present.some(function (d) { return d[0] === 'phone'; })) film.device = 'phone';
    film.idx = 0;
    $('d-films').hidden = !films.length;
    var seg = $('d-seg'); seg.textContent = '';
    if (present.length > 1) {
      var s = el('neuwo-segmented', { name: 'device', label: 'Device', value: film.device, 'no-error-line': '' },
        present.map(function (d) { return el('option', { value: d[0], text: d[1] }); }));
      s.addEventListener('change', function () { film.device = s.value; film.idx = 0; renderFilms(f, true); });
      seg.appendChild(s);
    } else if (films.length) {
      seg.appendChild(badge(present[0][1]));
    }
    renderFilms(f, false);
    if (!dlg.open) { dlg.showModal(); document.body.classList.add('is-locked'); }
    else { dlg.classList.remove('is-swapping'); void dlg.offsetWidth; dlg.classList.add('is-swapping'); }
    dlg.scrollTop = 0;
    try { history.replaceState(null, '', '#' + f.id); } catch (e) {}
  }

  function renderFilms(f, play) {
    stopVideos();
    var list = (f.films || []).filter(function (x) { return x.device === film.device; });
    var tabs = $('d-tabs'); tabs.textContent = '';
    if (list.length > 1) list.forEach(function (x, k) {
      tabs.appendChild(pill(x.label, k === film.idx, function () { film.idx = k; renderFilms(f, true); }));
    });
    var stage = $('d-stage'); stage.textContent = '';
    var x = list[film.idx]; if (!x) return;
    var v = el('video', { controls: '', muted: '', playsinline: '', preload: 'none', poster: x.poster, width: String(x.w), height: String(x.h), 'aria-label': x.label + ', ' + x.device + ' film' }, [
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
      cap.classList.add('is-fading');
      setTimeout(function () {
        cap.textContent = '';
        cap.appendChild(el('span', { class: 'neuwo-eyebrow caption__label', text: x.label }));
        cap.appendChild(document.createTextNode(c ? c.text : ''));
        cap.classList.remove('is-fading');
      }, force ? 0 : 160);
    }
    v.addEventListener('timeupdate', function () { showCap(false); });
    v.addEventListener('seeked', function () { showCap(false); });
    stage.appendChild(el('div', { class: 'device device--' + x.device }, [v]));
    stage.appendChild(cap);
    showCap(true);
    if (play) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }

  function close() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', function () {
    stopVideos(); document.body.classList.remove('is-locked');
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  $('d-close').addEventListener('click', close);
  function step(d) { var n = state.list.length; if (!n) return; open((state.current + d + n) % n); }
  $('d-prev').addEventListener('click', function () { step(-1); });
  $('d-next').addEventListener('click', function () { step(1); });
  dlg.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && (/INPUT|VIDEO/.test(t.tagName) || (t.closest && t.closest('neuwo-segmented')))) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });

  /* search: <neuwo-input>'s native input event bubbles through the element; its value property is live */
  var q = $('q'), t;
  q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { state.q = q.value || ''; render(); }, 120); });

  renderChips(); render();

  function fromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var i = formats.findIndex(function (f) { return f.id === id; });
    if (i < 0) return;
    state.cat = 'all'; state.q = ''; if (q.value) q.value = ''; render();
    open(i, null);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
