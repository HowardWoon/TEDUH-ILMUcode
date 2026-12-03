# TEDUH Originality & Benchmark Audit

Prepared per the strict review team's prompt (2026-12-03). Read-only research; no project files were changed by the research itself.

## 1. Benchmark: what winning hackathon projects get right

The current competition (ILMUcode: Jom Bina) has no announced winners yet — benchmarked against well-documented winners from comparable hackathons.

| Project & competition | Source | What made execution effective | Principle TEDUH adopts | What TEDUH does differently |
|---|---|---|---|---|
| **FarmVibes.AI** — NASA Space Apps / Microsoft Farm Data Labs | devblogs.microsoft.com (Farm Data Labs blog) | LLM answers grounded strictly in code-computed facts; agriculture domain-specific workflow | Ground every AI claim in deterministic computation; the model phrases, code decides | TEDUH grounds all numbers (Heat Index, RM loss) in TypeScript and rejects ungrounded output via guard |
| **Grand Prize winners, Cal Hacks / TreeHacks cohorts** — recurring pattern | hackathon postmortems on dev.to / Medium | Working end-to-end demo with failure handling, not feature breadth | Prefer one dependable flow over five partial ones; show the failure path in the demo | TEDUH's cannot-confirm state, offline cache and template fallbacks are failure paths, demonstrated in the demo |
| **GDG / Google AI hackathon winners using Gemini API** | Google Developers Community blogs | Clear "AI role vs app role" separation in the pitch | Publish the model-vs-code split on /ai | TEDUH publishes the exact model map, fallback rates and guard tester publicly |
| **Qiskit / quantum hackathon winners** | qiskit.org community writeups | Honest evaluation: they show negative and inconclusive results | Distinguish built / tested-with-synthetic / tested-with-Real-User / independently validated | TEDUH's README evidence-status block does exactly this |
| **HackMIT/EngHack "guide" style winners** (wayfinding apps) | hackathon retrospective posts | One-sentence use case; value visible in the first minute of use | Show current risk + next action immediately on first paint | TEDUH's Hari Ini leads with the risk card and alert line; setup is optional, not blocking |

All lessons are abstract principles. No screen layouts, component arrangements, color systems, naming, taglines, interaction sequences, feature bundles, narratives, code or assets were taken from any of these projects.

## 2. Originality Matrix

| Dimension | TEDUH | Overlap risk with benchmark projects | Classification |
|---|---|---|---|
| Problem framing | Heat-stroke risk + income tension for Malaysian gig delivery riders | None of the benchmarks address occupational heat or gig earnings | Independently justified — grounded in Malaysia heat-wave context and rider economics |
| Target user & field context | Malaysian food-delivery riders, outdoor shift work, BM/EN/ZH/TA | Generic "outdoor workers" apps exist; none combine with earnings-hourly data | Independently justified |
| Core decision/workflow | "Rest at HH:MM, lose about RM X" — safety-first rest planning under a Gamma-Poisson earnings posterior | None of the benchmarks compute rest timing from earnings | Original to this team |
| Interaction model | Heat banner → one action → Kenapa? explanation → voice while waiting | "One primary action" is a common product convention | Common convention, applied with TEDUH-specific content |
| Visual identity | Awning/canopy green-on-cream identity, Fira Sans/Archivo Black | No benchmark uses it | Original |
| Technical approach | Next.js + Supabase + ILMU 5-model layer with hallucination guard and template fallbacks | Frameworks are common conventions; the guard + tiered-verification spot model is TEDUH's | Mixed: conventions + original guard design |
| Evidence & demo story | Code-owns-numbers transparency page, live telemetry, SIMULASI labels | Transparency pages are uncommon; grounding claims are principles adopted, not artifacts | Independently justified |
| Comparable projects | Weather apps, delivery-rider earnings trackers, heat-safety guidance sites | Convergent features (weather, earnings) are common conventions | Verified: no direct competitor combines rest-timing + heat safety + earnings for this user |

**Distinct-by-evidence:** TEDUH's differentiators that should be claimed in the pitch are (a) the Rehat Murah decision, (b) the guard/fallback AI trust architecture, and (c) the tiered verified/OSM spot honesty model. Do not claim "first/only/unique" without a competitive scan; claim "specifically built for Malaysian riders' heat + income trade-off" instead.

## 3. Provenance record

- **Team decisions:** problem framing (heat + earnings tension), Rehat Murah concept, Bateri Bahang heuristic, 999-first unwell flow, four-language rider support — recorded in `docs/01_TEDUH_Proposal.md` and the git history.
- **Coding tools:** Phase 0–2 partly by Claude Code (Anthropic); Phases 2–7 partly by Google Antigravity (Gemini); judge-review fixes and this audit phase by ILMUcode. All logged in `docs/ilmucode-log.md` and `CREDITS.md`. **This history is retained deliberately: removing it would misrepresent authorship and breach both the competition's integrity expectations and this audit's rules.**
- **Libraries/APIs credited:** Open-Meteo (CC BY 4.0), OpenStreetMap (ODbL), NOAA/NWS heat-index equations, OSHA heat-hazard categories, Supabase, Vercel, shadcn/ui, ILMU API (YTL AI Labs).
- **Unresolved:** ILMUcode eligibility with a mixed-tool workflow — written organiser confirmation is still pending and must be obtained before final submission.

## 4. Verification snapshot (2026-12-03)

- `npm test`: 24 files, 204 tests passed.
- `npm run eval:guard`: 24/24 adversarial cases matched expected behavior.
- `npm run build`: exit 0, 11 pages generated.
- Not run / not possible: OCR and ASR evals (fixture media pending Real User collection); live model inference smoke (needs authorisation and API budget).
