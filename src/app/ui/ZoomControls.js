import { GLYPHS } from "./glyphs.js";

const ZOOM_STEP = 1.5;

/** Floating +, − and "fit" buttons. */
export class ZoomControls {
  /**
   * @param {object} options
   * @param {HTMLElement} options.container
   * @param {import("../graph/Viewport.js").Viewport} options.viewport
   */
  constructor({ container, viewport }) {
    container.innerHTML = `
      <button type="button" class="icon-btn" data-zoom="in" title="Zoom in" aria-label="Zoom in">${GLYPHS.plus}</button>
      <button type="button" class="icon-btn" data-zoom="out" title="Zoom out" aria-label="Zoom out">${GLYPHS.minus}</button>
      <span class="controls-sep"></span>
      <button type="button" class="icon-btn" data-zoom="fit" title="Show the whole map" aria-label="Show the whole map">${GLYPHS.fit}</button>
    `;

    container.addEventListener("click", (event) => {
      const action = event.target.closest("button")?.dataset.zoom;

      if (action === "in") {
        viewport.zoomBy(ZOOM_STEP);
      } else if (action === "out") {
        viewport.zoomBy(1 / ZOOM_STEP);
      } else if (action === "fit") {
        viewport.fit(undefined, { animate: true });
      }
    });
  }
}
