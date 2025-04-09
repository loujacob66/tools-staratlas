/**
 * Formats grouped job data and health results into structured endpoint-centric output.
 */
function formatStatusSummary({ jobsByEndpoint, skippedJobs, healthyLabels, totalLabels, logPath }) {
  const lines = [];
  const pushoverLines = [];

  const totalJobs = Object.values(jobsByEndpoint).reduce((sum, arr) => sum + arr.length, 0);

  // Body: grouped by endpoint with emoji
  lines.push("🔍 By Endpoint:");
  pushoverLines.push("🔍 By Endpoint:");

  const sortedLabels = Object.keys(jobsByEndpoint).sort();
  for (const label of sortedLabels) {
    const jobList = jobsByEndpoint[label];
    const isHealthy = healthyLabels.includes(label);
    const emoji = isHealthy ? "🟢" : "⚪️";

    lines.push(``);
    lines.push(`${emoji} ${label}`);
    pushoverLines.push(``);
    pushoverLines.push(`${emoji} ${label}`);

    jobList.forEach(job => {
      lines.push(`  - ${job}`);
      pushoverLines.push(`  - ${job}`);
    });
  }

  // Summary section
  lines.push("");

  if (skippedJobs.length > 0) {
    lines.push(`⚠️ Skipped Jobs (${skippedJobs.length}): ${skippedJobs.join(", ")}`);
    pushoverLines.push(`⚠️ Skipped Jobs (${skippedJobs.length}): ${skippedJobs.join(", ")}`);
  }

  lines.push(`✅ Healthy endpoints: ${healthyLabels.length} / ${totalLabels}`);
  lines.push(`🔁 Jobs assigned: ${totalJobs}`);

  pushoverLines.push(`✅ Healthy endpoints: ${healthyLabels.length} / ${totalLabels}`);
  pushoverLines.push(`🔁 Jobs assigned: ${totalJobs}`);

  if (logPath) {
    lines.push(`📄 Log: ${logPath}`);
    pushoverLines.push(`📄 Log: ${logPath}`);
  }

  return {
    consoleText: lines.join("\n"),
    pushoverText: pushoverLines.join("\n")
  };
}

module.exports = { formatStatusSummary };
