import fs from "node:fs/promises";
import path from "node:path";

function toMarkdown(report) {
  const {
    runDate,
    meta,
    analysis
  } = report;

  const lines = [
    `# QryptoGo AI Assistant Report - ${runDate}`,
    "",
    "## Run Metadata",
    `- Generated at: ${meta.generatedAt}`,
    `- Sources queried: ${meta.totalSources}`,
    `- Sources success: ${meta.successCount}`,
    `- Sources failed: ${meta.failCount}`,
    `- Analysis mode: ${analysis.mode}`,
    "",
    "## Daily Summary",
    analysis.daily_summary || "No summary available.",
    "",
    "## Important Updates",
    "",
    "### Compliance and Regulations",
    ...(analysis.important_updates?.compliance_and_regulations?.length
      ? analysis.important_updates.compliance_and_regulations.map((x) => `- ${x}`)
      : ["- No major update detected."]),
    "",
    "### Crypto Market Growth",
    ...(analysis.important_updates?.crypto_market_growth?.length
      ? analysis.important_updates.crypto_market_growth.map((x) => `- ${x}`)
      : ["- No major update detected."]),
    "",
    "### User Adoption Trends",
    ...(analysis.important_updates?.user_adoption_trends?.length
      ? analysis.important_updates.user_adoption_trends.map((x) => `- ${x}`)
      : ["- No major update detected."]),
    "",
    "## Actionable Insights for QryptoGo",
    "",
    "### Business Impact",
    ...(analysis.qryptogo_actionable_insights?.business_impact?.length
      ? analysis.qryptogo_actionable_insights.business_impact.map((x) => `- ${x}`)
      : ["- No major impact detected."]),
    "",
    "### Pitch Deck Updates",
    ...(analysis.qryptogo_actionable_insights?.pitch_deck_updates?.length
      ? analysis.qryptogo_actionable_insights.pitch_deck_updates.map((x) => `- ${x}`)
      : ["- No suggested updates."]),
    "",
    "### Recommended Actions (Next 7 Days)",
    ...(analysis.qryptogo_actionable_insights?.recommended_actions_next_7_days?.length
      ? analysis.qryptogo_actionable_insights.recommended_actions_next_7_days.map(
          (x) => `- ${x}`
        )
      : ["- No recommendation generated."]),
    ""
  ];

  return lines.join("\n");
}

export async function writeOutputs({ outputDir, report }) {
  await fs.mkdir(outputDir, { recursive: true });
  const baseName = `daily-report-${report.runDate}`;
  const jsonPath = path.join(outputDir, `${baseName}.json`);
  const mdPath = path.join(outputDir, `${baseName}.md`);

  await fs.writeFile(jsonPath, JSON.stringify(report, null, 2), "utf8");
  await fs.writeFile(mdPath, toMarkdown(report), "utf8");

  return { jsonPath, mdPath };
}
