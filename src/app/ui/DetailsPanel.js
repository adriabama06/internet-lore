import { GLYPHS } from "./glyphs.js";
import { detailsHtml } from "./templates/details.js";

const FEEDBACK_MS = 1600;

/** Side panel (bottom sheet on small screens) with the full information of the selected entry. */
export class DetailsPanel {
  #node = null;

  /**
   * @param {object} options
   * @param {HTMLElement} options.element
   * @param {import("../data/GraphData.js").GraphData} options.data
   * @param {() => void} options.onClose
   * @param {(id: string) => void} options.onNavigate  a connected entry was clicked
   * @param {(tag: string) => void} options.onTag      a tag chip was clicked
   */
  constructor({ element, data, onClose, onNavigate, onTag }) {
    this.element = element;
    this.data = data;

    element.addEventListener("click", (event) => {
      const target = event.target.closest("[data-action], [data-id], [data-tag]");

      if (!target) {
        return;
      }

      if (target.dataset.action === "close") {
        onClose();
      } else if (target.dataset.action === "copy") {
        this.#copyLink(target);
      } else if (target.dataset.id) {
        onNavigate(target.dataset.id);
      } else if (target.dataset.tag) {
        onTag(target.dataset.tag);
      }
    });
  }

  get isOpen() {
    return !this.element.hidden;
  }

  show(node) {
    this.#pausePlayers();
    this.#node = node;
    this.element.innerHTML = detailsHtml(node, {
      references: this.data.referencesOf(node.id),
      referencedBy: this.data.referencedBy(node.id),
    });
    this.element.scrollTop = 0;
    this.element.hidden = false;
  }

  hide() {
    this.#pausePlayers();
    this.#node = null;
    this.element.hidden = true;
  }

  #pausePlayers() {
    this.element.querySelectorAll("video, audio").forEach((player) => player.pause());
  }

  async #copyLink(button) {
    const url = new URL(location.href);
    url.hash = this.#node.id;

    let copied = true;

    try {
      await navigator.clipboard.writeText(url.href);
    } catch {
      copied = false;
    }

    button.innerHTML = copied ? GLYPHS.check : GLYPHS.close;
    button.title = copied ? "Link copied" : "Could not copy the link";
    button.classList.add(copied ? "done" : "failed");

    setTimeout(() => {
      button.innerHTML = GLYPHS.link;
      button.title = "Copy link to this entry";
      button.classList.remove("done", "failed");
    }, FEEDBACK_MS);
  }
}
