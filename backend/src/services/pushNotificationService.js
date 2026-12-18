const fs = require("fs");
const path = require("path");
const webpush = require("web-push");
const { prisma, createFallbackGate } = require("./db");

const DATA_DIR = path.join(__dirname, "../../data");
const VAPID_FILE = path.join(DATA_DIR, "vapidKeys.json");
const SUBS_FILE = path.join(DATA_DIR, "pushSubscriptions.json");
const contactEmail = process.env.VAPID_SUBJECT || "mailto:torbitinsights@gmail.com";

const withFallback = createFallbackGate("Push devices");
const settingsGate = createFallbackGate("Push keys");

try {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
} catch (e) {
  // read-only file system (serverless): the database is used instead
}

/* ------------------------------------------------------------------------------------------
 * VAPID keys (identify this server to browsers' push services). All server copies must use
 * the same pair, otherwise devices registered on one copy can't be reached from another.
 * Order: environment variables → database (AppSetting "vapid") → old file → generate once
 * and store in the database.
 * ---------------------------------------------------------------------------------------- */
let vapidKeys = null;
let vapidLoading = null;

const validKeys = (k) => k && typeof k.publicKey === "string" && typeof k.privateKey === "string" && k.publicKey && k.privateKey;

function readKeyFile() {
  try {
    if (fs.existsSync(VAPID_FILE)) {
      const k = JSON.parse(fs.readFileSync(VAPID_FILE, "utf-8"));
      if (validKeys(k)) return k;
    }
  } catch (e) {}
  return null;
}

function writeKeyFile(k) {
  try { fs.writeFileSync(VAPID_FILE, JSON.stringify(k, null, 2), "utf-8"); } catch (e) {}
}

function applyKeys(k) {
  vapidKeys = { publicKey: k.publicKey, privateKey: k.privateKey };
  try {
    webpush.setVapidDetails(contactEmail, vapidKeys.publicKey, vapidKeys.privateKey);
  } catch (err) {
    console.error("❌ [Push] Failed to initialize VAPID details:", err.message);
  }
  return vapidKeys;
}

async function loadKeys() {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return applyKeys({ publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY });
  }
  return settingsGate(async () => {
    const row = await prisma.appSetting.findUnique({ where: { key: "vapid" } });
    if (row && validKeys(row.value)) return applyKeys(row.value);
    const candidate = readKeyFile() || webpush.generateVAPIDKeys();
    try {
      await prisma.appSetting.create({ data: { key: "vapid", value: { publicKey: candidate.publicKey, privateKey: candidate.privateKey } } });
      console.log("🔑 [Push] Stored shared VAPID keys in the database.");
      return applyKeys(candidate);
    } catch (e) {
      // Another server copy stored its keys first: use those.
      const again = await prisma.appSetting.findUnique({ where: { key: "vapid" } });
      if (again && validKeys(again.value)) return applyKeys(again.value);
      throw e;
    }
  }, async () => {
    const k = readKeyFile() || webpush.generateVAPIDKeys();
    writeKeyFile(k);
    return applyKeys(k);
  });
}

async function ensureVapid() {
  if (vapidKeys) return vapidKeys;
  if (!vapidLoading) {
    vapidLoading = loadKeys().catch((err) => {
      console.error("❌ [Push] Could not load VAPID keys:", err.message);
      vapidLoading = null;
      return null;
    });
  }
  return vapidLoading;
}

async function getPublicKey() {
  const k = await ensureVapid();
  return k ? k.publicKey : "";
}

/* ------------------------------------------------------------------------------------------
 * Device subscriptions: database (PushSubscription), falling back to the old file.
 * Entries keep the old shape: { id, role, userId, subscription: { endpoint, keys }, userAgent }.
 * ---------------------------------------------------------------------------------------- */
function fileGetSubscriptions() {
  try {
    if (!fs.existsSync(SUBS_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(SUBS_FILE, "utf-8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("⚠️ [Push] Error reading subscriptions file:", err.message);
    return [];
  }
}

function fileSaveSubscriptions(list) {
  try {
    fs.writeFileSync(SUBS_FILE, JSON.stringify(list, null, 2), "utf-8");
  } catch (err) {
    console.error("⚠️ [Push] Error writing subscriptions file:", err.message);
  }
}

const fromRow = (r) => ({
  id: r.endpoint,
  role: r.role,
  userId: r.userId,
  userAgent: r.userAgent,
  subscription: { endpoint: r.endpoint, keys: r.keys },
  updatedAt: r.updatedAt
});

async function getSubscriptions() {
  return withFallback(
    async () => (await prisma.pushSubscription.findMany()).map(fromRow),
    async () => fileGetSubscriptions()
  );
}

/** Register or update a device push subscription. */
async function subscribe(subscriptionData) {
  const { subscription, role = "ADMIN", userId = null, userAgent = "" } = subscriptionData;
  if (!subscription || !subscription.endpoint || !subscription.keys) {
    return { success: false, error: "Invalid subscription payload." };
  }
  return withFallback(async () => {
    await prisma.pushSubscription.upsert({
      where: { endpoint: subscription.endpoint },
      update: { keys: subscription.keys, role, userId, userAgent },
      create: { endpoint: subscription.endpoint, keys: subscription.keys, role, userId, userAgent }
    });
    const count = await prisma.pushSubscription.count();
    console.log(`📱 [Push] Device registered for push notifications (Role: ${role}, Total: ${count})`);
    return { success: true, count };
  }, async () => {
    const subs = fileGetSubscriptions();
    const entry = { id: `sub_${Date.now()}`, role, userId, subscription, userAgent, updatedAt: new Date().toISOString() };
    const i = subs.findIndex((s) => s.subscription?.endpoint === subscription.endpoint);
    if (i >= 0) subs[i] = { ...subs[i], ...entry }; else subs.push(entry);
    fileSaveSubscriptions(subs);
    return { success: true, count: subs.length };
  });
}

/** Remove a device subscription by endpoint. */
async function unsubscribe(endpoint) {
  if (!endpoint) return { success: false };
  return withFallback(async () => {
    await prisma.pushSubscription.deleteMany({ where: { endpoint } });
    return { success: true, remaining: await prisma.pushSubscription.count() };
  }, async () => {
    const filtered = fileGetSubscriptions().filter((s) => s.subscription?.endpoint !== endpoint);
    fileSaveSubscriptions(filtered);
    return { success: true, remaining: filtered.length };
  });
}

async function removeEndpoints(endpoints) {
  if (!endpoints.length) return;
  await withFallback(
    () => prisma.pushSubscription.deleteMany({ where: { endpoint: { in: endpoints } } }),
    async () => fileSaveSubscriptions(fileGetSubscriptions().filter((s) => !endpoints.includes(s.subscription?.endpoint)))
  );
}

async function deliver(entries, payload, defaults) {
  if (!(await ensureVapid())) return { sent: 0, total: entries.length };
  const body = JSON.stringify({
    title: payload.title || defaults.title,
    body: payload.body || defaults.body,
    icon: payload.icon || "/logo.png",
    badge: payload.badge || "/logo.png",
    url: payload.url || defaults.url,
    data: { url: payload.url || defaults.url, timestamp: Date.now(), ...payload.data }
  });
  const dead = [];
  let sent = 0;
  await Promise.allSettled(entries.map(async (entry) => {
    try {
      await webpush.sendNotification(entry.subscription, body);
      sent++;
    } catch (err) {
      // 404/410: the browser revoked or expired this subscription. 401/403: it was made with other keys.
      if ([401, 403, 404, 410].includes(err.statusCode)) dead.push(entry.subscription.endpoint);
      else console.warn(`⚠️ [Push] Failed to push to device:`, err.statusCode || err.message);
    }
  }));
  if (dead.length) {
    await removeEndpoints(dead).catch(() => {});
    console.log(`🧹 [Push] Removed ${dead.length} expired device subscription(s).`);
  }
  return { sent, total: entries.length };
}

/** Send a push notification to all admin devices. */
async function sendToAdmins(payload) {
  const subs = await getSubscriptions();
  // Only devices registered by a logged-in admin (they carry the admin's userId).
  const adminSubs = subs.filter((s) => s.role === "ADMIN" && s.userId);
  if (adminSubs.length === 0) {
    console.log("ℹ️ [Push] No active admin devices registered for push notifications.");
    return { sent: 0, total: 0 };
  }
  const result = await deliver(adminSubs, payload, { title: "Torbit Realty Notification", body: "New update received on Torbit Realty.", url: "/admin/dashboard" });
  console.log(`✅ [Push] Notification delivered to ${result.sent}/${result.total} admin device(s).`);
  return result;
}

/** Send a notification to all registered devices. */
async function sendToAll(payload) {
  const subs = await getSubscriptions();
  if (subs.length === 0) return { sent: 0, total: 0 };
  return deliver(subs, payload, { title: "Torbit Realty", body: "", url: "/" });
}

module.exports = {
  getPublicKey,
  ensureVapid,
  subscribe,
  unsubscribe,
  sendToAdmins,
  sendToAll,
  getSubscriptions
};
