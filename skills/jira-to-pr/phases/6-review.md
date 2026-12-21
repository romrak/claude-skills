# Phase 6: local review loop (before any push)

Goal: one fresh review round with no blocking finding.

Your own checks first, each round. Any failure is blocking:
- Every entry point added in the diff (`git diff origin/<default>...HEAD`)
  maps to its `OBS-n` or to a recorded "no signal" / "no observability
  round" decision.
- Every changed file is matched against `<config: repos.<owner>/<name>.evals>`
  again: a suite whose `when` the diff now matches, with no `EVAL-n` for its
  affected sets, is blocking until they have run (`5-verify.md` step 3).
  Review fixes can widen the diff into new eval areas.
- Every assumption the change makes about data another component produces
  (order, shape, format) is pinned by a named test, in this repo or the
  producer's. An assumption with no such test is blocking.
- A claim that the change degrades instead of failing (spec, PR body, code)
  has a test through the public entry point (endpoint, consumer), not only
  the inner service.
- Every direct dependency the diff adds is in the plan's Dependencies list.
- No commit mixes refactor and behavior (`git show` per task commit).
- Docs criteria are met in the diff.

Then the reviewers, in parallel, each in its own general-purpose subagent
(read `../references/running-configured-skills.md` first: run mode and
prompt):
1. **Bugs: `code-review`** (built-in skill), called with args
   `medium <worktree path>`: it reviews the session's working directory,
   not the subagent's `cd`, so the worktree path is its target. Output that
   names files outside `git diff origin/<default>...HEAD`: discard it and
   do the bug review inline on that diff.
2. **Structure: `<config: reviewer.skill>`**.
3. **Frontend**, if the diff touches UI: the `review`-stage skills in
   `<config: frontend.skills>`. None configured: skip.
4. **CodeRabbit CLI**, if `<config: coderabbit>` is on:
   `coderabbit review --agent --fresh --type committed --base
   origin/<default>`. Check the base in its `review_context` line; `--fresh`
   stops it reusing the previous round's checkpoint. Not installed or not
   signed in: skip it, note it in the hand-off.

A reviewer whose output says it did not review the files (no files
reviewed, "no fresh review performed", a timeout) counts as skipped, not
clean: re-run it once, then note it in the hand-off.

Then you triage each finding against the code. **Blocking** = correctness,
security, contract, a test that cannot fail, or a failed own check. A
reviewer's own "blocker" labels count only when they fall in these
categories. Fix blocking and cheap valid ones as
`git commit --fixup=<sha of the task commit it belongs to>`, re-run
`5-verify.md` step 1, and step 3 when the fix touches an eval area (an old
eval result on changed code is stale evidence), next round. Reviewers
disagree: the code decides.

Reviewer claims fall under the hard rule "What you state, you checked". A
finding that rests on a claim about data or another system (what an API
returns, what a stored object contains): check the claim in the code that
produces that data and on real data (the local stack; the shared-state rule
applies) before you count it blocking, fix it or recommend a fix. None
reachable: say the claim is unverified in the reply or hand-off. A fixture
the reviewer built shows only how the code treats that fixture.

Not fixing a finding:
- Inside this diff: a Decision in the PR body, with its reason.
- Reaching beyond this diff (restructure a module, split an old file): the
  follow-ups list. Large refactors belong in their own ticket, not this PR.

Exit: one fresh round with no blocking finding. **Cap 3 rounds**: past that,
findings usually point at the spec, not the code. Not converged, or findings
that say the spec is wrong: stop, show them, back to Phase 2.

`state.md`: `phase: 6`.
