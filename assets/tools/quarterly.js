(function () {
  /* 2026 federal figures (IRS Rev. Proc. 2025-32; SSA 2026 wage base). Every value is editable on the page. */
  var DEFAULTS = {
    single: { std: 16100, br: [[12400, 10], [50400, 12], [105700, 22], [201775, 24], [256225, 32], [640600, 35], [null, 37]], addl: 200000 },
    mfj:    { std: 32200, br: [[24800, 10], [100800, 12], [211400, 22], [403550, 24], [512450, 32], [768700, 35], [null, 37]], addl: 250000 },
    hoh:    { std: 24150, br: [[17700, 10], [67450, 12], [105700, 22], [201750, 24], [256200, 32], [640600, 35], [null, 37]], addl: 200000 }
  };
  var f = document.getElementById("qt-form"), tb = document.getElementById("qt-brackets"), statusEl = document.getElementById("qt-status");
  function loadDefaults() {
    var d = DEFAULTS[statusEl.value];
    document.getElementById("qt-std").value = d.std;
    document.getElementById("qt-addl").value = d.addl;
    tb.innerHTML = "";
    d.br.forEach(function (b) {
      var tr = document.createElement("tr");
      tr.innerHTML = '<td><input type="number" min="0" step="1" class="br-top" aria-label="Bracket upper limit" ' + (b[0] == null ? 'value="" placeholder="and above" disabled' : 'value="' + b[0] + '"') + '></td>' +
        '<td><div class="affix has-suf"><input type="number" min="0" max="100" step="0.1" class="br-rate" aria-label="Rate" value="' + b[1] + '"><span class="suf">%</span></div></td>';
      tb.appendChild(tr);
    });
  }
  statusEl.addEventListener("change", loadDefaults);
  document.getElementById("qt-reset").addEventListener("click", function (e) { e.preventDefault(); loadDefaults(); calc(); });
  function incomeTax(taxable) {
    var prev = 0, tax = 0;
    var rows = tb.querySelectorAll("tr");
    for (var i = 0; i < rows.length; i++) {
      var topEl = rows[i].querySelector(".br-top"), rate = RW.num(rows[i].querySelector(".br-rate")) / 100;
      var top = topEl.disabled || topEl.value === "" ? Infinity : RW.num(topEl);
      if (taxable > prev) tax += (Math.min(taxable, top) - prev) * rate;
      prev = top; if (taxable <= top) break;
    }
    return tax;
  }
  function calc() {
    var profit = RW.num("qt-profit"), other = RW.num("qt-other"), withheld = RW.num("qt-withheld"),
        std = RW.num("qt-std"), itemized = RW.num("qt-itemized"), base = RW.num("qt-wagebase"), addlThr = RW.num("qt-addl"),
        statePct = RW.num("qt-state") / 100, prior = RW.num("qt-prior"), hi = document.getElementById("qt-hi").checked;
    var earn = Math.max(profit, 0) * 0.9235;
    var se = earn >= 400 ? Math.min(earn, Math.max(base - other, 0)) * 0.124 + earn * 0.029 : 0;
    var addl = earn >= 400 ? Math.max(earn - Math.max(addlThr - other, 0), 0) * 0.009 : 0;
    var agi = profit + other - se / 2;
    var ded = Math.max(std, itemized);
    var taxable = Math.max(agi - ded, 0);
    var it = incomeTax(taxable);
    var fedTotal = it + se + addl;
    var fedDue = Math.max(fedTotal - withheld, 0);
    var stateTax = Math.max(profit, 0) * statePct;
    var required = fedTotal, sh = "";
    if (prior > 0) {
      var priorReq = prior * (hi ? 1.1 : 1.0);
      required = Math.min(fedTotal * 0.9, priorReq);
      sh = "Safe-harbor minimum: the smaller of 90% of this year's tax (" + RW.money(fedTotal * 0.9) + ") and " + (hi ? "110%" : "100%") + " of last year's (" + RW.money(priorReq) + ").";
    }
    var q = Math.max(required - withheld, 0) / 4;
    RW.set("qt-out-q", RW.money(q));
    RW.set("qt-out-state", statePct > 0 ? "+ about " + RW.money(stateTax / 4) + " per quarter for state income tax (your rate)" : "");
    RW.set("qt-out-annual", RW.money(fedDue));
    RW.set("qt-out-eff", RW.pct(profit + other > 0 ? fedTotal / (profit + other) * 100 : 0));
    RW.set("qt-b-se", RW.money(se));
    RW.set("qt-b-addl", RW.money(addl));
    RW.set("qt-b-agi", RW.money(agi));
    RW.set("qt-b-ded", "− " + RW.money(ded));
    RW.set("qt-b-taxable", RW.money(taxable));
    RW.set("qt-b-it", RW.money(it));
    RW.set("qt-b-with", "− " + RW.money(withheld));
    RW.set("qt-b-total", RW.money(fedDue));
    RW.set("qt-out-sh", sh);
    ["qt-d1", "qt-d2", "qt-d3", "qt-d4"].forEach(function (id) { RW.set(id, RW.money(q)); });
  }
  loadDefaults();
  f.addEventListener("input", calc); f.addEventListener("change", calc); calc();
})();
