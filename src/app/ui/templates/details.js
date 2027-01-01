import { escapeHtml } from "../../lib/dom.js";
import { isHttpUrl, splitUrl } from "../../lib/url.js";
import { GLYPHS } from "../glyphs.js";
import { dateText, tagChip, thumb } from "./common.js";

function section(title, content, { count, hint } = {}) {
  if (!content) {
    return "";
  }

  return `
    <section class="details-section">
      <h3>${title}${count ? `<span class="count">${count}</span>` : ""}</h3>
      ${hint ? `<p class="section-hint">${hint}</p>` : ""}
      ${content}
    </section>
  `;
}

function sourcesHtml(urls) {
  const links = urls.filter(isHttpUrl);

  if (links.length === 0) {
    return "";
  }

  return `<ul class="source-list">${links
    .map((url) => {
      const { host, rest } = splitUrl(url);
      return `
        <li>
          <a class="source" href="${escapeHtml(url)}" target="_blank" rel="noopener" title="${escapeHtml(url)}">
            <span class="source-host">${escapeHtml(host)}</span>
            <span class="source-rest">${escapeHtml(rest)}</span>
            ${GLYPHS.external}
          </a>
        </li>`;
    })
    .join("")}</ul>`;
}

function connectionsHtml(nodes) {
  if (nodes.length === 0) {
    return "";
  }

  return `<ul class="connection-list">${nodes
    .map(
      (other) => `
        <li>
          <button type="button" class="connection" data-id="${escapeHtml(other.id)}">
            ${thumb(other, "sm")}
            <span class="connection-main">
              <span class="connection-title">${escapeHtml(other.title)}</span>
              ${dateText(other, { short: true })}
            </span>
          </button>
        </li>`,
    )
    .join("")}</ul>`;
}

function mediaItemHtml(item) {
  const url = escapeHtml(item.url);
  const name = escapeHtml(item.name);

  switch (item.kind) {
    case "image":
      return `<figure><a href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${name}" loading="lazy"></a></figure>`;
    case "video":
      return `<figure><video src="${url}" controls preload="metadata"></video><figcaption>${name}</figcaption></figure>`;
    case "audio":
      return `<figure class="audio"><audio src="${url}" controls preload="none"></audio><figcaption>${name}</figcaption></figure>`;
    default:
      return `<figure class="file"><a href="${url}" target="_blank" rel="noopener">${name}</a></figure>`;
  }
}

function mediaHtml(media) {
  return media.length ? `<div class="media">${media.map(mediaItemHtml).join("")}</div>` : "";
}

/** Full information of the selected entry. */
export function detailsHtml(node, { references, referencedBy }) {
  return `
    <header class="details-head">
      ${thumb(node, "lg")}
      <div class="details-heading">
        <h2>${escapeHtml(node.title)}</h2>
        ${dateText(node)}
      </div>
      <div class="details-actions">
        <button type="button" class="icon-btn" data-action="copy" title="Copy link to this entry" aria-label="Copy link">${GLYPHS.link}</button>
        <button type="button" class="icon-btn" data-action="close" title="Close (Esc)" aria-label="Close">${GLYPHS.close}</button>
      </div>
    </header>
    <div class="details-body">
      <div class="details-tags">${node.tags.map((tag) => tagChip(tag, { button: true })).join("")}</div>
      <p class="details-desc">${escapeHtml(node.description)}</p>
      ${section("References", connectionsHtml(references), {
        count: references.length,
        hint: "Earlier entries this one builds on.",
      })}
      ${section("Referenced by", connectionsHtml(referencedBy), {
        count: referencedBy.length,
        hint: "Later entries that build on this one.",
      })}
      ${section("Media", mediaHtml(node.media), { count: node.media.length })}
      ${section("Sources", sourcesHtml(node.urls), { count: node.urls.filter(isHttpUrl).length })}
    </div>
  `;
}
