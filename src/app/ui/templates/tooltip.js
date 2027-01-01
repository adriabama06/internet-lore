import { escapeHtml } from "../../lib/dom.js";
import { plural, truncate } from "../../lib/text.js";
import { isHttpUrl } from "../../lib/url.js";
import { dateText, tagChip } from "./common.js";

const DESCRIPTION_CHARS = 240;
const MAX_IMAGES = 3;

/** Quick preview shown next to a hovered card. */
export function tooltipHtml(node, connectionCount) {
  const images = node.media.filter((item) => item.kind === "image").slice(0, MAX_IMAGES);
  const sources = node.urls.filter(isHttpUrl).length;

  const stats = [
    sources && plural(sources, "source"),
    node.media.length && `${node.media.length} media`,
    connectionCount && plural(connectionCount, "connection"),
  ].filter(Boolean);

  return `
    <div class="tooltip-head">
      ${dateText(node)}
      <span class="tooltip-tags">${node.tags.map((tag) => tagChip(tag)).join("")}</span>
    </div>
    <p>${escapeHtml(truncate(node.description, DESCRIPTION_CHARS))}</p>
    ${
      images.length
        ? `<div class="tooltip-thumbs">${images
            .map((item) => `<img src="${escapeHtml(item.url)}" alt="" loading="lazy">`)
            .join("")}</div>`
        : ""
    }
    <div class="tooltip-foot">
      <span>${stats.join(" · ")}</span>
      <span class="tooltip-hint">Click for details</span>
    </div>
  `;
}
