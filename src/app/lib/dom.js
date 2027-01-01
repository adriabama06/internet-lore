export const $ = (selector, root = document) => root.querySelector(selector);

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

/** Whether a keyboard event comes from a text field (shortcuts must ignore it). */
export function isTyping(event) {
  return event.target instanceof Element && Boolean(event.target.closest("input, textarea, [contenteditable]"));
}
