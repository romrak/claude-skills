# Phase 5: local verification

Goal: evidence for every acceptance criterion before any reviewer sees the
branch.

1. Run the **exact** CI chain of each touched component:
   `<config: repos.<owner>/<name>.ci>` (a string, or a map of component to
   command). Configured or not, compare it with what the CI workflow runs
   for that component (expand wrapper targets through the Makefile or
   script). Run every target the workflow runs, including ones the config
   lacks, and append each gap to `$NOTES/retro.md` now, for the config in
   Phase 10. Not configured: run that full chain, not a subset.
2. **Tests CI does not run before merge**: post-merge, nightly or
   deploy-time suites (end-to-end, integration, contract). They catch what
   the pre-merge chain cannot, and a failure there lands on the default
   branch, after review, when it costs the most. Use
   `<config: repos.<owner>/<name>.extra_tests>`; not configured: read the CI
   workflows triggered after merge (push to the default branch, schedule,
   deploy pipelines), list their test suites and how to run them locally,
   and ask which to use (then suggest adding them to config). For each suite
   whose `when` matches the changed files:
   - Run it the way the release pipeline does: its own runner script, its
     test selection for the changed area's suite, its rerun policy and its
     model or provider. A hand-picked subset is not evidence. Estimate first
     (selected count × the mean duration of a few sampled tests); over ~1
     hour, propose the subset the pipeline's own selector (marker or folder)
     gives for the area the diff reaches, start after the user picks, and
     name it in the hand-off.
   - Its `needs` (a local stack, data sources, credentials) not met: offer
     its setup command; declined or impossible: skip it and record "not run
     locally: <suite>, <reason>" for the hand-off and the PR body.
   - A new behavior the suite would normally cover (a new endpoint, a new
     user flow) without a test there yet: add one, as part of the behavior
     task or as its own task.
   - A failure: run the same test on the default branch before you blame
     the change; failing there too is not this change's failure, say so.
3. **LLM evals**, for every `EVAL-n` in the spec: follow
   `../references/llm-evals.md`, "Running". The spec has none: re-check the
   real diff against `<config: repos.<owner>/<name>.evals>` paths now (the
   plan can miss a file); a match adds the `EVAL-n` and runs it. Bug: at
   least one eval item runs on the triggering state from the spec.
4. `<config: repos.<owner>/<name>.mutation>` set: run it with
   `<changed files>` filled in. A surviving mutant in new code is a missing
   assertion; add it or record why not.
5. User-visible behavior change: run the app and exercise it (`run` skill if
   available; otherwise the repo's documented start command).
6. Walk the spec's acceptance criteria; mark each met with evidence.
7. Spec has `OBS-n`: the evidence step in `../references/observability.md`.

`state.md`: `phase: 5`.
