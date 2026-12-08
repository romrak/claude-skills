# Running review and guidance skills

Read this in Phase 6, and whenever a configured skill (reviewer or frontend)
has to run.

## How a configured skill runs

You, not a subagent, decide the mode, because a skill marked
`disable-model-invocation: true` is invisible to a subagent and would look
missing:

- The entry has a `path` and the file exists: read that file and follow it.
- Otherwise: call the skill by name with the Skill tool.
- Neither works: skip it and name it in the hand-off.

**Consult** (frontend skills at stage `grilling` or `implement`) means: run
the skill in this session as above and apply its guidance to the task at
hand. Questions it wants to ask:
- `grilling` stage: fold them into the current grilling round (never a
  separate stop).
- `implement` stage, before RED: answer them from the spec and the code;
  what only the user can decide goes into one combined question for the
  task, not one stop per skill.

## Review subagent prompt

Each reviewer in Phase 6 runs in its own general-purpose subagent. Every
prompt says:

- Target: worktree `<path>`, diff `git diff origin/<default>...HEAD`, spec
  `$NOTES/spec.md` as the claimed scope. There is no PR.
- How to run its skill (mode from above), plus the entry's `prompt_extra`,
  verbatim.
- Re-verify every lead against the code at `HEAD`.
- Anything that runs code (tests, scripts) runs only in a throwaway
  `git worktree add --detach <tmp> HEAD`, removed afterwards. It cannot ask
  the user, so otherwise it skips and says so.
- Do everything inline; spawn no agents. Agents spawned by a subagent are not
  wired back to it, so their findings would be lost.
- Report findings only, as file:line, severity, why, fix. Edit nothing, post
  nothing.
