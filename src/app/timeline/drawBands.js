import { THEME } from "../theme.js";

/** Crisp 1px horizontal line. */
function hline(context, y, width) {
  const crisp = Math.round(y) + 0.5;
  context.beginPath();
  context.moveTo(0, crisp);
  context.lineTo(width, crisp);
  context.stroke();
}

/**
 * Background of the map: alternating year bands, a line at every 1 January
 * (stronger every decade) and dashed month lines when zoomed in.
 */
export function drawBands(context, { width }, { years, months, end }) {
  context.fillStyle = THEME.band;

  for (const { year, top, bottom } of years) {
    if (year % 2 === 1) {
      context.fillRect(0, top, width, bottom - top);
    }
  }

  context.lineWidth = 1;
  context.strokeStyle = THEME.lineFaint;
  context.setLineDash([3, 5]);

  for (const { y } of months) {
    hline(context, y, width);
  }

  context.setLineDash([]);

  for (const { year, top } of years) {
    context.strokeStyle = year % 10 === 0 ? THEME.lineStrong : THEME.line;
    hline(context, top, width);
  }

  if (years.length > 0) {
    context.strokeStyle = THEME.line;
    hline(context, end, width);
  }
}
