import { formatDate } from "../../../shared/dates.mjs";
import { hueOf, initialsColors, tagColor } from "../../lib/color.js";
import { escapeHtml } from "../../lib/dom.js";
import { initials, normalize, truncate } from "../../lib/text.js";

/** Entry icon as an `<img>`, or an initials placeholder. `size`: sm | md | lg. */
export function thumb(node, size = "md") {
  const className = `thumb thumb-${size}`;

  if (node.icon) {
    return `<img class="${className}" src="${escapeHtml(node.icon)}" alt="" loading="lazy">`;
  }

  const { background, foreground } = initialsColors(hueOf(node.tags[0] ?? node.id));
  return `<span class="${className} thumb-initials" style="background:${background};color:${foreground}" aria-hidden="true">${escapeHtml(initials(node.title))}</span>`;
}

/** Colored tag pill. With `button`, clicking it filters by that tag (`data-tag`). */
export function tagChip(tag, { button = false } = {}) {
  const style = `style="--tag:${tagColor(tag)}"`;
  const name = escapeHtml(tag);

  return button
    ? `<button type="button" class="chip" data-tag="${name}" ${style} title="Filter by ${name}">${name}</button>`
    : `<span class="chip" ${style}>${name}</span>`;
}

export const dateText = (node, options) =>
  `<time datetime="${escapeHtml(node.creation)}">${formatDate(node.creation, options)}</time>`;

/**
 * Escaped `text` with the first match of the (normalized) `needle` in `<mark>`.
 * With `around`, the text is cropped to that many characters around the match.
 */
export function markMatch(text, needle, { around } = {}) {
  const normalized = normalize(text);
  const index = needle && normalized.length === text.length ? normalized.indexOf(needle) : -1;

  if (index < 0) {
    return escapeHtml(around ? truncate(text, around * 3) : text);
  }

  const end = index + needle.length;
  const from = around ? Math.max(0, index - around) : 0;
  const to = around ? Math.min(text.length, end + around * 2) : text.length;

  return (
    (from > 0 ? "…" : "") +
    escapeHtml(text.slice(from, index)) +
    `<mark>${escapeHtml(text.slice(index, end))}</mark>` +
    escapeHtml(text.slice(end, to)) +
    (to < text.length ? "…" : "")
  );
}
