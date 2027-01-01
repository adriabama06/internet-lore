import { escapeHtml } from "../../lib/dom.js";
import { normalize, truncate } from "../../lib/text.js";
import { markMatch, tagChip, thumb } from "./common.js";

/** One row of the search suggestions. */
export function searchResultHtml({ node, field, tag }, query) {
  const needle = normalize(query.trim());

  const meta =
    field === "description"
      ? markMatch(node.description, needle, { around: 36 })
      : field === "tag"
        ? tagChip(tag)
        : escapeHtml(truncate(node.description, 90));

  return `
    ${thumb(node, "sm")}
    <span class="result-main">
      <span class="result-title">${markMatch(node.title, field === "title" ? needle : "")}</span>
      <span class="result-meta">${meta}</span>
    </span>
    <span class="result-year">${node.year}</span>
  `;
}
