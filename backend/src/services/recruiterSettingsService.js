const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../../data');
const settingsFilePath = path.join(dataDir, 'recruiterSettings.json');

const defaultRecruiterPreferences = {
  instantAlerts: true,
  dailyDigest: true,
  jobStatusAlerts: true,
  autoAcknowledge: true,
  updatedAt: new Date().toISOString()
};

let inMemorySettings = {};

function loadSettingsFromDisk() {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (fs.existsSync(settingsFilePath)) {
      const raw = fs.readFileSync(settingsFilePath, 'utf8');
      inMemorySettings = JSON.parse(raw);
    } else {
      fs.writeFileSync(settingsFilePath, JSON.stringify({}, null, 2), 'utf8');
    }
  } catch (err) {
    console.error('Error loading recruiter settings from disk:', err.message);
  }
}

function saveSettingsToDisk() {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(settingsFilePath, JSON.stringify(inMemorySettings, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving recruiter settings to disk:', err.message);
  }
}

loadSettingsFromDisk();

/* Database storage: AppSetting "recruiter:<user id>". Falls back to the file until the
   database update is run. Existing file entries are copied into the database on first read. */
const { prisma, createFallbackGate } = require('./db');
const withFallback = createFallbackGate('Recruiter settings');
const keyFor = (identifier) => `recruiter:${identifier}`;

function fromFile(identifier) {
  loadSettingsFromDisk();
  return inMemorySettings[identifier] || { ...defaultRecruiterPreferences };
}

async function getRecruiterSettings(identifier) {
  if (!identifier) return { ...defaultRecruiterPreferences };
  return withFallback(async () => {
    const row = await prisma.appSetting.findUnique({ where: { key: keyFor(identifier) } });
    if (row) return { ...defaultRecruiterPreferences, ...row.value };
    const fileValue = fromFile(identifier);
    if (inMemorySettings[identifier]) {
      await prisma.appSetting.create({ data: { key: keyFor(identifier), value: fileValue } }).catch(() => {});
    }
    return fileValue;
  }, async () => fromFile(identifier));
}

async function updateRecruiterSettings(identifier, updates) {
  if (!identifier || !updates) return { ...defaultRecruiterPreferences };
  const current = await getRecruiterSettings(identifier);
  const next = { ...current, ...updates, updatedAt: new Date().toISOString() };
  await withFallback(
    () => prisma.appSetting.upsert({ where: { key: keyFor(identifier) }, update: { value: next }, create: { key: keyFor(identifier), value: next } }),
    async () => {}
  );
  loadSettingsFromDisk();
  inMemorySettings[identifier] = next;
  saveSettingsToDisk();
  return next;
}

module.exports = {
  getRecruiterSettings,
  updateRecruiterSettings,
  defaultRecruiterPreferences
};
