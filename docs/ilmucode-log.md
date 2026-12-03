# ILMUcode log

One line per feature: `<date> | <feature> | <tool that wrote it>`.

2026-12-03 | Repo scaffold (Next.js 15, TypeScript, Tailwind, ESLint, shadcn/ui, dependencies) | written by Claude Code (Anthropic)
2026-12-03 | Pre-commit secret guard (.githooks/pre-commit) | written by Claude Code (Anthropic)
2026-12-03 | ILMU client (8 s timeout, 1 retry, ilmu_logs hook, daily budget breaker) + tests | written by Claude Code (Anthropic)
2026-12-03 | Supabase service-role client + GET /api/health | written by Claude Code (Anthropic)
2026-12-03 | ILMU smoke script (scripts/ilmu-smoke.ts) | written by Claude Code (Anthropic)
2026-12-03 | VAPID + CRON_SECRET generator (scripts/gen-secrets.mjs) | written by Claude Code (Anthropic)
2026-12-03 | Vitest setup + placeholder home page | written by Claude Code (Anthropic)
2026-12-03 | lib/risk.ts heat engine (NOAA HI, OSHA bands, one-step escalation, level labels) + tests | written by Claude Code (Anthropic)
2026-12-03 | lib/exposure.ts Exposure Index (Bateri Bahang) drain/recharge + tests | written by Claude Code (Anthropic)
2026-12-03 | lib/earnings.ts Gamma-Poisson hourly posterior + order validation (HH:MM, RM1-100, sum check in sen) + tests | written by Claude Code (Anthropic)
2026-12-03 | lib/rehat.ts Rehat Murah planner (min RM loss in High window, max-HI fallback, second rest below 25%) + tests | written by Claude Code (Anthropic)
2026-12-03 | lib/ilmu/guard.ts hallucination guard (fact-only numbers, safety-verdict ban, fallback) + tests | written by Claude Code (Anthropic)
2026-12-03 | lib/dataAge.ts data-age rule (fresh <= 30 min, stale <= 60 min, unknown above) + tests | written by Claude Code (Anthropic)
2026-12-03 | lib/weather.ts Open-Meteo fetch + parser + 10-min cache per 0.01 deg grid (weather_cache or in-memory) + fixture tests | written by Claude Code (Anthropic)
2026-12-03 | lib/spots.ts seed loader (verified only when checked), nearest spot by haversine, Waze/Google Maps links + tests | written by Claude Code (Anthropic)
2026-12-03 | lib/auth.ts anonymous device token (Bearer 32 bytes hex/base64url, sha256 stored, anonymous when Supabase unconfigured) + tests | written by Claude Code (Anthropic)
2026-12-03 | lib/ilmu/phrase.ts alert line + Kenapa? phrasing (ilmu-mini, guard, 140-char cap, BM/EN templates) + tests | written by Claude Code (Anthropic)
2026-12-03 | lib/today.ts Hari Ini payload (risk, data age, forecast, Rehat Murah plan, exposure, spot, guarded alert/why, SIMULASI noon, cannot-confirm on weather failure) + tests | written by Claude Code (Anthropic)
2026-12-03 | /api/today route | written by Claude Code (Anthropic)
2026-12-03 | lib/todayView.ts Hari Ini view helpers (RM format, API URL with 3-dp coords, RM bar heights, rest column, HI scale, sun words, offline cache) + lib/i18n.ts ms/en UI dictionary + tests | written by Claude Code (Anthropic)
