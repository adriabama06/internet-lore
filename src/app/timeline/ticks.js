/** Label every N years, choosing the smallest N that leaves enough room. */
const YEAR_STEPS = [1, 2, 5, 10, 25, 50];
const MIN_YEAR_LABEL_GAP = 24;
/** Screen pixels per month needed before month lines / month names appear. */
const MIN_MONTH_LINE_GAP = 9;
const MIN_MONTH_LABEL_GAP = 15;
const OFFSCREEN_MARGIN = 20;

/**
 * Which years and months are visible and where they are on screen (pure).
 * @param {import("../../shared/timeScale.mjs").TimeScale} scale
 * @param {import("../graph/Viewport.js").Viewport} viewport
 */
export function computeTicks(scale, viewport) {
  const { height, zoom } = viewport;
  const toScreen = (mapY) => viewport.screenY(mapY);
  const pxPerYear = scale.pxPerYear * zoom;
  const pxPerMonth = scale.pxPerMonth * zoom;
  const yearStep = YEAR_STEPS.find((step) => step * pxPerYear >= MIN_YEAR_LABEL_GAP) ?? YEAR_STEPS.at(-1);

  const firstYear = Math.max(scale.startYear, Math.floor(scale.yearAt(viewport.mapY(0))));
  const lastYear = Math.min(scale.endYear, Math.floor(scale.yearAt(viewport.mapY(height))));

  const years = [];
  const months = [];

  for (let year = firstYear; year <= lastYear; year++) {
    years.push({
      year,
      top: toScreen(scale.yearY(year)),
      bottom: toScreen(scale.yearY(year + 1)),
      labeled: year % yearStep === 0,
    });

    if (pxPerMonth >= MIN_MONTH_LINE_GAP) {
      for (let month = 2; month <= 12; month++) {
        const y = toScreen(scale.monthY(year, month));

        if (y > -OFFSCREEN_MARGIN && y < height + OFFSCREEN_MARGIN) {
          months.push({ month, y });
        }
      }
    }
  }

  return {
    years,
    months,
    yearStep,
    monthLabels: pxPerMonth >= MIN_MONTH_LABEL_GAP,
    start: toScreen(scale.top),
    end: toScreen(scale.bottom),
  };
}
