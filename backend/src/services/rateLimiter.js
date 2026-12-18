// Simple in-memory attempt limits (per server copy).
// Used to slow down password guessing and one-time-code abuse. Each server copy keeps its own
// counts, so on a platform that runs several copies the real limit is a small multiple of these.

const buckets = new Map(); // key -> array of timestamps (ms)
let lastSweep = Date.now();

function sweep(now) {
  if (now - lastSweep < 60 * 1000) return;
  lastSweep = now;
  for (const [key, list] of buckets) {
    if (!list.length || now - list[list.length - 1] > 24 * 60 * 60 * 1000) buckets.delete(key);
  }
}

function recent(key, windowMs, now) {
  const list = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length) buckets.set(key, list); else buckets.delete(key);
  return list;
}

/** Whether `key` already has `limit` hits within `windowMs`. Returns seconds to wait, or 0. */
function retryAfter(key, limit, windowMs) {
  const now = Date.now();
  sweep(now);
  const list = recent(key, windowMs, now);
  if (list.length < limit) return 0;
  return Math.max(1, Math.ceil((list[0] + windowMs - now) / 1000));
}

/** Records one hit for `key`. */
function hit(key) {
  const list = buckets.get(key) || [];
  list.push(Date.now());
  buckets.set(key, list);
}

function clear(key) {
  buckets.delete(key);
}

/** The caller's IP address, as reported by the hosting platform's proxy. */
function clientIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return req.headers["do-connecting-ip"] || req.headers["x-real-ip"] || forwarded || req.socket?.remoteAddress || "unknown";
}

function minutesText(seconds) {
  const m = Math.ceil(seconds / 60);
  return m <= 1 ? "a minute" : `${m} minutes`;
}

module.exports = { retryAfter, hit, clear, clientIp, minutesText, _reset: () => buckets.clear() };
