(function () {
  var f = document.getElementById("lf-form"), method = "annual";
  RW.seg(document.getElementById("lf-method"), function (v) { method = v; show(); calc(); });
  function show() {
    document.getElementById("lf-g-rate").hidden = method === "flat";
    document.getElementById("lf-g-flat").hidden = method !== "flat" && method !== "both";
    document.getElementById("lf-rate-label").textContent = method === "monthly" || method === "compound" ? "Interest rate per month" : "Interest rate per year (APR)";
  }
  var today = new Date(); var iso = function (d) { return d.toISOString().slice(0, 10); };
  var pd = document.getElementById("lf-paid"); if (!pd.value) pd.value = iso(today);
  var dd = document.getElementById("lf-due"); if (!dd.value) { var d = new Date(today); d.setDate(d.getDate() - 45); dd.value = iso(d); }
  function calc() {
    var amt = RW.num("lf-amount"), rate = RW.num("lf-rate") / 100, flat = RW.num("lf-flat"), grace = RW.num("lf-grace");
    var due = new Date(dd.value + "T00:00:00"), paid = new Date(pd.value + "T00:00:00");
    var days = Math.round((paid - due) / 86400000);
    var late = Math.max(days - grace, 0);
    if (!isFinite(late)) late = 0;
    var interest = 0;
    if (method === "annual" || method === "both") interest = amt * rate * late / 365;
    else if (method === "monthly") interest = amt * rate * late / (365 / 12);
    else if (method === "compound") interest = amt * (Math.pow(1 + rate, late / (365 / 12)) - 1);
    var fee = late > 0 && (method === "flat" || method === "both") ? flat : 0;
    var total = interest + fee;
    RW.set("lf-out-total", RW.money2(total)); RW.set("lf-out-total2", RW.money2(total));
    RW.set("lf-out-owed", RW.money2(amt + total));
    RW.set("lf-out-days", (isFinite(days) ? Math.max(days, 0) : 0) + " days");
    RW.set("lf-out-charge", late + " days");
    RW.set("lf-out-int", RW.money2(interest));
    RW.set("lf-out-flat", RW.money2(fee));
    var daily = (method === "annual" || method === "both") ? amt * rate / 365 : (method === "monthly" ? amt * rate / (365 / 12) : 0);
    RW.set("lf-out-daily", daily ? RW.money2(daily) + " per day" : "—");
    RW.set("lf-out-msg", days <= 0 ? "Payment date is on or before the due date — nothing is late." : (late === 0 ? "Still inside the grace period." : ""));
  }
  show(); RW.bind(f, calc);
})();
