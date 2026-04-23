# QryptoGo AI Assistant

Simple Node.js CLI app for daily crypto/fintech/regulatory intelligence with Indonesia focus.

## What it does

- Fetches latest news from crypto, fintech, and regulatory sources.
- Focuses on Indonesia context (including OJK and Bank Indonesia sources).
- Uses AI to generate:
  - daily summary,
  - important updates (compliance/regulation, market growth, adoption trends),
  - actionable insights for QryptoGo (business impact, pitch deck updates, next actions).
- Saves results to structured files:
  - JSON
  - Markdown

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env template and add your key:

```bash
cp .env.example .env
```

Set `GEMINI_API_KEY` in `.env`.

Optional: change `GEMINI_MODEL` (default: `gemini-1.5-flash`).
Optional: set `DISABLE_GEMINI=true` for fallback-only mode (no Gemini calls, no Gemini error logs).

## Run daily update

```bash
npm run daily:update
```

Outputs are saved under `outputs/` with date-based filenames:

- `daily-report-YYYY-MM-DD.json`
- `daily-report-YYYY-MM-DD.md`

## Notes

- If `GEMINI_API_KEY` is not set, the app still runs in fallback mode and generates output files with placeholder guidance.
- If `DISABLE_GEMINI=true`, the app skips Gemini entirely and always uses fallback mode.
- You can schedule this command with cron or your OS scheduler for true daily automation.
