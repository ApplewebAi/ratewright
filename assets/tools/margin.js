(function () {
  var mode = "price", f = document.getElementById("pm-form");
  var groups = { price: ["pm-g-price"], margin: ["pm-g-margin"], markup: ["pm-g-markup"] };
  RW.seg(document.getElementById("pm-mode"), function (v) { mode = v; show(); calc(); });
  function show() {
    Object.keys(groups).forEach(function (k) { groups[k].forEach(function (id) { document.getElementById(id).hidden = k !== mode; }); });
  }
  function calc() {
    var cost = RW.num("pm-cost"), price;
    if (mode === "price") price = RW.num("pm-price");
    else if (mode === "margin") { var m = RW.num("pm-margin") / 100; price = m < 1 ? cost / (1 - m) : NaN; }
    else price = cost * (1 + RW.num("pm-markup") / 100);
    var profit = price - cost;
    var margin = price ? profit / price * 100 : 0, markup = cost ? profit / cost * 100 : 0;
    var ok = isFinite(price);
    RW.set("pm-out-price", ok ? RW.money2(price) : "—");
    RW.set("pm-out-profit", ok ? RW.money2(profit) : "—");
    RW.set("pm-out-margin", ok ? RW.pct(margin, 2) : "—");
    RW.set("pm-out-markup", ok && cost ? RW.pct(markup, 2) : "—");
    RW.set("pm-out-warn", !ok ? "A margin of 100% or more is impossible: price would have to be infinite." : (profit < 0 ? "You are selling below cost — this is a loss." : ""));
  }
  show(); RW.bind(f, calc);
})();
