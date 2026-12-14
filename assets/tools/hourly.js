(function () {
  var f = document.getElementById("hr-form");
  function calc() {
    var income = RW.num("hr-income"), exp = RW.num("hr-expenses"), tax = RW.num("hr-tax") / 100,
        weeksOff = RW.num("hr-weeksoff"), hpw = RW.num("hr-hours"), bill = RW.num("hr-billable") / 100,
        hpd = RW.num("hr-hpd") || 8, buffer = RW.num("hr-buffer") / 100;
    tax = Math.min(Math.max(tax, 0), 0.95);
    var preTax = income / (1 - tax);
    var gross = (preTax + exp) * (1 + buffer);
    var weeks = Math.max(52 - weeksOff, 0);
    var billableHrs = weeks * hpw * bill;
    var hourly = billableHrs > 0 ? gross / billableHrs : 0;
    RW.set("hr-out-rate", RW.money2(hourly));
    RW.set("hr-out-day", RW.money(hourly * hpd));
    RW.set("hr-out-week", RW.money(weeks ? gross / weeks : 0));
    RW.set("hr-out-month", RW.money(gross / 12));
    RW.set("hr-out-hours", Math.round(billableHrs).toLocaleString("en-US") + " hrs");
    RW.set("hr-out-weeks", weeks + " weeks");
    RW.set("hr-b-income", RW.money(income));
    RW.set("hr-b-tax", RW.money(preTax - income));
    RW.set("hr-b-exp", RW.money(exp));
    RW.set("hr-b-buffer", RW.money(gross - preTax - exp));
    RW.set("hr-b-gross", RW.money(gross));
    RW.set("hr-out-salary-eq", billableHrs > 0 ? "If you only got paid for 2,080 hours like an employee, this would be " + RW.money2(gross / 2080) + "/hr — the gap is your unpaid admin, sales and time off." : "");
  }
  RW.bind(f, calc);
})();
