const fs = require('fs');
const path = require('path');
const { cleanUrl } = require('../utils/sanitize');
const { prisma, createFallbackGate } = require('./db');
const withFallback = createFallbackGate('Settings');

const dataDir = path.join(__dirname, '../../data');
const settingsFilePath = path.join(dataDir, 'platformSettings.json');

const defaultSpecialJobCompanies = [
  { 
    name: "DLF Limited", 
    logo: "DLF", 
    logoUrl: "https://res.cloudinary.com/dcpqrvjh0/image/upload/e_trim/v1783861188/DLF_LOGO_uvd2ry.jpg",
    websiteUrl: "https://www.dlf.in/career-page"
  },
  { 
    name: "Godrej Properties", 
    logo: "GODREJ", 
    logoUrl: "https://res.cloudinary.com/dcpqrvjh0/image/upload/e_trim/v1783863242/godrej_propertiess_pbywng.jpg",
    websiteUrl: "https://careers.godrejindustries.com/in/en/godrejproperties"
  },
  { 
    name: "SOBHA Realty", 
    logo: "SOBHA", 
    logoUrl: "https://varanyam.vercel.app/sobha_logo.png",
    websiteUrl: "https://www.sobha.com/careers/"
  },
  { 
    name: "EMAAR India", 
    logo: "EMAAR", 
    logoUrl: "https://res.cloudinary.com/dcpqrvjh0/image/upload/e_trim/v1783865314/emaar_ak4iw2.jpg",
    websiteUrl: "https://www.emaar.com/en/careers"
  },
  { 
    name: "Prestige Group", 
    logo: "PRESTIGE", 
    logoUrl: "",
    websiteUrl: "https://jobs.prestigeconstructions.com/"
  },
  { 
    name: "Puravankara", 
    logo: "PURVA", 
    logoUrl: "",
    websiteUrl: "https://www.puravankara.com/careers"
  }
];

function normalizeCompanies(list) {
  if (!Array.isArray(list) || list.length === 0) return defaultSpecialJobCompanies;
  return list.map(item => {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      return {
        name: trimmed,
        logo: trimmed.slice(0, 8).toUpperCase(),
        logoUrl: '',
        websiteUrl: ''
      };
    }
    if (item && typeof item === 'object') {
      const name = (item.name || '').trim();
      return {
        name,
        logo: item.logo || (name ? name.slice(0, 8).toUpperCase() : ''),
        logoUrl: cleanUrl(item.logoUrl) || '',
        websiteUrl: cleanUrl(item.websiteUrl) || ''
      };
    }
    return null;
  }).filter(Boolean);
}

// Default initial settings
const defaultSettings = {
  brandingLogo: "",
  featuredContent: "",
  legalContent: "",
  showClosedJobsOnPortal: false,
  notifications: {
    companyApprovalEmail: true,
    companyRejectionEmail: true,
    statusChangeSms: true,
    newJobAlertDigest: false
  },
  // Administrators are real accounts now (Settings → Admin Roles, /api/admin/sub-admins).
  subAdmins: [],
  specialJobCompanies: defaultSpecialJobCompanies,
  specialJobIds: []
};

let inMemorySettings = { ...defaultSettings };

// Merges stored settings over the defaults (same rules as before).
function normalizeSettings(parsed) {
  const base = parsed && typeof parsed === 'object' ? parsed : {};
  return {
    ...defaultSettings,
    ...base,
    showClosedJobsOnPortal: Boolean(base.showClosedJobsOnPortal),
    specialJobIds: Array.isArray(base.specialJobIds) ? base.specialJobIds : [],
    specialJobCompanies: Array.isArray(base.specialJobCompanies) && base.specialJobCompanies.length > 0
      ? normalizeCompanies(base.specialJobCompanies)
      : defaultSettings.specialJobCompanies,
    notifications: { ...defaultSettings.notifications, ...(base.notifications || {}) }
  };
}

/* ---------- file storage (fallback until the database update is run) ---------- */

function loadSettingsFromDisk() {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    if (fs.existsSync(settingsFilePath)) {
      inMemorySettings = normalizeSettings(JSON.parse(fs.readFileSync(settingsFilePath, 'utf8')));
      return true;
    }
  } catch (err) {
    console.error('Error loading settings from disk:', err);
  }
  return false;
}

function saveSettingsToDisk() {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(settingsFilePath, JSON.stringify(inMemorySettings, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving settings to disk:', err);
  }
}

const hadFile = loadSettingsFromDisk();

/* ---------- database storage (AppSetting "platform") ---------- */

const KEY = 'platform';
const REFRESH_MS = 30 * 1000;
let lastRefresh = 0;
let refreshing = null;
let usingDatabase = false;

/**
 * Loads settings from the database (at most every 30 seconds, so all server copies agree).
 * The first time, settings from the old file are copied into the database.
 * If the table doesn't exist yet, the file keeps being used.
 */
function refresh(force = false) {
  if (!force && Date.now() - lastRefresh < REFRESH_MS) return Promise.resolve();
  if (refreshing) return refreshing;
  refreshing = withFallback(async () => {
    const row = await prisma.appSetting.findUnique({ where: { key: KEY } });
    if (row) {
      inMemorySettings = normalizeSettings(row.value);
    } else {
      // First run with the new table: keep what the file had (or the defaults).
      await prisma.appSetting.create({ data: { key: KEY, value: inMemorySettings } }).catch(() => {});
      if (hadFile) console.log('✅ [Settings] Copied settings from the old file into the database.');
    }
    usingDatabase = true;
  }, async () => {
    usingDatabase = false;
    loadSettingsFromDisk();
  })
    .catch((err) => console.error('⚠️ [Settings] Could not load settings from the database:', err.message))
    .finally(() => { lastRefresh = Date.now(); refreshing = null; });
  return refreshing;
}

/** Current settings (instant; kept fresh by refresh()). */
function getSettings() {
  return inMemorySettings;
}

/** Applies changes and saves them (database, plus the file as a backup). */
async function updateSettings(updates) {
  if (!updates || typeof updates !== 'object') return inMemorySettings;
  await refresh(true); // start from the latest saved version

  const next = { ...inMemorySettings };
  if (updates.notifications) next.notifications = { ...next.notifications, ...updates.notifications };
  if (updates.subAdmins) next.subAdmins = updates.subAdmins;
  if (updates.brandingLogo !== undefined) next.brandingLogo = updates.brandingLogo;
  if (updates.featuredContent !== undefined) next.featuredContent = updates.featuredContent;
  if (updates.legalContent !== undefined) next.legalContent = updates.legalContent;
  if (updates.showClosedJobsOnPortal !== undefined) next.showClosedJobsOnPortal = Boolean(updates.showClosedJobsOnPortal);
  if (Array.isArray(updates.specialJobCompanies)) next.specialJobCompanies = normalizeCompanies(updates.specialJobCompanies);
  if (Array.isArray(updates.specialJobIds)) next.specialJobIds = updates.specialJobIds;
  inMemorySettings = next;

  await withFallback(
    () => prisma.appSetting.upsert({ where: { key: KEY }, update: { value: next }, create: { key: KEY, value: next } }),
    async () => {}
  );
  saveSettingsToDisk();
  return inMemorySettings;
}

module.exports = {
  getSettings,
  updateSettings,
  refresh,
  isUsingDatabase: () => usingDatabase
};
