# LLM evals

Read this in Phase 2 (selecting), Phase 5 (running, and re-selecting on the
real diff), Phase 6 (re-selecting after review fixes) and Phase 8 (new
variants after the rebase). An LLM eval is a set
of model-graded cases run against the service. A change can break the model's
behavior while every unit test stays green, so a touched eval area is always
checked, and the check is visible in the spec, the plan and the PR.

Config: `<config: repos.<owner>/<name>.evals>`, a list of eval suites, each
with `name`, `when` (path globs), `select` (how to map a changed area to eval
sets), `run`, `datasets` (where cases come from), `baseline`, `pass`, `needs`
and `variants`: the prompt or model variants the code picks per provider, each
`{name, when, run}`, where `when` globs mark the files that reach it (its
overrides and the base files it inherits), and `run` says how to switch the
local stack to it. A repo with no `evals` entry: look for an eval job in CI (a
workflow whose path filter names prompts, agents or model calls). Found one:
ask the user once how to run it locally and suggest the config entry. None:
"no eval suite in this repo" in the spec.

## Selecting (Phase 2, again in Phases 5 and 6; step 4 again in Phase 8)

1. Match the files the change touches (planned in Phase 2, real in Phase 6)
   against each suite's `when`. No match: "no eval: <reason>" in the spec.
2. Match: pick the **affected** eval sets with `select`: the sets whose
   cases go through the changed code (the endpoint, prompt, tool or skill).
   Not every set the suite has: a change to one endpoint does not need the
   chat sets, and running all of them costs hours. Write each chosen set and
   why; write the sets you left out and why in one line.
3. The changed code behaves differently with some context (a feature flag,
   an agent, stored memory, knowledge documents): run the sets with that
   context too, as a separate pass. No existing case uses it: write one or
   two cases for it, in the suite's dataset format, kept in `$NOTES`.
4. The code picks a prompt or model variant per provider or model family
   (override folders, per-model templates, a self-hosted model): list the
   variants. Each one the change reaches is a separate pass. A variant that
   overrides what the change edits keeps the old behavior: that is a scope
   question for the grill round (found later: stop and ask the user), not
   only an extra pass. No `variants` entry for one: ask once how to run it
   locally and suggest the entry.
4a. A change that edits prompt text: freeze its target and regression cases
   now, before Phase 4, with a code-checked grader per property where one
   fits. The spec's `EVAL-n` names the arms, each changing one variable:
   first the data or code change with the old prompt, then the smallest
   rule, worded positively with its reason; further variants only for a
   failure you labeled. A rule states only what the model's input proves.
   Phase 5 runs every arm and records it in `evals.md`.
5. Each chosen set, with its passes (context, variants), becomes `EVAL-n` in
   the spec. Answers from
   `<config: defaults>` (dataset source, context, repeats) are not asked.

## Running (Phase 5)

1. **Datasets**: get them from `datasets`. A source that needs the user's
   sign-in (a web UI): use `<config: defaults.evals.browser>` with the user's
   own session; do not ask for API keys. Save what you fetched under
   `$NOTES/evals/` with its source and date.
2. **Context**: seed what step 3 of Selecting needs into the local stack with
   ids of your own (prefix them with the ticket key). Record every object you
   create (hard rule "Shared local state", `SKILL.md`). A variant pass
   (baseline and branch both): switch the stack with its `run` and record
   it in `restore`; switch back afterwards and drop it from `restore`.
3. **Baseline and branch**: run the chosen sets on the default branch
   (`baseline`: usually an image built from the merge-base) and on the branch,
   same data, same repeats. Run the repo's setup, code generation included,
   in the baseline worktree before building its images. Before each run
   (baseline, branch, each pass and arm), send one real request and wait
   until the service answers it; a run whose calls all error is void, not a
   result: fix and rerun it; still erroring: treat it as a suite that cannot
   run locally (below).
4. **Judge**: first read a sample of the actual outputs (at least one per
   case and pass) against the ground truth. A judge that passes a
   known-wrong answer is not evidence: score those cases by hand or with a
   deterministic check, and say so in `evals.md`. Then `pass` decides; without one, the branch passes when it is no
   worse than the baseline beyond the run-to-run noise of the baseline. A
   case that fails on both is not this change's failure; say so.
5. Write `$NOTES/evals.md`: per set and pass, baseline vs branch, pass rate,
   failures with one line each. The PR body gets the table.

A suite that cannot run locally (`needs` not met, model keys missing): say
so before Phase 5 ends, offer its setup, and if declined record "not run
locally: <suite>, <reason>". CI's eval job then is the only evidence; read
its result in Phase 9.
