
const { runEndpointCheck } = require("../lib/endpointUtils");
const { findConfigFile } = require("../lib/fileUtils");
const sendPushoverAlert = require("../lib/notify");  // ✅ fixed import
const path = require("path");
const fs = require("fs");
const JSON5 = require("json5");

function extractLabel(url) {
  try {
    const host = new URL(url).hostname;
    return host.split(".")[0];
  } catch {
    return "?";
  }
}

function formatEndpointLine(ep, isHealthy) {
  const check = isHealthy ? "✅" : "❌";
  const emoji = ep.name.includes("W") ? "⚪️" : "🟢";
  const label = extractLabel(ep.url);
  return `${check} ${ep.name} ${emoji}  ${label}`;
}

module.exports = async function checkEndpoints(options = []) {
  const wantsPushover = Array.isArray(options) && options.includes("--pushover");

  let configDir;
  const configDirIndex = options.findIndex((x) => x === "--config-dir");
  if (configDirIndex !== -1 && typeof options[configDirIndex + 1] === "string") {
    configDir = options[configDirIndex + 1];
  }

  const filePath = findConfigFile("endpoints.json5", configDir);

  const allEndpoints = JSON5.parse(fs.readFileSync(filePath, "utf8"));
  const healthy = await runEndpointCheck(allEndpoints);

  const outputLines = allEndpoints.map((ep) => {
    const isHealthy = healthy.some((h) => h.name === ep.name);
    return formatEndpointLine(ep, isHealthy);
  });

  const readCount = healthy.filter((ep) => !ep.name.includes("W")).length;
  const writeCount = healthy.filter((ep) => ep.name.includes("W")).length;
  const summaryLine = `\n📢 ✅ ${healthy.length} healthy endpoints: ${readCount} read, ${writeCount} write`;

  const fullOutput = [...outputLines, summaryLine].join("\n");
  console.log(fullOutput);

  if (wantsPushover) {
    console.log("📲 sending pushover...");
    await sendPushoverAlert(fullOutput + "\n📲 Pushover alert sent.");
  }
};
