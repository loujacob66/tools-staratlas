
const path = require("path");
const fs = require("fs");

function findConfigFile(filename, configDir, fallbackDir) {
  let baseDir = configDir;

  if (Array.isArray(baseDir)) {
    baseDir = baseDir[0];
  }

  if (typeof baseDir !== "string") {
    if (typeof fallbackDir === "string") {
      baseDir = fallbackDir;
    } else if (typeof fallbackDir?.configDir === "string") {
      baseDir = fallbackDir.configDir;
    } else if (Array.isArray(fallbackDir?.configDir)) {
      baseDir = fallbackDir.configDir[0];
    } else {
      baseDir = process.cwd(); // fall back to current directory
    }
  }

  return path.join(baseDir, filename);
}

module.exports = {
  findConfigFile
};
