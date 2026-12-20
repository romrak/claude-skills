# Phase 3: plan

Goal: tasks small enough to review one commit at a time, approved before any
code is written.

Call `superpowers:writing-plans` with these overrides:
- Save to `$NOTES/plan.md`; its `Spec:` header points at `$NOTES/spec.md`.
- Replace its "REQUIRED SUB-SKILL … subagent-driven-development" header line
  with "Execution: inline, per jira-to-pr Phase 4", and skip its
  execution-method question. A resumed session reads `plan.md` cold and would
  otherwise follow the header.
- Every task is labeled **refactor** (behavior unchanged) or **behavior**,
  never both: a pure refactor reviews fast and reverts safely; mixed with a
  behavior change it does neither. Order: needed refactors first, then
  behavior tasks. For a bug, the first behavior task's RED is the failing
  reproduction test and its GREEN is the fix; a red test is never committed
  on its own, so every commit stays green.
- Every behavior task includes: test, files, and a prove-red step for each
  new test that guards behavior.
- Docs criteria from the spec become tasks (or part of the behavior task
  they describe). Glossary changes and an ADR, if any, are their own tasks.
- Behavior a post-merge suite covers (`5-verify.md` step 2) gets its test
  there in the same task.
- Each `OBS-n` sits in the task that adds its entry point, not in a final
  "add metrics" task. Where the repo has a meter or span test seam, the
  signal gets a test (counter incremented on error, span present).
- `EVAL-n` and `DEMO` are not tasks: they run in Phases 5 and 7. The plan
  lists them under **Verification** with the eval sets and demo scenes, so
  the plan gate shows them.
- A **Dependencies** section: each new direct dependency with its registry
  evidence (exists, intended package, maintained).
- An **estimated size** in changed lines (tests, generated files and
  deletions excluded). Over `<config: diff_warn_lines>`, unless the size
  signal is already listed in `size_override`: propose a split along task
  boundaries before any code is written, and let the user choose. Split
  chosen: offer (gated) to remove the worktree (leave it first, Phase 1
  step 2) and branch and to restore `claimed_from`, as in the re-score, then go to the Phase 1 split.

## Gate

Show the plan; one "go" covers the plan and its listed dependencies.
`state.md`: `phase: 3`.
