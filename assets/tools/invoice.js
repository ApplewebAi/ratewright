(function () {
  var KEY = "rw-invoice-v1";
  var $ = function (id) { return document.getElementById(id); };
  var fields = ["iv-from", "iv-to", "iv-number", "iv-date", "iv-due", "iv-currency", "iv-tax", "iv-discount", "iv-notes", "iv-color", "iv-title"];
  var items = [{ d: "Website design — homepage and 4 inner pages", q: 1, r: 2400 }, { d: "Copy editing", q: 6, r: 85 }];
  var logo = null;
  var iso = function (d) { return d.toISOString().slice(0, 10); };

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s) { fields.forEach(function (k) { if (s[k] != null) $(k).value = s[k]; }); if (s.items && s.items.length) items = s.items; logo = s.logo || null; }
    } catch (e) {}
    if (!$("iv-date").value) $("iv-date").value = iso(new Date());
    if (!$("iv-due").value) { var d = new Date(); d.setDate(d.getDate() + 30); $("iv-due").value = iso(d); }
  }
  function save() {
    var s = { items: items, logo: logo }; fields.forEach(function (k) { s[k] = $(k).value; });
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }
  function cur() { return $("iv-currency").value || "USD"; }
  function m(v) { return RW.money2(v, cur()); }
  function totals() {
    var sub = items.reduce(function (a, it) { return a + (+it.q || 0) * (+it.r || 0); }, 0);
    var disc = sub * (RW.num("iv-discount") / 100);
    var tax = (sub - disc) * (RW.num("iv-tax") / 100);
    return { sub: sub, disc: disc, tax: tax, total: sub - disc + tax };
  }
  function fmtDate(v) { if (!v) return ""; var d = new Date(v + "T00:00:00"); return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function renderItems() {
    var tb = $("iv-items"); tb.innerHTML = "";
    items.forEach(function (it, i) {
      var tr = document.createElement("tr");
      tr.innerHTML = '<td><input type="text" data-i="' + i + '" data-k="d" aria-label="Description" value="' + esc(it.d) + '"></td>' +
        '<td style="width:70px"><input type="number" min="0" step="any" data-i="' + i + '" data-k="q" aria-label="Quantity" value="' + esc(it.q) + '"></td>' +
        '<td style="width:100px"><input type="number" min="0" step="any" data-i="' + i + '" data-k="r" aria-label="Rate" value="' + esc(it.r) + '"></td>' +
        '<td class="amt" id="iv-amt-' + i + '"></td>' +
        '<td style="width:28px"><button type="button" class="del" data-del="' + i + '" aria-label="Remove line">×</button></td>';
      tb.appendChild(tr);
    });
  }
  function renderPreview() {
    var t = totals(), color = $("iv-color").value || "#0f766e";
    items.forEach(function (it, i) { var el = $("iv-amt-" + i); if (el) el.textContent = m((+it.q || 0) * (+it.r || 0)); });
    var rows = items.map(function (it) {
      return "<tr><td>" + esc(it.d) + '</td><td class="num">' + esc(it.q) + '</td><td class="num">' + m(+it.r || 0) + '</td><td class="num">' + m((+it.q || 0) * (+it.r || 0)) + "</td></tr>";
    }).join("");
    $("iv-paper").innerHTML =
      '<div class="ph"><div>' + (logo ? '<img class="logo" src="' + logo + '" alt="">' : "") + '<h2 style="color:' + esc(color) + '">' + esc($("iv-title").value || "INVOICE") + '</h2></div>' +
      '<div class="meta"><div><strong>No.</strong> ' + esc($("iv-number").value) + "</div><div><strong>Issued</strong> " + fmtDate($("iv-date").value) + "</div><div><strong>Due</strong> " + fmtDate($("iv-due").value) + "</div></div></div>" +
      '<div class="parties"><div><div class="t">From</div>' + esc($("iv-from").value) + '</div><div><div class="t">Bill to</div>' + esc($("iv-to").value) + "</div></div>" +
      '<table><thead><tr style="background:' + esc(color) + '"><th>Description</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<div class="tots"><div><span>Subtotal</span><span>' + m(t.sub) + "</span></div>" +
      (t.disc ? "<div><span>Discount (" + RW.num("iv-discount") + "%)</span><span>− " + m(t.disc) + "</span></div>" : "") +
      (t.tax ? "<div><span>Tax (" + RW.num("iv-tax") + "%)</span><span>" + m(t.tax) + "</span></div>" : "") +
      '<div class="grand"><span>Total due</span><span>' + m(t.total) + "</span></div></div>" +
      ($("iv-notes").value ? '<div class="notes">' + esc($("iv-notes").value) + "</div>" : "");
    $("iv-total-chip").textContent = m(t.total);
  }
  function update() { renderPreview(); save(); }

  document.addEventListener("input", function (e) {
    var el = e.target;
    if (el.dataset && el.dataset.k) { var it = items[+el.dataset.i]; it[el.dataset.k] = el.dataset.k === "d" ? el.value : el.value; }
    update();
  });
  document.addEventListener("change", update);
  document.addEventListener("click", function (e) {
    var d = e.target.closest("[data-del]");
    if (d) { items.splice(+d.dataset.del, 1); if (!items.length) items.push({ d: "", q: 1, r: 0 }); renderItems(); update(); }
  });
  $("iv-add").addEventListener("click", function () { items.push({ d: "", q: 1, r: 0 }); renderItems(); update(); var ins = $("iv-items").querySelectorAll('input[data-k="d"]'); ins[ins.length - 1].focus(); });
  $("iv-logo").addEventListener("change", function () {
    var file = this.files && this.files[0]; if (!file) return;
    var img = new Image(), fr = new FileReader();
    fr.onload = function () {
      img.onload = function () { // downscale + normalise to PNG so jsPDF can embed any format
        var s = Math.min(1, 400 / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); logo = c.toDataURL("image/png"); update();
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
  $("iv-logo-clear").addEventListener("click", function () { logo = null; $("iv-logo").value = ""; update(); });
  $("iv-reset").addEventListener("click", function () {
    if (!confirm("Clear this invoice and start a new one?")) return;
    localStorage.removeItem(KEY); fields.forEach(function (k) { if (k !== "iv-currency" && k !== "iv-color" && k !== "iv-title") $(k).value = ""; });
    items = [{ d: "", q: 1, r: 0 }]; logo = null; load(); renderItems(); update();
  });
  $("iv-pdf").addEventListener("click", function () { var doc = buildPdf(); if (doc) doc.save(($("iv-title").value || "Invoice").replace(/\s+/g, "-") + "-" + ($("iv-number").value || "draft").replace(/[^\w\-]+/g, "") + ".pdf"); });

  function hex(c) { var h = c.replace("#", ""); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  // jsPDF's built-in fonts are Latin-1 only; swap common Unicode punctuation so nothing renders as junk.
  function a(s) { return String(s || "").replace(/[–—−]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, "...").replace(/[^\x00-\xFF]/g, "?"); }
  function pm(v) { return a(m(v)); }

  function buildPdf() {
    if (!window.jspdf) { alert("The PDF library didn't load. Check your connection and refresh the page."); return null; }
    var doc = new window.jspdf.jsPDF({ unit: "pt", format: $("iv-paper-size").value || "letter" });
    var W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), L = 50, R = W - 50, y = 56;
    var color = hex($("iv-color").value || "#0f766e"), t = totals();
    if (logo) { try { var p = doc.getImageProperties(logo), h = 44, w = p.width * h / p.height; if (w > 150) { w = 150; h = p.height * w / p.width; } doc.addImage(logo, "PNG", L, y - 10, w, h); y += h + 6; } catch (e) {} }
    doc.setFont("helvetica", "bold"); doc.setFontSize(24); doc.setTextColor(color[0], color[1], color[2]);
    doc.text(a($("iv-title").value || "INVOICE"), L, y + 14);
    doc.setFontSize(10); doc.setTextColor(60);
    var my = 56; [["No.", $("iv-number").value], ["Issued", fmtDate($("iv-date").value)], ["Due", fmtDate($("iv-due").value)]].forEach(function (r) {
      doc.setFont("helvetica", "bold"); doc.text(a(r[0]), R - 120, my); doc.setFont("helvetica", "normal"); doc.text(a(r[1]), R, my, { align: "right" }); my += 15;
    });
    y = Math.max(y + 44, my + 20);
    doc.setFontSize(8); doc.setFont("helvetica", "bold"); doc.setTextColor(120);
    doc.text("FROM", L, y); doc.text("BILL TO", W / 2 + 10, y); y += 13;
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(30);
    var fromL = doc.splitTextToSize(a($("iv-from").value), W / 2 - 70), toL = doc.splitTextToSize(a($("iv-to").value), W / 2 - 60);
    doc.text(fromL, L, y); doc.text(toL, W / 2 + 10, y);
    y += Math.max(fromL.length, toL.length) * 12.5 + 24;
    var cQ = R - 190, cR = R - 110;
    function head() {
      doc.setFillColor(color[0], color[1], color[2]); doc.rect(L, y - 13, R - L, 22, "F");
      doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
      doc.text("DESCRIPTION", L + 8, y + 1); doc.text("QTY", cQ, y + 1, { align: "right" }); doc.text("RATE", cR, y + 1, { align: "right" }); doc.text("AMOUNT", R - 8, y + 1, { align: "right" });
      y += 24; doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(30);
    }
    head();
    items.forEach(function (it) {
      var lines = doc.splitTextToSize(a(it.d), cQ - L - 60), rh = lines.length * 12.5 + 8;
      if (y + rh > H - 140) { doc.addPage(); y = 60; head(); }
      doc.text(lines, L + 8, y); doc.text(a(String(it.q)), cQ, y, { align: "right" });
      doc.text(pm(+it.r || 0), cR, y, { align: "right" }); doc.text(pm((+it.q || 0) * (+it.r || 0)), R - 8, y, { align: "right" });
      y += rh - 8; doc.setDrawColor(230); doc.line(L, y, R, y); y += 16;
    });
    if (y > H - 150) { doc.addPage(); y = 60; }
    var tx = R - 210;
    function tl(label, val, bold) { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.text(a(label), tx, y); doc.text(val, R - 8, y, { align: "right" }); y += 17; }
    y += 4; tl("Subtotal", pm(t.sub));
    if (t.disc) tl("Discount (" + RW.num("iv-discount") + "%)", "-" + pm(t.disc));
    if (t.tax) tl("Tax (" + RW.num("iv-tax") + "%)", pm(t.tax));
    doc.setDrawColor(30); doc.setLineWidth(1.2); doc.line(tx, y - 8, R, y - 8); y += 8; doc.setFontSize(13);
    tl("Total due", pm(t.total), true); doc.setFontSize(10); doc.setLineWidth(.5);
    var notes = a($("iv-notes").value);
    if (notes) {
      y += 14; doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(120); doc.text("NOTES", L, y); y += 13;
      doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(60);
      var nl = doc.splitTextToSize(notes, R - L); if (y + nl.length * 12 > H - 40) { doc.addPage(); y = 60; } doc.text(nl, L, y);
    }
    return doc;
  }
  window.RW_buildInvoicePdf = buildPdf; // used by the automated smoke test

  load(); renderItems(); update();
})();
