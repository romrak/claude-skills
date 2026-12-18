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
   | A fact about a tool or codebase, not about this workflow | step 2a (knowledge), not the skill |
   | A one-off | dropped |
2a. **Knowledge**: every fact that cost time in this run (a tool's path or
   flag, a command that works, a service quirk) goes, without a gate, where
   the next run reads it when it needs it: the repo's `knowledge` list in
   `config.md` for one repo, the top-level `knowledge` list for facts across
   repos (which repo holds what, where a tool lives); the user's memory for
   this machine. A fact
   every contributor needs: propose a change to the repo's own docs as a
   follow-up. List what you saved in the gate message.
3. **Generalize** each workflow item before drafting. An incident is
   evidence, not the change: ask which part of the workflow let it happen,
   and propose at that level. Every proposal is one of:
   - **Missing step**: the run needed a step no phase has (a demo, an eval
     check, reading review comments before a push).
   - **Better existing step**: a step ran but too late, too weakly or in the
     wrong order (scope checked against a stale checkout, evals not re-run
     after a fix).
   - **General rule**: behavior that holds in every phase (log corrections
     when they happen, never delete shared state you did not create).
   Not a proposal: a rule about one kind of detail, such as one kind of
   config value, limit, error code or tool quirk. Test each draft: would it
   help on a ticket in a different domain, repo and language? No: lift it to
   the step or rule it is an example of; that already exists: drop the
   item (or save the fact per step 2a, if it is one).
4. **Draft** at most 7 changes, ranked by how much they would have saved in
   this run. Each: its kind (missing step, better step, general rule), the
   file, the exact new or changed text, and the run event that motivates it.
   Prefer tightening an existing line to adding one; a skill that only grows
   gets slower to follow.
5. **Leak check**: the skill folder may be public. Names of the user's
   organization, internal tools, tickets and repos go only into `config.md`
   (git-ignored). Scan the drafted generic text for them before showing it.
6. **Gate**: list every drafted change in the message, each with what it is
   (kind, file), why it is there (the run event) and what you suggest (the
   exact text). Then ask which to apply; the user picks per item. Apply the picked
   ones in the skill's own folder (`cd -P` on the skill path resolves a
   symlinked install). If that folder is a git repo: one commit for the
   retro. Before the push gate, review that commit like code, each reviewer
   in its own subagent: a skill review of every changed skill file
   (`<config: retro.skill_review>`; empty: a general-purpose subagent review
   of the changed files against this skill's own rules), and
   `code-review` when it changed code (a mod, a hook, a script). Fix
   blocking findings into the commit; the push gate lists what each review
   found. The push is its own gated step.
7. Append the list, with what was picked, to `$NOTES/retro.md`, so a later
   retro sees what was already proposed and declined.

`state.md`: `phase: 10`.
