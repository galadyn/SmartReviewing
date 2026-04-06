import sanitizeHtml from "sanitize-html";

/** Plain text for listing excerpts (strips tags). */
export function plainTextExcerpt(html: string, maxLen = 160): string {
  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} });
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, maxLen - 1).trimEnd()}…`;
}
