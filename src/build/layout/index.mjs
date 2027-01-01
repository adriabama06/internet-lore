import { placeColumns } from "./columns.mjs";
import { createTimeScale, placeOnTimeline } from "./timeline.mjs";

/**
 * Sets `x` and `y` on every node and sorts them top to bottom.
 * `y` comes from a linear time scale; `x` keeps cards apart and near their links.
 * @returns {import("../../shared/timeScale.mjs").TimeScale} the scale, for the frontend
 */
export function layoutGraph(nodes, edges) {
  const scale = createTimeScale(nodes);
  placeOnTimeline(nodes, scale);

  if (nodes.length > 0) {
    placeColumns(nodes, edges);
  }

  return scale;
}
