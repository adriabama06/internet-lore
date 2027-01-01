/** Entry URLs come from contributions: only allow http(s) links. */
export function isHttpUrl(url) {
  return /^https?:\/\//i.test(url);
}

/**
 * Splits a URL for display:
 * `https://www.youtube.com/watch?v=x` -> `{ host: "youtube.com", rest: "/watch?v=x" }`.
 */
export function splitUrl(url) {
  try {
    const parsed = new URL(url);
    const rest = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    return { host: parsed.hostname.replace(/^www\./, ""), rest: rest === "/" ? "" : safeDecode(rest) };
  } catch {
    return { host: url, rest: "" };
  }
}

function safeDecode(text) {
  try {
    return decodeURI(text);
  } catch {
    return text;
  }
}
