# Resume

Read this when `$NOTES/state.md` already exists: the ticket was started in an
earlier session. Read `state.md` (keys: `references/state.md`), `spec.md`
and `plan.md` first; a new session has no other context. A `state.md` from
before the demo phase existed numbers the phases 0-8: its `7` is today's 8
(PR open) and its `done` is today's 9 (handed off, not merged). Set
`progress: none`, and re-estimate a long step before restarting it.

Name the session after the ticket (Phase 1 "Start work" step 3), whatever
`worktree` is.

`worktree` is set and exists: enter it first (Phase 1 step 2, "Enter the
worktree"), so every path below, review fixes included, runs there.

`restore` is not `none`: first tell the user what is still swapped or seeded
on the local stack, and how to put it back.

1. **`pr` is set** (phase 8 or later, even if the session ended at the
   Phase 9 gate): `gh pr view <pr> --json state`.
   - MERGED: ask whether the change is deployed. Yes: run the post-merge
     check (`phases/9-handoff.md`, "After merge"). Then offer the cleanup,
     and Phase 10 if the user corrected you in this session. Stop.
   - Still open: `phase` below 10: finish what is left of Phase 9 (its
     gate) and Phase 10 first. Then read the PR's new review comments and
     its CI (`phases/9-handoff.md`, "Review comments" and "Failing CI"):
     handle them (then Phase 10 if the user corrected you), or say the PR
     is waiting for review and end with the Phase 9 step 5 line. Stop.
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
6. Tell the user "resuming <KEY> after Phase <phase>", read
   `phases/<phase + 1>-*.md` and continue there.
