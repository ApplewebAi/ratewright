(function () {
  var f = document.getElementById("se-form");
  function calc() {
    var profit = RW.num("se-profit"), wages = RW.num("se-wages"), base = RW.num("se-wagebase"),
        status = document.getElementById("se-status").value;
    var thr = { single: 200000, mfj: 250000, mfs: 125000, hoh: 200000 }[status] || 200000;
    var earnings = Math.max(profit, 0) * 0.9235;
    var applies = earnings >= 400;
    var ssRoom = Math.max(base - wages, 0);
    var ss = applies ? Math.min(earnings, ssRoom) * 0.124 : 0;
    var med = applies ? earnings * 0.029 : 0;
    var addl = applies ? Math.max(earnings - Math.max(thr - wages, 0), 0) * 0.009 : 0;
    var total = ss + med;
    RW.set("se-out-total", RW.money2(total)); RW.set("se-out-total2", RW.money2(total));
    RW.set("se-out-earn", RW.money2(earnings));
    RW.set("se-out-ss", RW.money2(ss));
    RW.set("se-out-med", RW.money2(med));
    RW.set("se-out-half", RW.money2(total / 2));
    RW.set("se-out-addl", RW.money2(addl));
    RW.set("se-out-eff", RW.pct(profit > 0 ? total / profit * 100 : 0, 2));
    RW.set("se-out-cap", earnings > ssRoom && applies ? "Your earnings pass the Social Security wage base, so the 12.4% part stops at " + RW.money(ssRoom) + "." : "");
    RW.set("se-out-min", !applies && profit > 0 ? "Net earnings under $400 — no SE tax is due (IRS Schedule SE threshold)." : "");
  }
  RW.bind(f, calc);
})();
