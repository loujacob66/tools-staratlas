const fs = require("fs");
const path = require("path");
const { findConfigFile } = require("./fileUtils");
const JSON5 = require("json5");

async function runEndpointCheck(endpoints) {
  const healthy = [];

  for (const ep of endpoints) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    try {
      const res = await fetch(ep.url, {
        method: "POST",
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getHealth" }),
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const json = await res.json();
      if (json.result === "ok") {
        healthy.push(ep);
      }
    } catch (err) {
      clearTimeout(timeout);
    }
  }

  const outputPath = path.join(process.cwd(), "healthy-endpoints.json5");
  fs.writeFileSync(outputPath, JSON.stringify(healthy, null, 2));
  return healthy;
}

module.exports = {
  runEndpointCheck,
};

const fetch = require("node-fetch");


/**
 * Runs a live health check on all endpoints from endpoints.json5 in configDir.
 * Returns { healthy: [labels], invalid: [labels] }
 */


const os = require("os");



/**
 * Runs health checks and returns healthy/invalid endpoint labels.
 */
async function checkEndpointHealthLive(configDir) {
  const endpointsPath = path.resolve(
    configDir || "~/pm2-configs".replace("~", os.homedir()),
    "endpoints.json5"
  );
  const raw = fs.readFileSync(endpointsPath, "utf8");
  const endpointList = JSON5.parse(raw);

  const healthy = [];
  const invalid = [];

  for (const entry of endpointList) {
    try {
      const res = await fetch(entry.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getHealth" }),
      });
      const json = await res.json();
      if (json.result === "ok") {
        healthy.push(entry.name);
      } else {
        invalid.push(entry.name);
      }
    } catch {
      invalid.push(entry.name);
    }
  }

  return { healthy, invalid };
}

module.exports.checkEndpointHealthLive = checkEndpointHealthLive;
