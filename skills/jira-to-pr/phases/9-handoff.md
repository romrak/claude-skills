# Phase 9: hand-off

Goal: the user knows what shipped, what was skipped, and what is left.

1. Show: PR link, acceptance criteria table with evidence (`OBS-n`,
   `EVAL-n` and `DEMO` included; `DEMO`: the video, the PR-artifact name or the body's Demo section), real vs estimated size, skipped tools,
   suites not run locally, `claim: manual` if Jira was pasted, follow-ups
   list, and local state to restore (a service image swapped for the demo or
   evals, test data created on the local stack), and `snapshots` with their
   size (kept until after merge). Suites recorded "not run
   locally": read their CI result once it finishes and add it.
2. Look up the issue's transitions first: some issue types (sub-tasks) have
   no `<config: jira.review>` status; none: say so and leave the status.
   One gate, answered per item: move the ticket to `<config: jira.review>`
   (the transition whose target status it is) and, unless `<config: jira.links_prs>` is on
   (the tracker links PRs itself), post a Jira comment linking the PR (give
   its text). `jira: pasted`: skip the gate and list
   both as manual steps.
3. `state.md`: `phase: 9`.
4. Run Phase 10 (retrospective) now, while the session still holds the
   whole run.
5. End the run. The last line of your final message is exactly:

   > Next: when the PR has review comments or failing CI, say "address
   > them" here, or run `/jira-to-pr <KEY>` in a new session.

## Review comments

The user asks you to address comments (in this session, or on resume):
1. Read every source with `gh api --paginate`: inline comments
   (`repos/<o>/<r>/pulls/<n>/comments`), review bodies (`…/pulls/<n>/reviews`)
   and conversation comments (`…/issues/<n>/comments`). Bots post in all
   three. Read each body in full, never truncated. Open is every item with no
   reply from you after it: an unresolved inline thread whose last comment is
   not yours (GraphQL `pullRequest.reviewThreads { isResolved
   comments(last: 1) { author { login } } }`, compared with
   `gh api user -q .login`; the REST list has no threads), or a review body or
   conversation comment you have not quoted in a later reply. List the open
   items again right before every push gate and before any status claim
   about the PR (ready, waiting for review, done).
2. Triage each against the code as in Phase 6. Fix as `--fixup` commits with
   prove-red for new tests, run `5-verify.md` step 1, and step 3 when the fix
   touches an eval area. A comment that changes a spec decision: update the
   spec, and offer the Jira comment edit (`2-grill.md`).
3. Check the companion tests the fix affects: a changed error body or
   response field breaks e2e expectations that check bodies strictly; grep
   the post-merge suites for the old value.
4. One gate: the push command (autosquash per `8-pr.md` step 1, then
   "Pushing again later") and each reply's exact text. Replies answer in the thread where
   the comment was posted. A reviewer's question in a review body (a bot's:
   only one you act on) gets a conversation reply that quotes it; the PR
   description may record the decision too, but never instead of the reply.
   The fix changed what the demo shows: re-record or
   re-publish it (`7-demo.md` step 8, "No video").
5. After the push, read the PR's checks once they finish (see "Failing CI").
   Suites recorded "not run locally" (evals included): their CI result is
   the only evidence; report it.
6. The user corrected you in this round: run Phase 10 on this session.

## Failing CI

Read the failing job's log before acting. A failure in an area the diff does
not touch (a flaky LLM eval, an unrelated e2e) is compared with the previous
run of the same check on this branch and on the default branch; flaky: re-run
the failed jobs and say why. A real failure is fixed like a review comment.

## After merge (a later `/jira-to-pr <KEY>` resumes here)

- **Post-merge check**: once the user confirms it is deployed, look at the
  PR's Rollout & verification signals (dashboards, logs, error rates) and
  report healthy or not. A regression means the rollback plan, not a quick
  patch. Automated canary analysis belongs to CI and deploy tooling.
- Offer to delete what the run made for the local stack (images and data
  volumes named with `<key>`, listed in `restore`) and the `snapshots` of
  shared data, and to remove the worktree (Phase 1 step 2, "Leave the
  worktree") and branch (`git -C <checkout> branch -D <branch>`: `-D`
  because a squash-merged branch never counts as merged); keep `$NOTES` as the record of decisions.
- `state.md`: `phase: done`.
