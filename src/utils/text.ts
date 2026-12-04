/**
 * Keeps product card descriptions short: cuts at the first sentence/clause
 * and caps the length at a word boundary.
 */
export function shortDescription(text: string | undefined, maxChars = 48): string {
  if (!text) return "";
  let s = text.trim().split(/(?<=[.!?])\s|\s[—–-]\s|,\s| with | for /i)[0].trim();
  s = s.replace(/[.,;:]+$/, "");
  if (s.length > maxChars) {
    const cut = s.slice(0, maxChars);
    s = cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : maxChars).replace(/[\s,;:&-]+$/, "") + "…";
  }
  return s;
}
