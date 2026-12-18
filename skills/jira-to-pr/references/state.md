# state.md

`$NOTES/state.md` is the resume point. Rewrite it after every phase and, in
Phase 4, after every task commit. Exactly these keys:

```
phase: 0-10 | done       # last phase finished; set it only when a phase ends
repo: <owner>/<name>
checkout: <path>         # the repo's main checkout
worktree: <path> | none
branch: <name> | none
jira: live | pasted      # pasted = Jira was unreachable
jira_url: <the ticket's browse URL> | none
claim: done | pending | manual
claimed_from: <assignee>, <status>   # before Start work, for undo
size_override: none | one-pr (<accepted signals>)   # user kept one PR
last_task: <n> | none
last_sha: <sha> | none
pr: <url> | none
restore: <list> | none   # local state to put back (swapped images, test data)
snapshots: <list: path + restore command> | none   # data loss only
open_questions: <list> | none
progress: none | <step> <done>/<total>, ETA <hh:mm>   # a long step while it runs
gate: none | <what the user must answer>   # set before every question to the user (gates, triage, scope), none once answered
```

`phase` counts finished phases: a phase that is still running, or waiting on the user, keeps
the previous number. Going back (spec wrong to Phase 2, PR comments to Phase 5): set `phase`
to the target phase minus one, so it names what is finished again. A question without `gate` set does not show as waiting in the progress band.

`phase`, `pr`, `jira_url`, `gate` and `progress` are also read by the optional progress band
(`mods/jira-to-pr-progress` in the skill's repository): keep their format.

Other files in `$NOTES`: `spec.md`, `plan.md`, `evals.md` (eval results),
`demo/` (scenes and video), `retro.md`.
