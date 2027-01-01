import { MONTHS_SHORT } from "../../shared/dates.mjs";
import { THEME } from "../theme.js";

const SPINE_X = 14;
const LABEL_X = 24;
const YEAR_LABEL_HEIGHT = 16;
const STICKY_TOP = 6;
const MARKER_RADIUS = 2.5;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Where each labeled year is written. With one label per year the label
 * sticks to the top of the screen while its band is visible.
 */
function yearLabels({ years, yearStep }) {
  return years
    .filter(({ labeled }) => labeled)
    .map(({ year, top, bottom }) => ({
      year,
      top,
      y: yearStep === 1 ? clamp(top + 4, STICKY_TOP, bottom - YEAR_LABEL_HEIGHT - 2) : top - YEAR_LABEL_HEIGHT / 2,
    }));
}

/**
 * Left ruler: spine, a dot per entry, year labels (sticky) and month names
 * when zoomed in. Drawn above the map with a fading white backdrop.
 */
export function drawAxis(context, { width, height }, ticks, markers) {
  const backdrop = context.createLinearGradient(0, 0, width, 0);
  backdrop.addColorStop(0, "rgb(255 255 255 / 0.97)");
  backdrop.addColorStop(0.72, "rgb(255 255 255 / 0.92)");
  backdrop.addColorStop(1, "rgb(255 255 255 / 0)");
  context.fillStyle = backdrop;
  context.fillRect(0, 0, width, height);

  const spineTop = clamp(ticks.start, 0, height);
  const spineBottom = clamp(ticks.end, 0, height);

  if (spineBottom <= spineTop) {
    return;
  }

  context.strokeStyle = THEME.lineStrong;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(SPINE_X, spineTop);
  context.lineTo(SPINE_X, spineBottom);
  context.stroke();

  context.lineWidth = 1;
  context.strokeStyle = THEME.faint;

  for (const { top } of ticks.years) {
    context.beginPath();
    context.moveTo(SPINE_X - 4, Math.round(top) + 0.5);
    context.lineTo(SPINE_X + 5, Math.round(top) + 0.5);
    context.stroke();
  }

  context.fillStyle = THEME.accent;
  context.globalAlpha = 0.55;

  for (const y of markers) {
    if (y > spineTop && y < spineBottom) {
      context.beginPath();
      context.arc(SPINE_X, y, MARKER_RADIUS, 0, Math.PI * 2);
      context.fill();
    }
  }

  context.globalAlpha = 1;
  context.textBaseline = "top";

  const labels = yearLabels(ticks);

  if (ticks.monthLabels) {
    context.font = `500 10px ${THEME.font}`;
    context.fillStyle = THEME.faint;

    for (const { month, y } of ticks.months) {
      const hidden = labels.some((label) => y > label.y - 8 && y < label.y + YEAR_LABEL_HEIGHT + 6);

      if (!hidden) {
        context.fillText(MONTHS_SHORT[month - 1], LABEL_X, y - 6);
      }
    }
  }

  for (const { year, y } of labels) {
    context.font = `${year % 10 === 0 ? 700 : 600} 12px ${THEME.font}`;
    context.fillStyle = year % 10 === 0 ? THEME.ink : THEME.inkSoft;
    context.fillText(String(year), LABEL_X, y);
  }
}
