# Resume

Read this when `$NOTES/state.md` already exists: the ticket was started in an
earlier session. Read `state.md`, `spec.md` and `plan.md` first; a new
session has no other context.

1. **`pr` is set** (phase 7 or later, even if the session ended at the
   Phase 8 gate): `gh pr view <pr> --json state`.
   - MERGED: ask whether the change is deployed. Yes: run the post-merge
     check (SKILL.md, Phase 8). Then offer the cleanup. Stop.
   - Still open: if `phase` is not `done`, finish Phase 8 first (its gate,
     then `phase: done`). Then say the PR is waiting for review and end with
     the `/steward` line (SKILL.md, Phase 8). Stop.
   - Closed without merge: report it and stop.
2. `git -C <checkout> fetch origin`. `worktree: none` (Underspecified ticket
   before "Start work"): skip steps 4 and 5 and keep reading code from the
   checkout. Otherwise check the worktree and branch exist.
3. Re-run Phase 0 steps 1, 3, 4 and 5 **read-only** (`jira: pasted`: skip
   steps 1, 3 and 4 and work from `spec.md`; do not ask for the text
   again). Someone else took the ticket, it moved to a status you did not
   set, or someone else opened a PR: report and ask before going on.
4. `git -C <worktree> status --porcelain`. Not empty: show the diff and ask
   keep / re-check / discard. A session can die mid prove-red, leaving a
   deliberately broken line. Discard only on the user's yes.
5. Mid-Phase 4: `git -C <worktree> merge-base --is-ancestor <last_sha> HEAD`
   must succeed. Then `git log --oneline <last_sha>..HEAD`: a session can die
   between a commit and its `state.md` update. Commits there: match them to
   plan tasks, show the match, ask, and update `state.md`. Continue at the
   first task without a commit. The ancestor check fails: show `git log` and
   ask.
6. Tell the user "resuming <KEY> after Phase <phase>" and continue.
