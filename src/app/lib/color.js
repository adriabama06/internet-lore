import { hash } from "./text.js";

export const hueOf = (text) => hash(text) % 360;

/** Comma syntax on purpose: Cytoscape does not parse the space-separated form. */
export const tagColor = (tag) => `hsl(${hueOf(tag)}, 62%, 42%)`;

/** Background/foreground pair used for initials placeholders (canvas and CSS). */
export const initialsColors = (hue) => ({
  background: `hsl(${hue}, 48%, 91%)`,
  foreground: `hsl(${hue}, 52%, 30%)`,
});
