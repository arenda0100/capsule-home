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

  /* ---------- стрелка «наверх» ---------- */
  safe(function () {
    var u = $('.up button'); if (!u) return;
    u.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  });

  root.classList.add('js-ready');
})();