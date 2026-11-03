(function () {
  "use strict";

  const entries = window.AFFILIATE_DESTINATIONS;
  if (!Array.isArray(entries)) return;

  const byCasinoAndMarket = new Map(
    entries.map((entry) => [`${entry.casinoId}:${entry.market}`, entry])
  );

  const isSafeTrackingUrl = (value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  };

  document.querySelectorAll("[data-affiliate-cta]").forEach((placeholder) => {
    const casinoId = placeholder.dataset.casinoId;
    const market = placeholder.dataset.market;
    const entry = byCasinoAndMarket.get(`${casinoId}:${market}`);
    if (!entry || entry.active !== true || typeof entry.trackingUrl !== "string" || !entry.trackingUrl.trim() || !isSafeTrackingUrl(entry.trackingUrl)) {
      return;
    }

    const link = document.createElement("a");
    link.className = placeholder.className.replace(/\baffiliate-cta-disabled\b/g, "").trim();
    link.href = entry.trackingUrl;
    link.target = "_blank";
    link.rel = "nofollow sponsored noopener noreferrer";
    link.textContent = placeholder.dataset.activeLabel || "Katso tarjous";
    link.addEventListener("click", () => {
      window.dispatchEvent(new CustomEvent("affiliate-click", {
        detail: {
          casinoId: entry.casinoId,
          market: entry.market,
          placement: placeholder.dataset.placement || "pikakasinot"
        }
      }));
    });
    placeholder.replaceWith(link);
  });
})();
