// Add an exact partner tracking URL and set active=true only when an approved
// destination is supplied. Entries are scoped by casino and market.
window.AFFILIATE_DESTINATIONS = Object.freeze([
  Object.freeze({
    casinoId: "ninjacasino",
    market: "FI",
    active: false,
    trackingUrl: null,
    metadata: Object.freeze({})
  }),
  Object.freeze({
    casinoId: "boostcasino",
    market: "FI",
    active: false,
    trackingUrl: null,
    metadata: Object.freeze({})
  })
]);
