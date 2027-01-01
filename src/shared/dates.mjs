/** Partial ISO dates: `YYYY`, `YYYY-MM` or `YYYY-MM-DD`. */

export const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** `[year, month, day]` as numbers; missing parts are `undefined`. */
export function dateParts(creation) {
  const [year, month, day] = creation.split("-").map(Number);
  return [year, month, day];
}

/** Full `YYYY-MM-DD` string that sorts lexicographically. */
export function sortKey(creation) {
  const [year, month = "01", day = "01"] = creation.split("-");
  return `${year}-${month}-${day}`;
}

export function yearOf(creation) {
  return Number(creation.slice(0, 4));
}

/**
 * Human-readable date that keeps the entry's precision:
 * `1995`, `August 1995`, `15 August 1995` (or `15 Aug 1995` with `short`).
 */
export function formatDate(creation, { short = false } = {}) {
  const [year, month, day] = dateParts(creation);
  const months = short ? MONTHS_SHORT : MONTHS_LONG;
  return [day, month && months[month - 1], year].filter(Boolean).join(" ");
}
