
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const os = require('os');

function loadEnvConfig() {
  const projectRoot = path.resolve(__dirname, '..');
  const homeDir = os.homedir();
  const currentDir = process.cwd();

  const locations = [
    path.join(projectRoot, '.env'),
    path.join(currentDir, '.env'),
    path.join(homeDir, 'pm2-configs', '.env'),
  ];

  for (const file of locations) {
    if (fs.existsSync(file)) {
      dotenv.config({ path: file });
      console.log(`[configLoader] Loaded .env from: ${file}`);
      break;
    }
  }
}

module.exports = { loadEnvConfig };
