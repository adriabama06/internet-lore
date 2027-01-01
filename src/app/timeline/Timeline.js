import { CanvasLayer } from "./CanvasLayer.js";
import { drawAxis } from "./drawAxis.js";
import { drawBands } from "./drawBands.js";
import { computeTicks } from "./ticks.js";

/**
 * Time grid that follows the camera: year bands behind the map and a
 * year/month ruler on the left. Redraws at most once per animation frame.
 */
export class Timeline {
  #frame = 0;

  /**
   * @param {object} options
   * @param {import("../../shared/timeScale.mjs").TimeScale} options.scale
   * @param {import("../graph/Viewport.js").Viewport} options.viewport
   * @param {HTMLCanvasElement} options.bands  canvas placed under the map
   * @param {HTMLCanvasElement} options.axis   canvas placed over the map, on the left
   * @param {number[]} options.markers  map Y of every entry (dots on the ruler)
   */
  constructor({ scale, viewport, bands, axis, markers }) {
    this.scale = scale;
    this.viewport = viewport;
    this.bands = new CanvasLayer(bands);
    this.axis = new CanvasLayer(axis);
    this.markers = markers;

    viewport.onChange(() => this.requestDraw());
    window.addEventListener("resize", () => this.requestDraw());
    this.draw();
  }

  requestDraw() {
    this.#frame ||= requestAnimationFrame(() => {
      this.#frame = 0;
      this.draw();
    });
  }

  draw() {
    const ticks = computeTicks(this.scale, this.viewport);
    const markers = this.markers.map((y) => this.viewport.screenY(y));

    drawBands(this.bands.context, this.bands.begin(), ticks);
    drawAxis(this.axis.context, this.axis.begin(), ticks, markers);
  }
}
