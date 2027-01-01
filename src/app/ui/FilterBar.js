import { tagColor } from "../lib/color.js";
import { escapeHtml } from "../lib/dom.js";
import { isFiltering } from "../state/AppStore.js";
import { GLYPHS } from "./glyphs.js";

/** Floating summary of the active filters: result count, removable chips and actions. */
export class FilterBar {
  /**
   * @param {object} options
   * @param {HTMLElement} options.element
   * @param {number} options.total  number of entries in the map
   * @param {(tag: string) => void} options.onRemoveTag
   * @param {() => void} options.onClearQuery
   * @param {() => void} options.onClearAll
   * @param {() => void} options.onZoom  zoom to the matching entries
   */
  constructor({ element, total, onRemoveTag, onClearQuery, onClearAll, onZoom }) {
    this.element = element;
    this.total = total;

    element.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");

      switch (button?.dataset.action) {
        case "remove-tag":
          return onRemoveTag(button.dataset.tag);
        case "clear-query":
          return onClearQuery();
        case "clear":
          return onClearAll();
        case "zoom":
          return onZoom();
      }
    });
  }

  render(state, matchCount) {
    this.element.hidden = !isFiltering(state);

    if (this.element.hidden) {
      return;
    }

    const query = state.query
      ? `<button type="button" class="chip chip-removable" data-action="clear-query" title="Clear search">
           “${escapeHtml(state.query)}” ${GLYPHS.closeSmall}
         </button>`
      : "";

    const tags = [...state.activeTags]
      .map(
        (tag) => `
          <button type="button" class="chip chip-removable" data-action="remove-tag" data-tag="${escapeHtml(tag)}"
            style="--tag:${tagColor(tag)}" title="Remove tag filter">
            ${escapeHtml(tag)} ${GLYPHS.closeSmall}
          </button>`,
      )
      .join("");

    this.element.innerHTML = `
      <span class="filter-count"><strong>${matchCount}</strong> of ${this.total} entries</span>
      <span class="filter-chips">${query}${tags}</span>
      <span class="filter-actions">
        <button type="button" class="link-btn" data-action="zoom" ${matchCount ? "" : "disabled"}>
          ${GLYPHS.zoomResults} Zoom to results
        </button>
        <button type="button" class="link-btn" data-action="clear">Clear all</button>
      </span>
    `;
  }
}
