import { tagColor } from "../lib/color.js";
import { escapeHtml } from "../lib/dom.js";
import { normalize, plural } from "../lib/text.js";
import { GLYPHS } from "./glyphs.js";

/**
 * "Tags" button with a searchable popover, so the filter stays usable with
 * hundreds of tags. Tags are sorted by how many entries use them.
 */
export class TagPicker {
  #options = [];

  /**
   * @param {object} options
   * @param {HTMLElement} options.container
   * @param {{ name: string, count: number }[]} options.tags
   * @param {(tag: string) => void} options.onToggle
   * @param {() => void} options.onClear
   */
  constructor({ container, tags, onToggle, onClear }) {
    container.innerHTML = `
      <button type="button" class="btn tag-button" aria-haspopup="listbox" aria-expanded="false">
        ${GLYPHS.tag}<span>Tags</span><span class="badge" hidden></span>
      </button>
      <div class="popover tag-popover" hidden>
        <label class="popover-search">
          ${GLYPHS.search}
          <input type="search" placeholder="Find a tag…" autocomplete="off" aria-label="Find a tag">
        </label>
        <div class="tag-list" role="listbox" aria-multiselectable="true"></div>
        <p class="tag-empty" hidden>No tags match.</p>
        <footer class="popover-foot">
          <span>${plural(tags.length, "tag")}</span>
          <button type="button" class="link-btn" data-clear>Clear selection</button>
        </footer>
      </div>
    `;

    this.container = container;
    this.button = container.querySelector(".tag-button");
    this.badge = container.querySelector(".badge");
    this.popover = container.querySelector(".popover");
    this.input = container.querySelector("input");
    this.list = container.querySelector(".tag-list");
    this.empty = container.querySelector(".tag-empty");

    const sorted = [...tags].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    this.#options = sorted.map(({ name, count }) => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "tag-option";
      option.role = "option";
      option.dataset.tag = name;
      option.style.setProperty("--tag", tagColor(name));
      option.innerHTML = `
        <span class="tag-check">${GLYPHS.check}</span>
        <span class="tag-name">${escapeHtml(name)}</span>
        <span class="tag-count">${count}</span>
      `;
      this.list.append(option);
      return { name, key: normalize(name), element: option };
    });

    this.button.addEventListener("click", () => (this.isOpen ? this.close() : this.open()));
    this.list.addEventListener("click", (event) => {
      const option = event.target.closest(".tag-option");

      if (option) {
        onToggle(option.dataset.tag);
      }
    });
    container.querySelector("[data-clear]").addEventListener("click", onClear);
    this.input.addEventListener("input", () => this.#applySearch());
    container.addEventListener("keydown", (event) => this.#onKey(event, onToggle));
    document.addEventListener("pointerdown", (event) => {
      if (this.isOpen && !container.contains(event.target)) {
        this.close();
      }
    });
  }

  get isOpen() {
    return !this.popover.hidden;
  }

  open() {
    this.popover.hidden = false;
    this.button.setAttribute("aria-expanded", "true");
    this.input.focus();
  }

  close() {
    this.popover.hidden = true;
    this.button.setAttribute("aria-expanded", "false");
    this.input.value = "";
    this.#applySearch();
  }

  /** @param {Set<string>} activeTags */
  render(activeTags) {
    for (const { name, element } of this.#options) {
      element.setAttribute("aria-selected", String(activeTags.has(name)));
    }

    this.badge.hidden = activeTags.size === 0;
    this.badge.textContent = activeTags.size;
    this.button.classList.toggle("active", activeTags.size > 0);
  }

  #visibleOptions() {
    return this.#options.filter(({ element }) => !element.hidden).map(({ element }) => element);
  }

  #applySearch() {
    const needle = normalize(this.input.value.trim());

    for (const { key, element } of this.#options) {
      element.hidden = needle !== "" && !key.includes(needle);
    }

    this.empty.hidden = this.#visibleOptions().length > 0;
  }

  #onKey(event, onToggle) {
    if (event.key === "Escape" && this.isOpen) {
      event.preventDefault();
      event.stopPropagation();
      this.close();
      this.button.focus();
      return;
    }

    const visible = this.#visibleOptions();
    const index = visible.indexOf(document.activeElement);

    if (event.key === "Enter" && event.target === this.input && visible[0]) {
      event.preventDefault();
      onToggle(visible[0].dataset.tag);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (event.key === "ArrowUp" && index <= 0) {
        this.input.focus();
      } else {
        visible[Math.min(visible.length - 1, index + (event.key === "ArrowDown" ? 1 : -1))]?.focus();
      }
    }
  }
}
