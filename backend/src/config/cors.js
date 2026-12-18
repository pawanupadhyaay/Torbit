// Which websites may call this API from a browser (P1-11).
// Requests without an Origin header (servers, apps, curl, Next.js server-side) are not affected.
// Extra sites: ALLOWED_ORIGINS="https://a.example,https://b.example".
// Emergency switch: CORS_ALLOW_ALL=true allows every site again (the old behaviour).

const ALLOWED_PATTERNS = [
  /^https:\/\/([a-z0-9-]+\.)*torbbitrealty\.com$/,            // main domain and its subdomains
  /^https:\/\/([a-z0-9-]+\.)*torbitrealty\.com$/,             // old spelling (redirects to the main domain)
  /^https:\/\/torbit-(frontend|admin|backend)[a-z0-9-]*\.vercel\.app$/, // Vercel projects, previews included
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/                 // local development
];

const extra = () => String(process.env.ALLOWED_ORIGINS || "")
  .split(",").map((s) => s.trim().replace(/\/$/, "").toLowerCase()).filter(Boolean);

const reported = new Set();

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (String(process.env.CORS_ALLOW_ALL || "").toLowerCase() === "true") return true;
  const o = String(origin).trim().replace(/\/$/, "").toLowerCase();
  if (extra().includes(o)) return true;
  return ALLOWED_PATTERNS.some((re) => re.test(o));
}

const corsOptions = {
  origin(origin, callback) {
    const ok = isAllowedOrigin(origin);
    if (!ok && !reported.has(origin) && reported.size < 200) {
      reported.add(origin);
      console.warn(`⚠️ [CORS] Refused browser requests from ${origin}. Add it to ALLOWED_ORIGINS if it is one of ours.`);
    }
    callback(null, ok);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"]
};

module.exports = { corsOptions, isAllowedOrigin };
