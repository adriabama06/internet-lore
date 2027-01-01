import { yearOf } from "../../shared/dates.mjs";
import { TimeScale } from "../../shared/timeScale.mjs";

/**
 * Vertical scale of the map: every month takes this many map pixels, so one
 * year is `12 * PX_PER_MONTH`. Cards are `NODE_HEIGHT` tall, so entries closer
 * in time than ~`NODE_HEIGHT / PX_PER_MONTH` months end up side by side.
 */
export const PX_PER_MONTH = 20;

/** Time scale covering every year from the oldest to the newest entry. */
export function createTimeScale(nodes) {
  const years = nodes.map((node) => yearOf(node.creation));
  const fallback = new Date().getUTCFullYear();

  return new TimeScale({
    startYear: years.length ? Math.min(...years) : fallback,
    endYear: years.length ? Math.max(...years) : fallback,
    pxPerMonth: PX_PER_MONTH,
  });
}

/** Sets each node's `y` from its date and sorts `nodes` top to bottom. */
export function placeOnTimeline(nodes, scale) {
  for (const node of nodes) {
    node.y = Math.round(scale.dateY(node.creation));
  }

  nodes.sort((a, b) => a.y - b.y || a.id.localeCompare(b.id));
}
