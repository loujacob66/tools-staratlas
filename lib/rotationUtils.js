const fs = require("fs");
const path = require("path");
const JSON5 = require("json5");

function loadConfigFiles(configDir) {
  // Only load .config.js files or .js files that are PM2 configs
  const files = fs.readdirSync(configDir).filter(f => f.endsWith(".config.js") || (f.endsWith(".js") && !f.includes("endpoints")));
  
  return files.map(file => {
    const fullPath = path.join(configDir, file);
    try {
      const config = require(fullPath);
      // Validate that it has the expected PM2 structure
      if (config && config.apps && Array.isArray(config.apps)) {
        return { config, file: fullPath };
      } else {
        console.warn(`Skipping ${file} - not a valid PM2 config (missing apps array)`);
        return null;
      }
    } catch (err) {
      console.warn(`Skipping ${file} - failed to load: ${err.message}`);
      return null;
    }
  }).filter(Boolean); // Remove null entries
}

function extractJobEndpoints(configObjects) {
  const map = {};
  for (const { config } of configObjects) {
    for (const app of config.apps || []) {
      if (app.env?.SOLANA_RPC_URL_READ) {
        map[app.name] = app.env.SOLANA_RPC_URL_READ.replace(/\/+$/, "");
      }
    }
  }
  return map;
}

function assignNewReadEndpoints(jobEndpoints, healthyList, options = {}) {
  const {
    forceReassign = false,
    scramble = false,
    rotateDay = 0,
  } = options;

  const healthyReadEndpoints = healthyList.filter(e => !e.name.includes("W"));
  const assigned = {};

  const jobNames = Object.keys(jobEndpoints).sort();

  for (const jobName of jobNames) {
    const current = jobEndpoints[jobName];
    let newUrl;

    if (scramble) {
      const hash = hashString(jobName + rotateDay);
      const eligible = healthyReadEndpoints.filter(e => !forceReassign || e.url.replace(/\/+$/, "") !== current);

      // If forcing and all endpoints match current, fallback to all
      const pool = eligible.length > 0 ? eligible : healthyReadEndpoints;

      newUrl = pool[hash % pool.length].url;
    } else {
      newUrl = current; // keep as-is unless reassigning
    }

    assigned[jobName] = newUrl;
  }

  return assigned;
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

module.exports = {
  loadConfigFiles,
  extractJobEndpoints,
  assignNewReadEndpoints,
};
