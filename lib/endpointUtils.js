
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
