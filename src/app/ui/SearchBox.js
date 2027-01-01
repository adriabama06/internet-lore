import { searchResultHtml } from "./templates/search.js";

/** Text input that filters the map and suggests entries to jump to. */
export class SearchBox {
  #results = [];
  #active = -1;

  /**
   * @param {object} options
   * @param {HTMLInputElement} options.input
   * @param {HTMLElement} options.list  list element for the suggestions
   * @param {import("../data/GraphData.js").GraphData} options.data
   * @param {(text: string) => void} options.onQuery  the text changed (filters the map)
   * @param {(id: string) => void} options.onPick     a suggestion was chosen
   */
  constructor({ input, list, data, onQuery, onPick }) {
    this.input = input;
    this.list = list;
    this.data = data;
    this.onQuery = onQuery;
    this.onPick = onPick;

    input.addEventListener("input", () => {
      onQuery(input.value);
      this.#renderResults();
    });
    input.addEventListener("focus", () => this.#renderResults());
    input.addEventListener("blur", () => this.#close());
    input.addEventListener("keydown", (event) => this.#onKey(event));
  }

  get isFocused() {
    return document.activeElement === this.input;
  }

  focus() {
    this.input.focus();
    this.input.select();
  }

  clear() {
    this.input.value = "";
    this.#close();
  }

  #renderResults() {
    this.#results = this.data.search(this.input.value);
    this.#active = this.#results.length > 0 ? 0 : -1;
    this.list.hidden = this.#results.length === 0;
    this.input.setAttribute("aria-expanded", String(!this.list.hidden));

    this.list.replaceChildren(
      ...this.#results.map((result, index) => {
        const item = document.createElement("li");
        item.className = "result";
        item.role = "option";
        item.id = `result-${index}`;
        item.innerHTML = searchResultHtml(result, this.input.value);
        item.addEventListener("mousedown", (event) => {
          event.preventDefault();
          this.#pick(result.node.id);
        });
        item.addEventListener("mousemove", () => this.#markActive(index));
        return item;
      }),
    );

    this.#markActive(this.#active);
  }

  #markActive(index) {
    this.#active = index;

    [...this.list.children].forEach((item, i) => {
      item.classList.toggle("active", i === index);
      item.setAttribute("aria-selected", String(i === index));
    });

    this.list.children[index]?.scrollIntoView({ block: "nearest" });
    this.input.setAttribute("aria-activedescendant", index >= 0 ? `result-${index}` : "");
  }

  #close() {
    this.list.hidden = true;
    this.input.setAttribute("aria-expanded", "false");
  }

  #pick(id) {
    this.#close();
    this.input.blur();
    this.onPick(id);
  }

  #onKey(event) {
    const count = this.#results.length;

    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && count > 0) {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      this.#markActive((this.#active + step + count) % count);
    } else if (event.key === "Enter" && this.#results[this.#active]) {
      event.preventDefault();
      this.#pick(this.#results[this.#active].node.id);
    } else if (event.key === "Escape") {
      event.preventDefault();

      if (!this.list.hidden) {
        this.#close();
      } else if (this.input.value !== "") {
        this.clear();
        this.onQuery("");
      } else {
        this.input.blur();
      }
    }
  }
}
