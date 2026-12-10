(() => {
  const THEME_PROXY_KEYS = new Set([
    "urbanization",
    "lifeExpectancy",
    "gdpPpp",
    "inflationHistory",
    "unemployment",
    "debt",
    "militarySpending",
    "exportVolume",
    "naturalResources",
    "geopoliticalIndex",
    "diplomaticReach"
  ]);

  const choices = ["dark", "light", "system"];
  const media = window.matchMedia?.("(prefers-color-scheme: light)");
  const key = "geo-risk-appearance";
  let preference = "dark";
  try {
    const stored = localStorage.getItem(key);
    if (choices.includes(stored)) preference = stored;
  } catch { /* Session defaults remain available. */ }
  function applyAppearance() {
    document.documentElement.dataset.appearance = preference === "system" ? (media?.matches ? "light" : "dark") : preference;
  }
  applyAppearance();
  media?.addEventListener?.("change", () => { if (preference === "system") applyAppearance(); });
  window.GeoRiskTheme = {
    THEME_PROXY_KEYS,
    getAppearance: () => preference,
    setAppearance(value) {
      if (!choices.includes(value)) return false;
      preference = value;
      applyAppearance();
      try { localStorage.setItem(key, preference); return true; } catch { return false; }
    }
  };
})();
