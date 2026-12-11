# Phase 10: retrospective (improve this skill)

Goal: the next run asks less and repeats no mistake from this one.

Run it after the hand-off gate (Phase 9 step 4), and again after any later
session on the same ticket that needed the user's corrections (review
comments, CI). It costs a few minutes; skip it only when the user says so.

1. **Collect**: start from `$NOTES/retro.md`'s running log (hard rule in
   `SKILL.md`), then add what the session shows (and `$NOTES`, for a resumed
   ticket):
   - **Inputs**: every question the user answered, with your recommendation
     and their answer. Accepted unchanged, twice or more across runs, or
     obvious from the user's setup: a default candidate.
   - **Corrections**: every time the user redirected, narrowed or overrode
     you ("not all evals, just the affected ones", "the title should say
     X"). Each one is a gap in the skill or in its config.
   - **Friction**: tool calls that failed and how you got past them, work
     redone, a state you broke and had to restore, a question you asked that
     the code or a tool could have answered.
   Long session: give a subagent the transcript (the newest `.jsonl` in
   `~/.claude/projects/<the working directory, with / replaced by ->/` that
   mentions `<KEY>`) and ask for these three lists; do not read the whole
   file yourself.
2. **Classify** each item:
   | Kind | Goes to |
   |---|---|
   | A value specific to the user, org or repo (a theme, a dataset source, a command) | `config.md` (`defaults`, or the repo entry) |
   | A workflow gap that any user would hit | the phase file it belongs in, or `SKILL.md` if it is a rule for every phase |
   | A fact about a tool or codebase, not about this workflow | the user's memory, not the skill |
   | A one-off | dropped |
3. **Draft** at most 7 changes, ranked by how much they would have saved in
   this run. Each: the file, the exact new or changed text, and the run
   event that motivates it. Prefer tightening an existing line to adding one;
   a skill that only grows gets slower to follow.
4. **Leak check**: the skill folder may be public. Names of the user's
   organization, internal tools, tickets and repos go only into `config.md`
   (git-ignored). Scan the drafted generic text for them before showing it.
5. **Gate**: show the top 3 with one line each and ask "apply these / see
   all / skip"; the user picks per item. Apply the picked
   ones in the skill's own folder (`cd -P` on the skill path resolves a
   symlinked install). If that folder is a git repo: one commit for the
   retro, and the push is its own gated step.
6. Append the list, with what was picked, to `$NOTES/retro.md`, so a later
   retro sees what was already proposed and declined.

`state.md`: `phase: 10`.
