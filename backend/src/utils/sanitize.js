// Small helpers for cleaning user-supplied values before they are stored or sent.

// Keeps http(s) links, the site's own paths ("/uploads/...") and bare domains
// ("linkedin.com/in/x"). Anything with another scheme (javascript:, data:, ...)
// becomes null so it can never be rendered as a clickable script link.
function cleanUrl(value) {
  if (value === undefined || value === null) return value;
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v) return v;
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  if (/^https?:\/\//i.test(v)) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return null;
  return v;
}

// Escapes text for safe use inside HTML (email templates).
function escapeHtml(value) {
  if (value === undefined || value === null) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

module.exports = { cleanUrl, escapeHtml };
