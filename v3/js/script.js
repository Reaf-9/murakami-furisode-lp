/* =========================================================
   むらかみ写真スタジオ  成人式レンタル振袖展LP（campaign/215 改修案）
   ・外部通信は一切行いません（LINE・電話・フォームは確認用ダミー）
   ========================================================= */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, root) { return (root || document).querySelector(s); };
  var $$ = function (s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); };

  /* ---------- ヘッダー：スクロールで背景をつける ---------- */
  var header = $('.header');
  var hero = $('.hero, .lp-hero');
  var fixedCta = $('.fixed-cta');
  var floatLine = $('.float-line');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 20);
    var threshold = hero ? hero.offsetHeight * 0.6 : 400;
    var show = y > threshold;
    // ページ最下部の最終CTA表示中は追従ボタンを隠して重複を避ける
    var final = $('.final');
    if (final) {
      var r = final.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.75 && r.bottom > 0) show = false;
    }
    if (fixedCta) fixedCta.classList.toggle('is-show', show);
    if (floatLine) floatLine.classList.toggle('is-show', show);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- グローバルナビ：ドロップダウン ---------- */
  $$('.gnav__item[data-drop]').forEach(function (item) {
    var btn = $('.gnav__link', item);
    var timer;
    function open() { clearTimeout(timer); item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    function close() { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      item.classList.contains('is-open') ? close() : open();
    });
    item.addEventListener('mouseenter', open);
    item.addEventListener('mouseleave', function () { timer = setTimeout(close, 150); });
    item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.addEventListener('click', function (e) { if (!item.contains(e.target)) close(); });
  });

  /* ---------- ハンバーガーメニュー ---------- */
  var burger = $('.hamburger');
  var drawer = $('.drawer');
  var lastFocus = null;
  function openDrawer() {
    lastFocus = document.activeElement;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'メニューを閉じる');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { var f = $('.drawer__close', drawer); if (f) f.focus(); }, 50);
  }
  function closeDrawer() {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'メニューを開く');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  if (burger && drawer) {
    burger.addEventListener('click', function () { drawer.classList.contains('is-open') ? closeDrawer() : openDrawer(); });
    $$('.drawer__close, .drawer__bg', drawer).forEach(function (el) { el.addEventListener('click', closeDrawer); });
    $$('a[href^="#"]', drawer).forEach(function (a) { a.addEventListener('click', function () { if (a.getAttribute('href').length > 1) closeDrawer(); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer(); });
  }

  /* ---------- ヒーロー：スライドショー ---------- */
  var slides = $$('.hero__slide');
  var dots = $$('.hero__dots button');
  if (slides.length > 1) {
    var current = 0, timerId = null;
    var go = function (n) {
      slides[current].classList.remove('is-active');
      if (dots[current]) dots[current].removeAttribute('aria-current');
      current = (n + slides.length) % slides.length;
      slides[current].classList.add('is-active');
      if (dots[current]) dots[current].setAttribute('aria-current', 'true');
    };
    var start = function () { if (!reduceMotion) { stop(); timerId = setInterval(function () { go(current + 1); }, 5500); } };
    var stop = function () { if (timerId) clearInterval(timerId); timerId = null; };
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); start(); }); });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    start();
  }

  /* ---------- スクロールで表示（上品なフェードアップ） ---------- */
  // 画面に入った要素から順にふわっと表示。位置で直接判定するので、どのブラウザでも確実に表示される
  var pending = $$('.reveal');
  if (reduceMotion) {
    pending.forEach(function (el) { el.classList.add('is-in'); });
    pending = [];
  }
  var revealTimer = null;
  function checkReveals() {
    revealTimer = null;
    if (!pending.length) return;
    var limit = window.innerHeight * 0.92;
    pending = pending.filter(function (el) {
      var r = el.getBoundingClientRect();
      // 非表示（絞り込みで隠れた要素など）は高さ0なので、そのまま表示済み扱いにする
      if (r.top < limit || (r.width === 0 && r.height === 0)) { el.classList.add('is-in'); return false; }
      return true;
    });
  }
  function queueReveal() { if (!revealTimer) revealTimer = setTimeout(checkReveals, 60); }
  window.addEventListener('scroll', queueReveal, { passive: true });
  window.addEventListener('resize', queueReveal);
  window.addEventListener('load', checkReveals);
  window.addEventListener('hashchange', function () { setTimeout(checkReveals, 50); });
  checkReveals();
  // 念のための見回り：スクロールイベントが来ない環境でも、表示漏れ・追従ボタンの出し忘れを防ぐ
  setInterval(function () { checkReveals(); onScroll(); }, 400);

  /* ---------- 絞り込みタブ（撮影メニュー・ギャラリー共通） ---------- */
  $$('[data-filter-group]').forEach(function (group) {
    var target = group.getAttribute('data-filter-group');
    var items = $$('[data-cat]', $(target));
    var tabs = $$('.tab', group);
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var f = tab.getAttribute('data-filter');
        tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t === tab)); });
        items.forEach(function (it) {
          var cats = it.getAttribute('data-cat').split(' ');
          it.classList.toggle('is-hidden', !(f === 'all' || cats.indexOf(f) > -1));
        });
      });
    });
  });

  /* ---------- ライトボックス ---------- */
  var lb = $('.lightbox');
  if (lb) {
    var lbImg = $('img', lb), lbCap = $('.lightbox__cap', lb);
    var list = [], idx = 0, opener = null;
    var show = function (i) {
      idx = (i + list.length) % list.length;
      var el = list[idx];
      lbImg.src = el.getAttribute('data-full') || $('img', el).src;
      lbImg.alt = $('img', el).alt;
      lbCap.textContent = $('img', el).alt + '（' + (idx + 1) + ' / ' + list.length + '）';
    };
    $$('[data-lightbox]').forEach(function (el) {
      el.addEventListener('click', function () {
        var g = el.getAttribute('data-lightbox');
        list = $$('[data-lightbox="' + g + '"]').filter(function (x) { return !x.classList.contains('is-hidden'); });
        opener = el;
        show(list.indexOf(el));
        lb.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        $('.lightbox__close', lb).focus();
      });
    });
    var closeLb = function () { lb.classList.remove('is-open'); document.body.style.overflow = ''; if (opener) opener.focus(); };
    $('.lightbox__close', lb).addEventListener('click', closeLb);
    $('.lightbox__nav--prev', lb).addEventListener('click', function () { show(idx - 1); });
    $('.lightbox__nav--next', lb).addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    // スワイプ
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---------- 横スライダー（振袖ギャラリー） ---------- */
  $$('.slider').forEach(function (sl) {
    var track = $('.slider__track', sl);
    var step = function () { var it = $('.slider__item:not(.is-hidden)', track); return it ? it.offsetWidth + 16 : 260; };
    var p = $('[data-slide="prev"]', sl), n = $('[data-slide="next"]', sl);
    if (p) p.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }); });
    if (n) n.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }); });
  });

  /* ---------- FAQ アコーディオン ---------- */
  $$('.faq__q').forEach(function (q) {
    q.addEventListener('click', function () {
      var open = q.getAttribute('aria-expanded') === 'true';
      q.setAttribute('aria-expanded', String(!open));
    });
  });

  /* ---------- ページトップ ---------- */
  $$('.to-top').forEach(function (b) {
    b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
  });

  /* ---------- LINE・電話・フォーム：確認用ダミー動作 ---------- */
  var modal = $('.modal');
  var CONTENT = {
    line: {
      color: 'var(--line)',
      icon: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3.5C6.8 3.5 3 6.9 3 10.9c0 3.1 2.4 5.8 6 6.6l-.4 2.9 3.6-2.6c4.7-.3 8.8-3.3 8.8-6.9 0-4-3.8-7.4-9-7.4z"/></svg>',
      title: 'LINEで予約・相談',
      big: '',
      text: '公開時は、むらかみ写真スタジオ公式LINEの友だち追加画面が開きます。友だち追加後、トークで日時やプランを送るだけで予約・相談ができます（24時間受付・返信は営業時間内）。',
      demo: 'これは確認用のダミー動作です。実際のLINE画面は開かず、データの送信も行っていません。'
    },
    tel: {
      color: 'var(--enji)',
      icon: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
      title: 'お電話で予約・相談',
      big: '0795-23-7388',
      text: '公開時は、スマートフォンではタップでそのまま発信できます。受付：月〜土 9:00–18:00／日・祝 9:00–17:00（水曜定休）',
      demo: 'これは確認用のダミー動作です。実際の発信は行っていません。'
    },
    form: {
      color: 'var(--rose)',
      icon: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
      title: '来場予約フォーム',
      big: '',
      text: '公開時は、展示会の日程を選んで申し込めるフォームが開きます。',
      demo: 'これは確認用のダミー動作です。フォームの送信は行っていません。'
    },
    sent: {
      color: 'var(--enji)',
      icon: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
      title: '来場予約を受け付けました（確認用）',
      big: '',
      text: '公開時は、この内容がスタジオに届き、確認のご連絡をもってご予約確定となります。',
      demo: 'これは確認用のダミー動作です。入力内容はどこにも送信・保存していません。'
    }
  };
  var modalOpener = null;
  function openModal(type, label) {
    var c = CONTENT[type]; if (!c || !modal) return;
    modalOpener = document.activeElement;
    var icon = $('.modal__icon', modal);
    icon.style.background = c.color;
    icon.innerHTML = c.icon;
    $('.modal__title', modal).textContent = c.title;
    var big = $('.modal__big', modal);
    big.textContent = c.big; big.style.display = c.big ? '' : 'none';
    $('.modal__text', modal).textContent = c.text;
    $('.modal__demo', modal).textContent = c.demo + '（計測イベント：' + label + '）';
    modal.classList.add('is-open');
    $('.modal__close', modal).focus();
  }
  function closeModal() { modal.classList.remove('is-open'); if (modalOpener) modalOpener.focus(); }
  $$('[data-cta]').forEach(function (el) {
    /* 本物のリンク（LINE：lin.ee／電話：tel:）として遷移させ、
       計測用に dataLayer へイベントを積む（GTM 側で受け取り設定が必要） */
    el.addEventListener('click', function () {
      var type = el.getAttribute('data-cta');
      var sec = el.closest('section, header, .fixed-cta, .float-line, .drawer');
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: el.getAttribute('data-event') || (type + '_click'),
        cta_type: type,
        cta_position: sec ? (sec.id || sec.className.split(' ')[0]) : 'other'
      });
    });
  });
  if (modal) {
    $$('.modal__close, [data-modal-close]', modal).forEach(function (b) { b.addEventListener('click', closeModal); });
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); });
  }

  /* ---------- 来場予約フォーム：入力チェックのみ（送信しない） ---------- */
  var rform = $('.rform');
  if (rform) {
    var checkRow = function (row) {
      var type = row.getAttribute('data-required'), ok = true;
      if (type === 'date') ok = !!$('input:checked', row);
      if (type === 'text') ok = $('input', row).value.trim() !== '';
      if (type === 'tel') ok = /^[0-9０-９\-－ー\s]{10,15}$/.test($('input', row).value.trim());
      row.classList.toggle('is-err', !ok);
      return ok;
    };
    $$('[data-required]', rform).forEach(function (row) {
      ['change', 'input'].forEach(function (ev) {
        row.addEventListener(ev, function () { if (row.classList.contains('is-err')) checkRow(row); });
      });
    });
    rform.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      $$('[data-required]', rform).forEach(function (row) { if (!checkRow(row) && !first) first = row; });
      if (first) {
        var f = $('input', first);
        first.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
        if (f) f.focus({ preventScroll: true });
        return;
      }
      var d = $('input[name="date"]:checked', rform).value;
      var t = $('input[name="time"]:checked', rform);
      CONTENT.sent.big = d + (t ? '　' + t.value : '');
      openModal('sent', rform.getAttribute('data-event'));
      rform.reset();
    });
  }

  /* ---------- 外部リンク：確認用のため遷移しない ---------- */
  $$('a[data-dummy-link]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      openNotice(a.getAttribute('data-dummy-link'));
    });
  });
  function openNotice(text) {
    if (!modal) return;
    modalOpener = document.activeElement;
    var icon = $('.modal__icon', modal);
    icon.style.background = 'var(--ink-soft)';
    icon.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
    $('.modal__title', modal).textContent = 'リンク先のページ';
    $('.modal__big', modal).style.display = 'none';
    $('.modal__text', modal).textContent = '公開時は「' + text + '」のページへ移動します。';
    $('.modal__demo', modal).textContent = '確認用プロトタイプのため、外部ページへは移動しません。';
    modal.classList.add('is-open');
    $('.modal__close', modal).focus();
  }
})();
