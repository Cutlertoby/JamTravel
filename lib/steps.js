// Plain JS so the article generator, which runs directly in Node, can share it
// with the app.

const HEADING_KEYS = ["heading", "title", "h3", "h2", "name"];
const BODY_KEYS = ["body", "detail", "details", "description", "text", "content", "paragraphs"];

/** @param {unknown} v @returns {string} */
function toText(v) {
  if (typeof v === "string") return v.trim();
  if (Array.isArray(v)) return v.map(toText).filter(Boolean).join(" ");
  return "";
}

/**
 * Reads steps in any shape the generator has produced ({title, detail},
 * {h3, paragraphs}, plain strings...) as {heading, body}. Reading only
 * heading/body rendered those steps blank, and saving them in admin would have
 * erased the text.
 *
 * @param {unknown} raw
 * @returns {{ heading: string, body: string }[]}
 */
export function normalizeSteps(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((step) => {
      if (!step || typeof step !== "object") {
        return { heading: "", body: toText(step) };
      }
      /** @param {string[]} keys */
      const first = (keys) => keys.map((k) => toText(step[k])).find(Boolean) || "";
      // The list numbers itself, so drop a leading "Step 1 —".
      const heading = first(HEADING_KEYS).replace(/^step\s+\d+\s*[—–:.-]\s*/i, "");
      const body = first(BODY_KEYS);
      // Unknown shape: show whatever text it has rather than a blank step.
      return heading || body
        ? { heading, body }
        : { heading: "", body: toText(Object.values(step)) };
    })
    .filter((s) => s.heading || s.body);
}
