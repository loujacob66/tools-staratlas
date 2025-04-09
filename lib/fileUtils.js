
const path = require("path");
const fs = require("fs");
const os = require("os");
const JSON5 = require("json5");

function findConfigFile(filename, configDir, fallbackDir) {
  let baseDir = configDir;

  // unwrap { configDir: ... } objects
  if (baseDir && typeof baseDir === 'object' && baseDir.configDir) {
    baseDir = baseDir.configDir;
  }

  if (Array.isArray(baseDir)) {
    baseDir = baseDir[0];
  }

  if (
    typeof baseDir !== "string" ||
    (typeof baseDir === "string" && baseDir.trim() === "")
  ) {
    // sanitize fallbackDir too
    if (fallbackDir && typeof fallbackDir === "object" && fallbackDir.configDir) {
      fallbackDir = fallbackDir.configDir;
    }

    if (typeof fallbackDir !== "string") {
      fallbackDir = path.join(os.homedir(), "pm2-configs");
    }

    baseDir = fallbackDir;
  }

  return path.join(baseDir, filename);
}

function loadJson5Config(filename) {
  const projectRoot = path.resolve(__dirname, '..');
  const currentDir = process.cwd();
  const fallbackDir = path.join(os.homedir(), 'pm2-configs');

  const locations = [
    path.join(projectRoot, filename),
    path.join(currentDir, filename),
    path.join(fallbackDir, filename),
  ];

  for (const file of locations) {
    if (fs.existsSync(file)) {
      console.log(`[fileUtils] Loaded ${filename} from: ${file}`);
      return JSON5.parse(fs.readFileSync(file, 'utf-8'));
    }
  }

  throw new Error(`Could not find ${filename} in expected locations.`);
}

module.exports = {
  findConfigFile,
  loadJson5Config
};
