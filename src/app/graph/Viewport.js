const FIT_PADDING = 48;
const MAX_FIT_ZOOM = 1;
const MIN_FOCUS_ZOOM = 0.9;
const ANIMATION_MS = 320;
const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Camera over the map: zoom, pan and conversions between map coordinates
 * and screen pixels. The rest of the UI uses this instead of touching Cytoscape.
 *
 * `insets` returns the screen space covered by overlays (time axis, details
 * panel), so fitting and centering use only the visible part of the map.
 */
export class Viewport {
  #cy;
  #insets;
  #repaintTimer;

  constructor(cy, { insets = () => NO_INSETS } = {}) {
    this.#cy = cy;
    this.#insets = insets;
  }

  get width() {
    return this.#cy.width();
  }

  get height() {
    return this.#cy.height();
  }

  get zoom() {
    return this.#cy.zoom();
  }

  /** Calls `callback` whenever the camera moves, zooms or the container resizes. */
  onChange(callback) {
    this.#cy.on("viewport resize", callback);
  }

  /** Screen Y (px, relative to the map container) of a map Y. */
  screenY(mapY) {
    return mapY * this.#cy.zoom() + this.#cy.pan().y;
  }

  /** Map Y at a screen Y. */
  mapY(screenY) {
    return (screenY - this.#cy.pan().y) / this.#cy.zoom();
  }

  /** Screen rectangle of a node, or null if it does not exist. */
  screenBox(id) {
    const element = this.#cy.getElementById(id);
    return element.nonempty() ? element.renderedBoundingBox() : null;
  }

  /**
   * Shows the given entries (all when omitted), without zooming in past 100%.
   * @param {Iterable<string>} [ids]
   */
  fit(ids, { animate = false } = {}) {
    const cy = this.#cy;
    const elements = ids ? cy.collection([...ids].map((id) => cy.getElementById(id))) : cy.nodes();

    if (elements.empty()) {
      return;
    }

    const box = elements.boundingBox();
    const frame = this.#frame();
    const zoom = clamp(
      Math.min(
        (frame.width - 2 * FIT_PADDING) / Math.max(1, box.w),
        (frame.height - 2 * FIT_PADDING) / Math.max(1, box.h),
      ),
      cy.minZoom(),
      MAX_FIT_ZOOM,
    );

    this.#moveTo({ zoom, x: (box.x1 + box.x2) / 2, y: (box.y1 + box.y2) / 2 }, animate);
  }

  /** Smoothly moves the camera so a map position sits in the middle of the visible area. */
  centerOn(position) {
    this.#moveTo({ zoom: Math.max(this.zoom, MIN_FOCUS_ZOOM), ...position }, true);
  }

  /** Zooms around the middle of the visible area. */
  zoomBy(factor) {
    const cy = this.#cy;
    const frame = this.#frame();
    const { x: panX, y: panY } = cy.pan();
    const zoom = cy.zoom();

    this.#moveTo(
      {
        zoom: clamp(zoom * factor, cy.minZoom(), cy.maxZoom()),
        x: (frame.centerX - panX) / zoom,
        y: (frame.centerY - panY) / zoom,
      },
      true,
    );
  }

  /** Cytoscape paints images asynchronously; this forces a redraw (debounced). */
  repaintSoon(delay = 50) {
    clearTimeout(this.#repaintTimer);
    this.#repaintTimer = setTimeout(() => this.repaint(), delay);
  }

  repaint() {
    this.#cy.style().update();
    this.#cy.forceRender();
  }

  #frame() {
    const { top, right, bottom, left } = { ...NO_INSETS, ...this.#insets() };
    const width = Math.max(1, this.width - left - right);
    const height = Math.max(1, this.height - top - bottom);
    return { width, height, centerX: left + width / 2, centerY: top + height / 2 };
  }

  /** Puts map point (x, y) at the center of the visible area with the given zoom. */
  #moveTo({ zoom, x, y }, animate) {
    const frame = this.#frame();
    const pan = { x: frame.centerX - x * zoom, y: frame.centerY - y * zoom };

    this.#cy.stop(true);

    if (animate) {
      this.#cy.animate({ zoom, pan, duration: ANIMATION_MS, easing: "ease-out-cubic" });
    } else {
      this.#cy.viewport({ zoom, pan });
    }
  }
}
