const fs = require("fs");
const path = require("path");
const os = require("os");
const { format } = require("date-fns");
const JSON5 = require("json5");
const { log, logInfo, logError } = require("./logger");

function backupOriginal(filePath, backupRootDir) {
  const backupDir = path.join(backupRootDir, "backups");
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
  const timestamp = format(new Date(), "yyyy-MM-dd'T'HH-mm-ss");
  const baseName = path.basename(filePath);
  const backupPath = path.join(backupDir, `${baseName}.${timestamp}.js`);
  fs.copyFileSync(filePath, backupPath);
  logInfo(`📦 Backed up ${baseName} to backups/ as ${path.basename(backupPath)}`);
}

function buildFullExportedConfig(config) {
  return `module.exports = ${JSON.stringify(config, null, 2)};\n`;
}

async function adaptConfigs({ all = false, configFile = null, dryRun = false, configDir = null }) {
  const dir = path.resolve(configDir || "~/pm2-configs".replace("~", os.homedir()));
  const files = all ? fs.readdirSync(dir).filter(f => f.endsWith(".config.js")) : [path.basename(configFile)];
  const results = [];

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const content = fs.readFileSync(fullPath, "utf8");
    const config = require(fullPath);
    results.push({ file, config, fullPath });
  }

  return results;
}

async function loadAllConfigs(configDir) {
  const dir = path.resolve(configDir || "~/pm2-configs".replace("~", os.homedir()));
  const files = fs.readdirSync(dir).filter(f => f.endsWith(".config.js"));

  const results = [];
  for (const file of files) {
    const fullPath = path.join(dir, file);
    try {
      const config = require(fullPath);
      results.push({ file, config });
    } catch (err) {
      logError(`❌ Failed to load config: ${file}: ${err.message}`);
    }
  }
  return results;
}

module.exports = {
  backupOriginal,
  buildFullExportedConfig,
  adaptConfigs,
  loadAllConfigs,
};
