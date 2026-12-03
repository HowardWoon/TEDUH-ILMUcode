# TEDUH — Planning Pack (ILMUcode: Jom Bina, Dec 2026)

**Start here:** open `MASTER_PROMPT.md` and paste its prompt into your coding agent. `CLAUDE.md` holds the standing rules, and `docs/TASKS.json` tracks the phase gates.

Read in this order:
1. `01_TEDUH_Proposal.md` — problem, objectives, solution, hypotheses, methodology, SIMULATED results, rubric map, risks, references
2. `02_Prototype_Spec.md` — every page, menu, component, state and acceptance criterion
3. `03_Architecture_and_ILMU_Integration.md` — stack, diagram, folder tree, API contracts, ILMU client code, prompts, guard, fallbacks, cost
4. `04_Build_Plan_Demo_and_Submission.md` — 3–8 Dec gates, dependencies, ILMUcode kickoff prompt, Real User protocol, 2-min video script, release checklist, Q&A

Assets:
- `supabase/schema.sql` — database
- `.env.example` — every environment variable
- `data/spots.seed.json`, `eval/fixtures/*/labels.json` — templates to fill with real, checked data
- `analysis/monte_carlo_rehat_murah.py` — Monte Carlo (synthetic, seed 42); outputs `mc_results_SIMULATED.csv` + 2 PNG charts

Put these four .md files in the repo's `docs/` folder so ILMUcode can read them.
All results in `analysis/` are SIMULATED until re-run with the Real User's data.
