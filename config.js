import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

export const config = {
  rootDir,
  outputDir: path.join(rootDir, "outputs"),
  model: process.env.GEMINI_MODEL || "gemini-1.5-flash",
  sourceUrls: [
    "https://www.ojk.go.id/id/berita-dan-kegiatan/siaran-pers/Default.aspx",
    "https://www.bi.go.id/id/publikasi/ruang-media/news-release/default.aspx",
    "https://cointelegraph.com/tags/indonesia",
    "https://www.coindesk.com/tag/regulation/",
    "https://www.theblock.co/latest-news",
    "https://www.finextra.com/news/latest",
    "https://www.cnbcindonesia.com/market",
    "https://www.techinasia.com/tag/fintech"
  ]
};
