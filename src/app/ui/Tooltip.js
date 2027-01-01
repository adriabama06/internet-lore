import { AXIS_WIDTH } from "../config.js";
import { tooltipHtml } from "./templates/tooltip.js";

const GAP = 12;
const MARGIN = 8;

/** Small preview shown next to a hovered card. */
export class Tooltip {
  /**
   * @param {object} options
   * @param {HTMLElement} options.element  the tooltip element, positioned inside `stage`
   * @param {HTMLElement} options.stage    container used to keep the tooltip on screen
   * @param {import("../graph/Viewport.js").Viewport} options.viewport
   * @param {import("../data/GraphData.js").GraphData} options.data
   */
  constructor({ element, stage, viewport, data }) {
    this.element = element;
    this.stage = stage;
    this.viewport = viewport;
    this.data = data;
  }

  show(node) {
    const box = this.viewport.screenBox(node.id);

    if (!box) {
      return;
    }

    const { element } = this;
    element.innerHTML = tooltipHtml(node, this.data.adjacency.get(node.id).size);
    element.hidden = false;

    const stage = this.stage.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = element;
    const fitsRight = box.x2 + GAP + width <= stage.width - MARGIN;
    const left = fitsRight ? box.x2 + GAP : Math.max(AXIS_WIDTH, box.x1 - width - GAP);
    const top = Math.min(Math.max(MARGIN, box.y1), Math.max(MARGIN, stage.height - height - MARGIN));

    element.style.left = `${left}px`;
    element.style.top = `${top}px`;
  }

  hide() {
    this.element.hidden = true;
  }
}
