/* ==========================================================================
   Capsula home · script.js
   Вверху — НАСТРОЙКИ (CONFIG). Всё, что нужно менять, находится только там.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- НАСТРОЙКИ ---------- */
  var CONFIG = {
    instagram: 'https://instagram.com/capsula__home',
    telegram: '',            // публичная ссылка на Telegram (пусто = не показывать)
    offerUrl: 'https://docs.google.com/document/d/1QediBsDyut3XKe9_FaLaChppVMVrT7bP20OKfGOfDVQ/mobilebasic',            // ссылка на публичный договор оферты (пусто = не показывать)
    endpoint: '/api/book',   // куда отправлять заявки (через Go Live на компьютере работает демо-режим)
    payment: {               // реквизиты для задатка (показываются только на странице «Спасибо»)
      card: '',
      holder: '',
      bank: '',
      note: ''
    },
    petFee: 50,
    media: {                 // фото и видео: 'слот': 'путь/к/файлу.jpg' (или .mp4)
      // hero: 'media/hero.mp4',
      // 'home-1': 'media/home-1.jpg',
    },
    gallery: [],             // список файлов для галереи по порядку: ['media/g1.jpg', ...]
    galleryCats: []          // сезон каждого фото по порядку: ['summer','autumn','winter','spring','in', ...]; пусто = как сейчас
  };

  var d = document, root = d.documentElement, body = d.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.warn(e); } }
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- ссылки из настроек ---------- */
  safe(function () {
    $$('[data-cfg]').forEach(function (a) {
      var v = a.getAttribute('data-cfg');
      var url = v === 'offer' ? CONFIG.offerUrl : CONFIG[v];
      if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.hidden = false; }
      else if (v !== 'instagram') a.hidden = true;
    });
    $$('[data-cfg-empty]').forEach(function (n) { n.hidden = !!CONFIG.offerUrl; });
  });

  /* ---------- фото и видео ---------- */
  function mount(slot, src) {
    var el = $('[data-slot="' + slot + '"]');
    if (!el || !src) return;
    var m;
    if (/\.(mp4|webm|mov)$/i.test(src)) {
      m = d.createElement('video');
      m.src = src; m.muted = true; m.loop = true; m.autoplay = true; m.playsInline = true; m.setAttribute('playsinline', '');
    } else { m = d.createElement('img'); m.src = src; m.alt = ''; m.loading = 'lazy'; }
    el.appendChild(m); el.classList.add('has-media');
  }
  safe(function () {
    Object.keys(CONFIG.media).forEach(function (k) { mount(k, CONFIG.media[k]); });
    CONFIG.gallery.forEach(function (src, i) { mount('gal-' + (i + 1), src); });
    CONFIG.galleryCats.forEach(function (c, i) { var g = $('[data-slot="gal-' + (i + 1) + '"]'); if (g && c) g.setAttribute('data-cat', c); });
  });

  /* ---------- запуск: появление страницы ---------- */
  function start() { body.classList.add('is-loaded'); }
  if (d.readyState === 'complete') setTimeout(start, 60);
  else window.addEventListener('load', function () { setTimeout(start, 60); });
  setTimeout(start, 1800); // страховка

  /* ---------- плавный переход между страницами ---------- */
  safe(function () {
    if (reduce) return;
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      var h = a.getAttribute('href');
      if (!h || h.charAt(0) === '#' || a.target === '_blank' || /^(mailto:|tel:|https?:|\/\/)/i.test(h)) return;
      e.preventDefault();
      body.classList.add('is-leaving');
      setTimeout(function () { location.href = h; }, 380);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) body.classList.remove('is-leaving'); });
  });

  /* ---------- появление блоков, счётчики ---------- */
  safe(function () {
    var items = $$('.rv, .dia__fig, .route, .tline');
    function countUp(el) {
      var to = parseFloat(el.getAttribute('data-count')); if (isNaN(to)) return;
      if (reduce) { el.textContent = to; return; }
      var t0 = performance.now(), dur = 1500;
      (function f(t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(to * e);
        if (k < 1) requestAnimationFrame(f);
      })(t0);
    }
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (n) { n.classList.add('is-in'); });
      $$('[data-count]').forEach(countUp); return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var n = en.target; n.classList.add('is-in'); io.unobserve(n);
        $$('[data-count]', n).forEach(countUp);
        if (n.hasAttribute('data-count')) countUp(n);
      });
    }, { threshold: .14, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (n) { io.observe(n); });
    $$('.stats').forEach(function (n) { io.observe(n); });
  });

  /* ---------- прокрутка: шапка, прогресс, параллакс ---------- */
  safe(function () {
    var top = $('.top'), fg = $('.aprog__fg'), num = $('[data-ap]'), tick = false;
    function upd() {
      tick = false;
      var y = window.pageYOffset, h = Math.max(1, root.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, y / h));
      root.style.setProperty('--p', p.toFixed(4));
      if (top) top.classList.toggle('is-solid', y > 30);
      if (num) num.textContent = Math.round(p * 100);
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  });

  /* ---------- меню на телефоне ---------- */
  safe(function () {
    var b = $('.burger'), s = $('#sheet'); if (!b || !s) return;
    function set(open) {
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      if (open) { s.hidden = false; requestAnimationFrame(function () { s.classList.add('is-open'); }); }
      else { s.classList.remove('is-open'); setTimeout(function () { if (!s.classList.contains('is-open')) s.hidden = true; }, 420); }
      body.style.overflow = open ? 'hidden' : '';
    }
    s.hidden = true;
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) set(false); });
  });

  /* ---------- бегущая строка ---------- */
  safe(function () {
    var t = $('.marq__t'); if (!t) return;
    t.innerHTML += t.innerHTML;
  });

  /* ---------- гирлянда над главным экраном ---------- */
  safe(function () {
    var box = $('.lights'); if (!box) return;
    function build() {
      var w = box.clientWidth, h = box.clientHeight; if (!w) return;
      var svg = d.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.setAttribute('preserveAspectRatio', 'none');
      var sag = Math.min(46, h * .45), segs = Math.max(3, Math.round(w / 420)), sw = w / segs, g = d.createElementNS(NS, 'g'), idx = 0;
      var wire = d.createElementNS(NS, 'path'), dd = 'M0 6';
      for (var s = 0; s < segs; s++) dd += ' Q' + (s * sw + sw / 2) + ' ' + (6 + sag * 2) + ' ' + ((s + 1) * sw) + ' 6';
      wire.setAttribute('d', dd); wire.setAttribute('class', 'wire'); svg.appendChild(wire);
      var per = Math.max(6, Math.round(sw / 52));
      for (var s2 = 0; s2 < segs; s2++) for (var i = 1; i < per; i++) {
        var t = i / per, x = s2 * sw + t * sw, y = 6 + 4 * sag * t * (1 - t);
        var c = d.createElementNS(NS, 'circle');
        c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', (y + 4).toFixed(1)); c.setAttribute('r', '3');
        c.style.setProperty('--i', idx++); g.appendChild(c);
      }
      svg.appendChild(g); box.innerHTML = ''; box.appendChild(svg);
    }
    build();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 200); });
  });

  /* ---------- лампа: выключить огни ---------- */
  safe(function () {
    var l = $('.lamp'); if (!l) return;
    l.addEventListener('click', function () {
      var on = l.getAttribute('aria-pressed') === 'true';
      l.setAttribute('aria-pressed', on ? 'false' : 'true');
      body.classList.toggle('lamps-off', on);
    });
  });

  /* ---------- курсор, магнитные кнопки, наклон карточек, параллакс ---------- */
  safe(function () {
    if (!fine || reduce) return;
    var cur = $('.cursor'), x = 0, y = 0, cx = 0, cy = 0, run = false;
    function loop() { cx += (x - cx) * .22; cy += (y - cy) * .22; if (cur) cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; requestAnimationFrame(loop); }
    window.addEventListener('mousemove', function (e) {
      x = e.clientX; y = e.clientY;
      if (cur) cur.classList.add('is-on');
      if (!run) { run = true; cx = x; cy = y; loop(); }
      var mx = (e.clientX / window.innerWidth - .5) * 2, my = (e.clientY / window.innerHeight - .5) * 2;
      root.style.setProperty('--mx', mx.toFixed(3)); root.style.setProperty('--my', my.toFixed(3));
    }, { passive: true });
    d.addEventListener('mouseleave', function () { if (cur) cur.classList.remove('is-on'); });
    d.addEventListener('mouseover', function (e) {
      if (cur) cur.classList.toggle('is-hot', !!(e.target.closest && e.target.closest('a, button, .spot, .g, label')));
    });
    $$('[data-magnet]').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * .18) + 'px ' + ((e.clientY - r.top - r.height / 2) * .3) + 'px';
      });
      b.addEventListener('mouseleave', function () { b.style.translate = ''; });
    });
    $$('[data-tilt]').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty('--ry', (px * 8).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-py * 8).toFixed(2) + 'deg');
      });
      c.addEventListener('mouseleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  });

  /* ---------- схема дома ---------- */
  safe(function () {
    var spots = $$('[data-spot]'), txt = $$('.dia__txt'); if (!spots.length) return;
    function pick(k) {
      spots.forEach(function (s) {
        var on = s.getAttribute('data-spot') === k;
        s.classList.toggle('is-on', on);
        if (s.tagName.toLowerCase() === 'button') s.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      txt.forEach(function (t) { t.classList.toggle('is-on', t.getAttribute('data-for') === k); });
    }
    spots.forEach(function (s) {
      s.addEventListener('click', function () { pick(s.getAttribute('data-spot')); });
      if (s.tagName.toLowerCase() !== 'button') {
        s.setAttribute('tabindex', '0'); s.setAttribute('role', 'button');
        s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(s.getAttribute('data-spot')); } });
      }
    });
  });

  /* ---------- вкладки удобств ---------- */
  safe(function () {
    var tabs = $$('[data-tab]'); if (!tabs.length) return;
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var k = t.getAttribute('data-tab');
        tabs.forEach(function (x) { var on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
        $$('[data-pane]').forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-pane') === k); });
      });
    });
  });

  /* ---------- галерея: фильтр и просмотр ---------- */
  safe(function () {
    var chips = $$('[data-f]'); if (!chips.length) return;
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-f');
        chips.forEach(function (x) { x.classList.toggle('is-on', x === c); });
        $$('#gal .g').forEach(function (g) {
          var show = f === 'all' || g.getAttribute('data-cat') === f;
          g.classList.toggle('is-out', !show);
          if (show) { g.style.animation = 'none'; void g.offsetWidth; g.style.animation = ''; }
        });
      });
    });
    var lb = $('#lb'); if (!lb) return;
    var im = $('img', lb);
    function close() { lb.hidden = true; body.style.overflow = ''; }
    $$('#gal .g').forEach(function (g) {
      g.addEventListener('click', function () {
        var m = $('img', g); if (!m) return;
        im.src = m.src; lb.hidden = false; body.style.overflow = 'hidden';
      });
    });
    lb.addEventListener('click', function (e) { if (e.target !== im) close(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) close(); });
  });

  /* ---------- раскрывающиеся правила ---------- */
  safe(function () {
    $$('.acc').forEach(function (a) {
      var b = $('.acc__h', a); if (!b) return;
      b.addEventListener('click', function () {
        var open = !a.classList.contains('is-open');
        a.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    if (location.hash) {
      var t = $(location.hash);
      if (t && t.classList.contains('acc')) { t.classList.add('is-open'); }
    }
  });

  /* ---------- тост ---------- */
  var toastT;
  function toast(msg) {
    var t = $('.toast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 2400);
  }

  /* ---------- форма заявки ---------- */
  var KEY = 'capsula_req';
  safe(function () {
    var f = $('#bform'); if (!f) return;
    var phone = f.elements.phone, ci = f.elements.checkin, co = f.elements.checkout;
    var stepBox = $('[data-step="guests"]', f), out = $('output', stepBox), guests = 2;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    function iso(dt) { return dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2); }
    ci.min = iso(today); co.min = iso(today);

    // источник (например /book?src=instagram)
    var src = '';
    try { src = new URLSearchParams(location.search).get('src') || ''; } catch (e) {}

    // количество гостей
    $$('button', stepBox).forEach(function (b) {
      b.addEventListener('click', function () {
        var mn = +stepBox.getAttribute('data-min'), mx = +stepBox.getAttribute('data-max');
        guests = Math.max(mn, Math.min(mx, guests + (+b.getAttribute('data-dir'))));
        out.textContent = guests;
      });
    });

    // маска телефона (Беларусь +375 и общий формат)
    phone.addEventListener('input', function () {
      var dgt = phone.value.replace(/\D/g, '');
      if (!dgt) { phone.value = ''; return; }
      if (dgt.indexOf('375') === 0 || dgt.length <= 2 && dgt.charAt(0) === '3') {
        dgt = dgt.slice(0, 12);
        var v = '+' + dgt.slice(0, 3);
        if (dgt.length > 3) v += ' (' + dgt.slice(3, 5);
        if (dgt.length >= 5) v += ') ' + dgt.slice(5, 8);
        if (dgt.length > 8) v += '-' + dgt.slice(8, 10);
        if (dgt.length > 10) v += '-' + dgt.slice(10, 12);
        phone.value = v;
      } else phone.value = '+' + dgt.slice(0, 15);
    });

    // даты: выезд позже заезда
    ci.addEventListener('change', function () {
      if (!ci.value) return;
      var n = new Date(ci.value); n.setDate(n.getDate() + 1); co.min = iso(n);
      if (co.value && co.value <= ci.value) co.value = '';
    });

    function bad(el, msg) {
      var fld = el.closest('.fld'); if (!fld) return;
      fld.classList.toggle('is-bad', !!msg);
      var er = $('.err', fld); if (er) er.textContent = msg || '';
    }
    function validate() {
      var ok = true, first = null;
      function flag(el, m) { bad(el, m); if (m) { ok = false; if (!first) first = el; } }
      flag(f.elements.name, f.elements.name.value.trim().length < 2 ? 'Напишите, как к вам обращаться' : '');
      flag(phone, phone.value.replace(/\D/g, '').length < 9 ? 'Укажите телефон, чтобы мы могли позвонить' : '');
      flag(ci, !ci.value ? 'Выберите дату заезда' : (ci.value < iso(today) ? 'Дата уже прошла' : ''));
      flag(co, !co.value ? 'Выберите дату выезда' : (ci.value && co.value <= ci.value ? 'Выезд должен быть позже заезда' : ''));
      var ag = f.elements.agree, ae = $('.err--c', f);
      if (!ag.checked) { ok = false; if (ae) ae.textContent = 'Нужно подтвердить согласие с правилами'; if (!first) first = ag; }
      else if (ae) ae.textContent = '';
      if (first && first.focus && first.type !== 'checkbox') first.focus();
      return ok;
    }
    ['name', 'phone', 'checkin', 'checkout'].forEach(function (n) {
      f.elements[n].addEventListener('input', function () { bad(f.elements[n], ''); });
    });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var fe = $('.form__err', f); if (fe) fe.hidden = true;
      if (f.elements.website.value) return;           // ловушка для роботов
      if (!validate()) return;
      var data = {
        name: f.elements.name.value.trim(), phone: phone.value.trim(), contact: f.elements.contact.value.trim(),
        checkin: ci.value, checkout: co.value, guests: guests, pet: f.elements.pet.checked,
        message: f.elements.message.value.trim(), source: src, website: ''
      };
      var label = $('[data-label]', f), old = label ? label.textContent : '';
      f.classList.add('is-busy'); if (label) label.textContent = 'Отправляем…';
      function done() {
        try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (er) {}
        location.href = 'thanks.html';
      }
      function fail() {
        f.classList.remove('is-busy'); if (label) label.textContent = old;
        if (fe) fe.hidden = false;
      }
      if (!CONFIG.endpoint || /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname)) { setTimeout(done, 700); return; }   // демо-режим
      fetch(CONFIG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (r.ok && j.ok !== false) done(); else fail(); }); })
        .catch(fail);
    });
  });

  /* ---------- страница «Спасибо» ---------- */
  safe(function () {
    if (!$('[data-r="name"]')) return;
    var data = null;
    try { data = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
    function fmt(s) { if (!s) return '—'; var p = s.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
    function plural(n) { return n + (n === 1 ? ' гость' : n < 5 ? ' гостя' : ' гостей'); }
    if (data) {
      $('[data-r="name"]').textContent = data.name || '—';
      $('[data-r="phone"]').textContent = data.phone || '—';
      $('[data-r="dates"]').textContent = fmt(data.checkin) + ' → ' + fmt(data.checkout);
      $('[data-r="guests"]').textContent = plural(+data.guests || 1);
      var pr = $('[data-r-row="pet"]'); if (pr) pr.hidden = !data.pet;
    }
    var P = CONFIG.payment;
    ['card', 'holder', 'bank'].forEach(function (k) {
      var el = $('[data-pay="' + k + '"]'); if (!el) return;
      if (P[k]) el.textContent = P[k];
      else { el.textContent = 'сообщим при подтверждении'; el.classList.add('is-empty'); }
    });
    var nt = $('[data-pay="note"]'); if (nt) nt.textContent = P.note || '';
    var cb = $('[data-copy="card"]');
    if (cb) {
      if (!P.card) cb.hidden = true;
      cb.addEventListener('click', function () {
        var txt = P.card.replace(/\s/g, '');
        function ok() { toast('Номер карты скопирован'); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, ok);
        else {
          var ta = d.createElement('textarea'); ta.value = txt; body.appendChild(ta); ta.select();
          try { d.execCommand('copy'); } catch (e) {} body.removeChild(ta); ok();
        }
      });
    }
    var first = $('.th__steps li'); if (first) first.classList.add('is-done');
  });

  /* ---------- фоновая сцена: снег и светлячки ---------- */
  safe(function () {
    var cv = $('#scene'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, parts = [], raf = 0, last = 0, slow = 0, quality = 1;
    function sprite(color, size) {
      var c = d.createElement('canvas'); c.width = c.height = size;
      var g = c.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
    }
    var snowS = sprite('rgba(235,242,250,1)', 24), flyS = sprite('rgba(255,196,110,1)', 48);
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(55, W / 24) * quality), nf = Math.round(Math.min(14, W / 90) * quality);
      parts = [];
      for (var i = 0; i < n; i++) parts.push({ t: 0, x: Math.random() * W, y: Math.random() * H, r: .7 + Math.random() * 2.2, v: 14 + Math.random() * 34, s: Math.random() * 6.28, a: .25 + Math.random() * .6 });
      for (var j = 0; j < nf; j++) parts.push({ t: 1, x: Math.random() * W, y: H * .45 + Math.random() * H * .55, r: 2 + Math.random() * 3, s: Math.random() * 6.28, a: .4 + Math.random() * .6, vx: (Math.random() - .5) * 8, vy: (Math.random() - .5) * 6 });
    }
    function draw(t, dt) {
      ctx.clearRect(0, 0, W, H);
      var warm = body.classList.contains('lamps-off') ? .2 : 1;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (p.t === 0) {
          p.y += p.v * dt; p.x += Math.sin(t / 1600 + p.s) * 10 * dt;
          if (p.y > H + 6) { p.y = -6; p.x = Math.random() * W; }
          ctx.globalAlpha = p.a * .85; var s = p.r * 4; ctx.drawImage(snowS, p.x - s / 2, p.y - s / 2, s, s);
        } else {
          p.x += (p.vx + Math.sin(t / 1100 + p.s) * 10) * dt; p.y += (p.vy + Math.cos(t / 1300 + p.s) * 8) * dt;
          if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20; if (p.y < H * .3) p.y = H; if (p.y > H + 20) p.y = H * .4;
          ctx.globalAlpha = (.25 + .75 * Math.abs(Math.sin(t / 900 + p.s))) * p.a * warm; var f = p.r * 7; ctx.drawImage(flyS, p.x - f / 2, p.y - f / 2, f, f);
        }
      }
      ctx.globalAlpha = 1;
    }
    size();
    if (reduce) { draw(0, 0); window.addEventListener('resize', function () { size(); draw(0, 0); }); return; }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      if (dt > .034) slow++; else slow = Math.max(0, slow - 1);
      if (slow > 90 && quality > .4) { quality *= .6; slow = 0; size(); }
      draw(now, dt);
    }
    function go() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    d.addEventListener('visibilitychange', function () { d.hidden ? stop() : go(); });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    go();
  });

  root.classList.add('js-ready');
})();