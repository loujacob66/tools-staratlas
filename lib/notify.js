
const fetch = require("node-fetch");
const path = require("path");
const dotenv = require("dotenv");

// Always load .env from project root
const rootPath = path.resolve(__dirname, "..");
dotenv.config({ path: path.join(rootPath, ".env") });

async function sendPushoverAlert(message) {
  const token = process.env.PUSHOVER_TOKEN;
  const user = process.env.PUSHOVER_USER;

  if (!token || !user) {
    console.error("❌ Missing PUSHOVER_TOKEN or PUSHOVER_USER in environment");
    return;
  }

  const payload = {
    token,
    user,
    message,
  };

  try {
    const res = await fetch("https://api.pushover.net/1/messages.json", {
      method: "POST",
      body: new URLSearchParams(payload),
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    const text = await res.text();
    if (!res.ok) {
      console.error("❌ Pushover error:", res.status, text);
    } else {
      console.log("✅ Pushover sent.");
    }
  } catch (err) {
    console.error("❌ Pushover send failed:", err);
  }
}

module.exports = sendPushoverAlert;
