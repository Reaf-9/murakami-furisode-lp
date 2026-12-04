/* むらかみ写真スタジオ様 成人振袖LP v1
   - 外部ライブラリなし（WordPress のカスタムHTMLにそのまま貼れる）
   - スライダー：左右の矢印・スワイプ・キーボード・色で絞り込み・タップで拡大 */
(function () {
  "use strict";
  var root = document.getElementById("mlp");
  if (!root) return;

  /* ---------- 計測（GTM）：電話／LINE／フォームを別イベントで送る ---------- */
  window.dataLayer = window.dataLayer || [];
  root.addEventListener("click", function (e) {
    var a = e.target.closest("[data-mlp-ev]");
    if (!a) return;
    window.dataLayer.push({ event: a.getAttribute("data-mlp-ev"), mlp_position: a.getAttribute("data-mlp-pos") || "" });
  });

  /* ---------- スライダー ---------- */
  function Slider(el) {
    var track = el.querySelector(".mlp-slider__track");
    var all = Array.prototype.slice.call(track.querySelectorAll(".mlp-slide"));
    var countNow = el.querySelector("[data-count-now]");
    var countAll = el.querySelector("[data-count-all]");
    var visible = all.slice();
    var current = 0;
    var ticking = false;

    function pad(n) { return (n < 10 ? "0" : "") + n; }

    function centerOf(slide) {
      return slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
    }
    function go(i, instant) {
      if (!visible.length) return;
      current = (i + visible.length) % visible.length;
      track.scrollTo({ left: centerOf(visible[current]), behavior: instant ? "auto" : "smooth" });
      mark();
    }
    function nearest() {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, dist = Infinity;
      visible.forEach(function (s, i) {
        var d = Math.abs(s.offsetLeft + s.clientWidth / 2 - mid);
        if (d < dist) { dist = d; best = i; }
      });
      return best;
    }
    function mark() {
      all.forEach(function (s) { s.classList.remove("is-active"); });
      if (visible[current]) visible[current].classList.add("is-active");
      if (countNow) countNow.textContent = pad(current + 1);
      if (countAll) countAll.textContent = pad(visible.length);
    }
    track.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { current = nearest(); mark(); ticking = false; });
    }, { passive: true });

    el.querySelectorAll("[data-dir]").forEach(function (b) {
      b.addEventListener("click", function () { go(current + Number(b.getAttribute("data-dir"))); });
    });
    track.setAttribute("tabindex", "0");
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(current + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(current - 1); }
    });

    /* 端の写真をタップ → その写真へ。真ん中の写真をタップ → 拡大 */
    all.forEach(function (s) {
      s.addEventListener("click", function () {
        var i = visible.indexOf(s);
        if (i < 0) return;
        if (i !== current) { go(i); return; }
        if (el.hasAttribute("data-lightbox")) lightbox.open(visible, i);
      });
    });

    /* 色の絞り込み */
    var tabs = el.parentNode.querySelectorAll("[data-filter]");
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        var f = t.getAttribute("data-filter");
        tabs.forEach(function (x) { x.classList.toggle("is-active", x === t); x.setAttribute("aria-pressed", x === t ? "true" : "false"); });
        all.forEach(function (s) {
          var hit = f === "all" || (s.getAttribute("data-color") || "").split(" ").indexOf(f) >= 0;
          s.hidden = !hit;
        });
        visible = all.filter(function (s) { return !s.hidden; });
        go(0, true);
      });
    });

    window.addEventListener("resize", function () { go(current, true); });
    requestAnimationFrame(function () { go(0, true); });
  }

  /* ---------- 拡大表示 ---------- */
  var lightbox = (function () {
    var box = root.querySelector(".mlp-lb");
    if (!box) return { open: function () {} };
    var img = box.querySelector(".mlp-lb__img");
    var cap = box.querySelector(".mlp-lb__cap");
    var list = [], idx = 0, startX = null, lastFocus = null;
    function show() {
      var s = list[idx], src = s.querySelector("img");
      img.src = src.getAttribute("src");
      img.alt = src.getAttribute("alt") || "";
      var c = s.querySelector("figcaption");
      cap.textContent = (c ? c.textContent.trim() : "") + "　" + (idx + 1) + " / " + list.length;
    }
    function open(l, i) {
      list = l; idx = i; lastFocus = document.activeElement; show();
      box.classList.add("is-open"); box.setAttribute("aria-hidden", "false");
      document.documentElement.style.overflow = "hidden";
      box.querySelector(".mlp-lb__close").focus();
    }
    function close() {
      box.classList.remove("is-open"); box.setAttribute("aria-hidden", "true");
      document.documentElement.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    function step(d) { idx = (idx + d + list.length) % list.length; show(); }
    box.querySelector(".mlp-lb__close").addEventListener("click", close);
    box.querySelectorAll("[data-lb-dir]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.stopPropagation(); step(Number(b.getAttribute("data-lb-dir"))); });
    });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    });
    box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
      startX = null;
    });
    return { open: open };
  })();

  root.querySelectorAll(".mlp-slider").forEach(function (el) { Slider(el); });

  /* ---------- 追従ボタン：最初の画面を過ぎたら出す ---------- */
  var float = root.querySelector(".mlp-float");
  var fv = root.querySelector(".mlp-firstcta");
  if (float && fv) {
    var checkFloat = function () {
      float.classList.toggle("is-show", fv.getBoundingClientRect().bottom < 0);
    };
    window.addEventListener("scroll", checkFloat, { passive: true });
    checkFloat();
  }

  /* ---------- WordPress の Contact Form 7：送信完了を計測 ---------- */
  document.addEventListener("wpcf7mailsent", function () {
    window.dataLayer.push({ event: "mlp_form_sent" });
  });

  /* ---------- 確認用フォーム（プレビューでは送信しない） ---------- */
  var form = root.querySelector(".mlp-form[data-demo]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.classList.add("is-done");
      window.dataLayer.push({ event: "mlp_form_submit_demo" });
    });
  }
})();
