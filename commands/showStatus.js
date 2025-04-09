const { loadAllConfigs } = require("../lib/configUtils");
const { checkEndpointHealthLive } = require("../lib/endpointUtils");
const { groupJobsByEndpoint, extractJobEndpointInfo } = require("../lib/rotationUtils");
const { log } = require("../lib/logger");
const sendPushoverAlert = require("../lib/notify");
const { formatStatusSummary } = require("../lib/statusReporter");
const fs = require("fs");
const path = require("path");
const os = require("os");
const JSON5 = require("json5");

module.exports = async function showStatus({ configDir, alert }) {
  const configs = await loadAllConfigs(configDir);
  const jobInfo = extractJobEndpointInfo(configs);
  const { healthy, invalid } = await checkEndpointHealthLive(configDir);

  const endpointPath = path.join(
    configDir || path.resolve(os.homedir(), "pm2-configs"),
    "endpoints.json5"
  );
  const endpoints = JSON5.parse(fs.readFileSync(endpointPath, "utf8"));
  const endpointUrlToLabelMap = {};
  for (const entry of endpoints) {
    endpointUrlToLabelMap[entry.url] = entry.name;
  }

  const jobsByEndpoint = groupJobsByEndpoint(jobInfo.jobs, endpointUrlToLabelMap);

  const summary = formatStatusSummary({
    jobsByEndpoint,
    skippedJobs: jobInfo.skipped,
    healthyLabels: healthy,
    totalLabels: healthy.length + invalid.length,
    logPath: null,
  });

  log(summary.consoleText);

  if (alert) {
    await sendPushoverAlert(summary.pushoverText);
  }
};
