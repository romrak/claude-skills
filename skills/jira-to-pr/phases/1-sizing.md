# Phase 1: sizing gate (before grilling)

Goal: one ticket that fits one reviewable PR, then claim it and create the
worktree.

Read the code the ticket touches (Explore agent, medium breadth), then score:

| Signal | Example |
|---|---|
| (!) Work for more than one role | backend + frontend, or dev + QA |
| (!) More than one repo or deployable | backend service + web app |
| Public contract change with a consumer elsewhere | new API field the frontend reads |
| Schema migration, or feature flag plus rollout | database migration |
| Estimated diff over `<config: diff_warn_lines>` changed lines (tests, generated files and deletions excluded) | |
| More than ~2 focused days | |
| (AC) Acceptance criteria missing or contradictory | "make search better" |

Outcome, told to the user in one line with the signals that fired:
- **Too big**: any (!) signal, or any two signals. Draft sub-tasks: backend,
  frontend, QA separate; producer first, with the contract (field names,
  types, errors) pinned in its text so consumers can start from it. Show the
  text; create only on "create it". The user picks one; restart Phase 0 on
  it. Show the split and the choice in one message: "create these / proceed
  as one PR / stop". One PR: set `size_override: one-pr (<the signals that
  fired>)` and continue as **Fits** (or Underspecified if (AC) also
  fired).
- **Underspecified**: the (AC) signal is the only one that fired. Go to
  Phase 2 from the checkout, without "Start work"; it runs after the re-score
  passes, so a ticket grilling turns into a split is never claimed.
- **Fits**: anything else. "Start work", then Phase 2.

## Start work

1. Jira (skip when `jira: pasted`): record `claimed_from`. Assignee is not the
   user: assign (`editJiraIssue`, assignee = the user's accountId). Status is
   in `<config: jira.start>`: get its transitions and use the one whose
   *target status* is `<config: jira.in_progress>` (`transitionJiraIssue`);
   transition names often differ from status names. Re-fetch and confirm
   both took effect; the assignee field is sometimes silently ignored, so
   report a no-op instead of assuming success.
2. `git -C <checkout> fetch origin && git -C <checkout> worktree add -b
   <config: branch> <config: worktree_dir> origin/<default>`. All later
   phases run there; keep `-C <worktree>` or `cd <worktree>` on every
   command either way (the shell's directory can reset). Run the repo's
   setup (`<config: repos.<owner>/<name>.setup>`, else its documented dev
   setup) once in the worktree. Then enter it:
   - **Enter the worktree**, so the app shows this ticket's branch and
     changed files: when the harness can switch the session and `<checkout>`
     is the session's launch repository (Claude Code: `EnterWorktree` with
     `path:` the worktree's absolute path, as `git worktree list` prints
     it). Already in it: nothing to do. In another worktree: leave that one
     first. Refused or unavailable: stay where you are. Never enter a
     baseline or temporary worktree (Phase 5, evals, reviewers).
   - **Leave the worktree** before removing it, if the session is in it:
     `ExitWorktree` with `action: keep` (it never removes a worktree entered
     by path), then `git -C <checkout> worktree remove <path>`.
3. Name the session after the ticket (`<KEY>: <ticket summary, shortened>`) where the
   harness can rename it, so the ticket is findable among sessions.
4. Write `state.md` (`phase: 1`, `claim`, `worktree`, `branch`,
   `size_override`).

## Re-score after Phase 2

Score the spec once more; scoring only, no second "Start work" if it already
ran. Signals listed in `size_override` were already accepted and do not
count again; only new ones do. Underspecified that now fits: run "Start
work". Too big: stop with the split proposal, never loop. If "Start work"
already ran, offer (gated) to remove the worktree (leave it first, step 2)
and branch and to restore
`claimed_from`.
