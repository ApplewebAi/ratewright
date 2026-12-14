/*
 * Ratewright — monetization settings.
 * The owner edits ONLY this file (it can be edited right on GitHub: open the file, click the pencil, Commit).
 * Anything still set to "TODO" stays hidden from visitors, so the live site never shows a broken link.
 * Preview every slot (even TODO ones) by adding ?preview=monetization to any page URL.
 */
window.RW_CONFIG = {
  // Google AdSense — leave empty until AdSense approves the site.
  // After approval paste your publisher ID, e.g. "ca-pub-0000000000000000", and set ADSENSE_ENABLED to true.
  ADSENSE_ENABLED: false,
  ADSENSE_CLIENT: "",

  // "Pro invoice templates" upsell — paste your Gumroad product link here.
  GUMROAD_URL: "TODO", // e.g. the link Gumroad shows you after you publish the product

  // Affiliate recommendations — replace each "TODO" with the tracking link the affiliate program gives you.
  AFFILIATES: [
    { name: "TODO: Accounting software", blurb: "Track income and expenses, and see your profit any day.", url: "TODO" },
    { name: "TODO: Invoicing & payments app", blurb: "Send invoices, accept card/ACH payments, and get paid faster.", url: "TODO" },
    { name: "TODO: Tax filing for self-employed", blurb: "File Schedule C and Schedule SE with guided help.", url: "TODO" },
    { name: "TODO: Business bank account", blurb: "Keep business money separate from personal money.", url: "TODO" }
  ]
};
