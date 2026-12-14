/**
 * Owner-only seasonal theme configuration (no visitor-facing toggle).
 *
 * - "auto"   : Automatically switches by calendar date:
 *              May–September  -> "summer" (Warm Sand + Pantone 2027 Aqua Splash #85CED1)
 *              October–April  -> "winter" (Original icy-blue palette)
 * - "winter" : Force Winter theme year-round
 * - "summer" : Force Summer theme year-round
 */
export const SEASON_MODE = "auto";

const THEME_META_COLORS = {
  winter: "#dceeff",
  summer: "#85ced1",
};

/**
 * Resolves the active seasonal theme ("winter" | "summer").
 * In local development only, ?theme=summer or ?theme=winter overrides the date
 * so both themes can be previewed without changing the system clock.
 */
export const resolveSeasonTheme = (
  date = new Date(),
  search = typeof window !== "undefined" ? window.location.search : "",
) => {
  if (process.env.NODE_ENV === "development" && search) {
    const params = new URLSearchParams(search);
    const preview = params.get("theme");
    if (preview === "winter" || preview === "summer") {
      return preview;
    }
  }

  if (SEASON_MODE === "winter" || SEASON_MODE === "summer") {
    return SEASON_MODE;
  }

  const month = date.getMonth(); // 0 = Jan, 4 = May, 8 = Sep
  return month >= 4 && month <= 8 ? "summer" : "winter";
};

export const applySeasonTheme = (date = new Date()) => {
  if (typeof document === "undefined") {
    return "winter";
  }

  const theme = resolveSeasonTheme(date);
  document.documentElement.dataset.theme = theme;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", THEME_META_COLORS[theme]);
  }

  return theme;
};
