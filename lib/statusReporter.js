/**
 * Formats grouped job data and health results into structured endpoint-centric output.
 */
function formatStatusSummary({ jobsByEndpoint, skippedJobs, healthyLabels, totalLabels, logPath }) {
  const lines = [];
  const pushoverLines = [];

  const totalJobs = Object.values(jobsByEndpoint).reduce((sum, arr) => sum + arr.length, 0);

  // Console Output (full)
  lines.push("🔍 By Endpoint:");

  const sortedLabels = Object.keys(jobsByEndpoint).sort();
  for (const label of sortedLabels) {
    const jobList = jobsByEndpoint[label];
    const isHealthy = healthyLabels.includes(label);
    const emoji = isHealthy ? "🟢" : "⚪️";

    lines.push(``);
    lines.push(`${emoji} ${label}`);
    jobList.forEach(job => {
      lines.push(`  - ${job}`);
    });
  }

  // Pushover Output (summary only)
  pushoverLines.push("🔍 By Endpoint:");
  for (const label of sortedLabels) {
    const jobList = jobsByEndpoint[label];
    const isHealthy = healthyLabels.includes(label);
    const emoji = isHealthy ? "🟢" : "⚪️";
    pushoverLines.push(`${emoji} ${label} (${jobList.length} job${jobList.length === 1 ? "" : "s"})`);
  }

  // Summary section (both)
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
