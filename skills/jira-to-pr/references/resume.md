# Resume

Read this when `$NOTES/state.md` already exists: the ticket was started in an
earlier session. Read `state.md`, `spec.md` and `plan.md` first; a new
session has no other context.

1. **`phase: done`**: `gh pr view <pr> --json state`.
   - MERGED: ask whether the change is deployed. Yes: run the post-merge
     check (SKILL.md, Phase 8). Then offer the cleanup. Stop.
   - Still open: say the PR is waiting for review and end with the
     `/steward` line (SKILL.md, Phase 8). Stop.
   - Closed without merge: report it and stop.
2. `git -C <checkout> fetch origin`. `worktree: none` (Underspecified ticket
   before "Start work"): skip steps 4 and 5 and keep reading code from the
   checkout. Otherwise check the worktree and branch exist.
3. Re-run Phase 0 steps 1, 3, 4 and 5 **read-only**. Someone else took the
   ticket, it moved to a status you did not set, or someone else opened a
   PR: report and ask before going on.
4. `git -C <worktree> status --porcelain`. Not empty: show the diff and ask
   keep / re-check / discard. A session can die mid prove-red, leaving a
   deliberately broken line. Discard only on the user's yes.
5. Mid-Phase 4: `git -C <worktree> merge-base --is-ancestor <last_sha> HEAD`
   must succeed; continue at task `last_task + 1`. Fails: show `git log` and
   ask.
6. Tell the user "resuming <KEY> after Phase <phase>" and continue.
