const { createHash } = require("node:crypto");

function webUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url;
  } catch {
    // Ignore missing or malformed request headers.
  }
  return null;
}

async function trackRegistration(user, req) {
  const pixelId = process.env.META_CAPI_PIXEL_ID?.trim();
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  if (!pixelId || !/^\d+$/.test(pixelId) || !accessToken) return;

  try {
    const allowedOrigins = [process.env.FRONTEND_URL, process.env.RECRUITER_URL]
      .map(webUrl)
      .filter(Boolean)
      .map(url => url.origin);
    const sourceUrl = [req.get("referer"), req.get("origin")]
      .map(webUrl)
      .find(url => url && allowedOrigins.includes(url.origin));
    const userAgent = req.get("user-agent");
    const email = user.email.trim().toLowerCase();
    if (!sourceUrl || !userAgent || !email) return;

    const payload = {
      data: [{
        event_name: "CompleteRegistration",
        event_time: Math.floor(user.createdAt.getTime() / 1000),
        event_id: `registration-${user.id}`,
        action_source: "website",
        event_source_url: sourceUrl.origin + sourceUrl.pathname,
        user_data: {
          em: [createHash("sha256").update(email).digest("hex")],
          client_user_agent: userAgent
        }
      }]
    };
    const testEventCode = process.env.META_CAPI_TEST_EVENT_CODE?.trim();
    if (testEventCode) payload.test_event_code = testEventCode;

    const endpoint = new URL(`https://graph.facebook.com/v25.0/${pixelId}/events`);
    endpoint.searchParams.set("access_token", accessToken);
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "error",
      signal: AbortSignal.timeout(3000)
    });

    if (!response.ok) {
      // Meta error details can contain request data. Log only the status.
      console.warn(`[Meta CAPI] Registration event rejected (HTTP ${response.status}).`);
      return;
    }

    const result = await response.json();
    if (result.events_received !== 1) {
      console.warn("[Meta CAPI] Registration event was not acknowledged.");
    }
  } catch {
    console.warn("[Meta CAPI] Registration event could not be delivered.");
  }
}

module.exports = { trackRegistration };
