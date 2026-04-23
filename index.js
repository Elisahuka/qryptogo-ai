import "dotenv/config";
import { config } from "./config.js";
import { fetchNewsSources } from "./newsFetcher.js";
import { analyzeNewsWithAI } from "./aiAnalyzer.js";
import { writeOutputs } from "./outputWriter.js";

function runDateStr() {
  return new Date().toISOString().slice(0, 10);
}

async function main() {
  const runDate = runDateStr();
  console.log(`[QryptoGo] Starting daily update for ${runDate}...`);

  const newsResult = await fetchNewsSources(config.sourceUrls);
  console.log(
    `[QryptoGo] News fetch completed: ${newsResult.successCount}/${newsResult.totalSources} successful.`
  );

  const analysis = await analyzeNewsWithAI(newsResult);
  console.log(`[QryptoGo] Analysis mode: ${analysis.mode}`);
  if (analysis.mode === "fallback") {
    console.warn(
      "[QryptoGo] Running in fallback mode. Set GEMINI_API_KEY in .env for full Gemini analysis."
    );
  }

  const report = {
    runDate,
    meta: {
      generatedAt: new Date().toISOString(),
      totalSources: newsResult.totalSources,
      successCount: newsResult.successCount,
      failCount: newsResult.failCount,
      failedSources: newsResult.failed
    },
    analysis
  };

  const output = await writeOutputs({
    outputDir: config.outputDir,
    report
  });

  console.log(`[QryptoGo] Report written:`);
  console.log(`- JSON: ${output.jsonPath}`);
  console.log(`- Markdown: ${output.mdPath}`);
}

main().catch((error) => {
  console.error("[QryptoGo] Daily update failed.");
  console.error(error);
  process.exit(1);
});
