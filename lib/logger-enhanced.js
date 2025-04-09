const fs = require("fs");
const path = require("path");
const { format } = require("date-fns");
let chalk = null;

try {
  chalk = require("chalk");
} catch (err) {
  chalk = {
    gray: x => x, green: x => x, yellow: x => x, red: x => x, cyan: x => x,
    bold: x => x
  };
}

let logStream = null;
let globalSilent = false;

function setSilent(silent) {
  globalSilent = silent;
}

function initLogger(logFilePath) {
  if (logFilePath) {
    const absPath = path.resolve(logFilePath);
    logStream = fs.createWriteStream(absPath, { flags: "a" });
  }
}

function getTimestamp() {
  return format(new Date(), "HH:mm:ss");
}

function write(consoleMsg, fileMsg, opts = {}) {
  const isSilent = opts.silent !== undefined ? opts.silent : globalSilent;
  if (!isSilent) console.log(consoleMsg);
  if (logStream) logStream.write(fileMsg + "\n");
}

function log(msg, opts = {}) {
  const ts = `[${getTimestamp()}] `;
  write(msg, ts + msg, opts);
}

function logInfo(msg, opts = {}) {
  const ts = `[${getTimestamp()}] `;
  write(chalk.cyan("ℹ️  ") + msg, ts + "ℹ️  " + msg, opts);
}

function logSuccess(msg, opts = {}) {
  const ts = `[${getTimestamp()}] `;
  write(chalk.green("✅ ") + msg, ts + "✅ " + msg, opts);
}

function logWarn(msg, opts = {}) {
  const ts = `[${getTimestamp()}] `;
  write(chalk.yellow("⚠️  ") + msg, ts + "⚠️  " + msg, opts);
}

function logError(msg, opts = {}) {
  const ts = `[${getTimestamp()}] `;
  write(chalk.red("⛔ ") + msg, ts + "⛔ " + msg, opts);
}

function logStep(msg, opts = {}) {
  const ts = `[${getTimestamp()}] `;
  write(chalk.bold("➡️ ") + msg, ts + "➡️ " + msg, opts);
}

function logSection(title = "") {
  console.log(""); // line break
  console.log(chalk.bold("── " + title));
}

module.exports = {
  initLogger,
  setSilent,
  log,
  logInfo,
  logSuccess,
  logWarn,
  logError,
  logStep,
  logSection,
};
