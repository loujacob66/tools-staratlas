const path = require("path");
const pm2 = require("pm2");
const { loadConfigFiles } = require("../lib/rotationUtils");
const { log, logSection, logWarn, logError, logSuccess } = require("../lib/logger-enhanced");

function normalizeKeys(obj) {
  const out = {};
  for (const key of Object.keys(obj)) {
    const camelKey = key.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
    out[camelKey] = obj[key];
  }
  return out;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = async function start(_args, rawOptions = {}) {
  const options = normalizeKeys(rawOptions);
  const only = options.only;
  const dryRun = options.dryRun === true || options.dryRun === "true";
  const configDir = options.configDir || path.resolve(process.env.HOME, "pm2-configs");
  const delay = parseFloat(options.delay) || 0;

  logSection("🚀 Launching Jobs");

  const configFiles = loadConfigFiles(configDir).filter(({ file }) =>
    file.endsWith(".config.js")
  );
  const found = [];

  for (const { config, file } of configFiles) {
    if (!config.apps || !Array.isArray(config.apps)) {
      logWarn(`⚠️ Skipping ${file} (no valid apps array)`);
      continue;
    }

    for (const app of config.apps) {
      if (!only || app.name === only) {
        found.push({ name: app.name, file });
      }
    }
  }

  if (only && found.length === 0) {
    logError(`⛔ Job '${only}' not found in any config file`);
    return;
  }

  if (found.length === 0) {
    logWarn("⚠️ No jobs found to launch.");
    return;
  }

  if (dryRun) {
    log(`🧪 Dry Run: ${found.length} job(s) would be started:`);
    for (let i = 0; i < found.length; i++) {
      const { name, file } = found[i];
      log(`  - ${name} (from ${path.basename(file)})`);
      if (i < found.length - 1 && delay > 0) {
        log(`  🕒 Waiting ${delay}s before next job...`);
      }
    }
    return;
  }

  pm2.connect(err => {
    if (err) {
      logError(`❌ PM2 connect error: ${err.message}`);
      return;
    }

    let index = 0;

    const launchNext = async () => {
      const { name, file } = found[index];

      pm2.list((err, processList) => {
        const running = new Set(processList.map(p => p.name));

        if (running.has(name)) {
          logWarn(`⚠️ ${name} is already running (skipped)`);
          next();
          return;
        }

        pm2.start(file, err => {
          if (err) {
            logError(`❌ Failed to start ${name}: ${err.message}`);
          } else {
            logSuccess(`Started ${name} (from ${path.basename(file)})`);
          }
          next();
        });
      });
    };

    const next = async () => {
      index++;
      if (index < found.length) {
        if (delay > 0) {
          log(`🕒 Waiting ${delay}s before starting next job...`);
          await sleep(delay * 1000);
        }
        launchNext();
      } else {
        pm2.disconnect();
      }
    };

    launchNext();
  });
};
