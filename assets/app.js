/* Ratewright — shared helpers + monetization switches. No tracking, no external calls. */
(function () {
  var cfg = window.RW_CONFIG || {};
  var preview = /[?&]preview=monetization/.test(location.search);
  var isSet = function (v) { return typeof v === "string" && v && v !== "TODO" && !/TODO/.test(v); };

  // Mobile nav
  var t = document.querySelector(".nav-toggle"), n = document.querySelector(".nav");
  if (t && n) t.addEventListener("click", function () { var o = n.classList.toggle("open"); t.setAttribute("aria-expanded", o); });

  // Ad slots: reserved boxes stay hidden until AdSense is switched on in config.js.
  var adsOn = cfg.ADSENSE_ENABLED && /^ca-pub-\d+$/.test(cfg.ADSENSE_CLIENT || "");
  document.querySelectorAll('[data-monetize="ad"]').forEach(function (el) { el.hidden = !(adsOn || preview); });
  if (adsOn) {
    var s = document.createElement("script");
    s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(cfg.ADSENSE_CLIENT);
    document.head.appendChild(s);
    document.querySelectorAll('[data-monetize="ad"]').forEach(function (el) {
      el.textContent = ""; el.className = ""; el.style.margin = "18px 0";
      var ins = document.createElement("ins");
      ins.className = "adsbygoogle"; ins.style.display = "block";
      ins.setAttribute("data-ad-client", cfg.ADSENSE_CLIENT);
      ins.setAttribute("data-ad-format", "auto"); ins.setAttribute("data-full-width-responsive", "true");
      el.appendChild(ins); (window.adsbygoogle = window.adsbygoogle || []).push({});
    });
  }

  // Gumroad upsell
  document.querySelectorAll('[data-monetize="upsell"]').forEach(function (el) {
    var ok = isSet(cfg.GUMROAD_URL);
    el.hidden = !(ok || preview);
    var a = el.querySelector("a"); if (a && ok) a.href = cfg.GUMROAD_URL;
  });

  // Affiliate recommendations
  document.querySelectorAll('[data-monetize="affiliates"]').forEach(function (el) {
    var list = (cfg.AFFILIATES || []).filter(function (x) { return preview || isSet(x.url); });
    var box = el.querySelector(".aff-list");
    if (!list.length || !box) { el.hidden = true; return; }
    box.innerHTML = "";
    list.forEach(function (x) {
      var a = document.createElement("a");
      a.className = "aff"; a.rel = "sponsored noopener"; a.target = "_blank";
      a.href = isSet(x.url) ? x.url : "#todo-affiliate-link";
      var s1 = document.createElement("strong"); s1.textContent = x.name;
      var s2 = document.createElement("span"); s2.textContent = x.blurb;
      a.appendChild(s1); a.appendChild(s2); box.appendChild(a);
    });
    el.hidden = false;
  });
})();

/* Number helpers used by every tool */
window.RW = {
  num: function (el) { var v = parseFloat(String(typeof el === "string" ? document.getElementById(el).value : el.value).replace(/[^0-9.\-]/g, "")); return isFinite(v) ? v : 0; },
  money: function (v, cur) { try { return new Intl.NumberFormat("en-US", { style: "currency", currency: cur || "USD", maximumFractionDigits: Math.abs(v) >= 1000 ? 0 : 2, minimumFractionDigits: Math.abs(v) >= 1000 ? 0 : 2 }).format(v || 0); } catch (e) { return "$" + (v || 0).toFixed(2); } },
  money2: function (v, cur) { try { return new Intl.NumberFormat("en-US", { style: "currency", currency: cur || "USD" }).format(v || 0); } catch (e) { return "$" + (v || 0).toFixed(2); } },
  pct: function (v, d) { return (isFinite(v) ? v : 0).toFixed(d == null ? 1 : d) + "%"; },
  set: function (id, text) { var el = document.getElementById(id); if (el) el.textContent = text; },
  bind: function (root, fn) { (root || document).addEventListener("input", fn); (root || document).addEventListener("change", fn); fn(); },
  seg: function (groupEl, onChange) {
    groupEl.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      groupEl.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      onChange(b.dataset.v);
    });
  }
};
