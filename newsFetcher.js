const USER_AGENT = "QryptoGo-AI-Assistant/1.0 (+local-cli)";

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTitle(html) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match) return "Untitled";
  return match[1].replace(/\s+/g, " ").trim();
}

function snippetFromText(text, maxLength = 1200) {
  if (!text) return "";
  return text.slice(0, maxLength).trim();
}

export async function fetchSingleSource(url) {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT }
    });
    if (!response.ok) {
      return {
        url,
        status: "failed",
        error: `HTTP ${response.status}`
      };
    }

    const html = await response.text();
    const text = stripHtml(html);
    return {
      url,
      status: "ok",
      title: extractTitle(html),
      snippet: snippetFromText(text)
    };
  } catch (error) {
    return {
      url,
      status: "failed",
      error: error.message || "Unknown fetch error"
    };
  }
}

export async function fetchNewsSources(urls = []) {
  const settled = await Promise.all(urls.map((url) => fetchSingleSource(url)));
  const successful = settled.filter((item) => item.status === "ok");
  const failed = settled.filter((item) => item.status !== "ok");

  return {
    fetchedAt: new Date().toISOString(),
    totalSources: urls.length,
    successCount: successful.length,
    failCount: failed.length,
    successful,
    failed
  };
}
