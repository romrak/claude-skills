# state.md

`$NOTES/state.md` is the resume point. Rewrite it after every phase and, in
Phase 4, after every task commit. Exactly these keys:

```
phase: 0-10 | done       # last phase finished
repo: <owner>/<name>
checkout: <path>         # the repo's main checkout
worktree: <path> | none
branch: <name> | none
jira: live | pasted      # pasted = Jira was unreachable
claim: done | pending | manual
claimed_from: <assignee>, <status>   # before Start work, for undo
size_override: none | one-pr (<accepted signals>)   # user kept one PR
last_task: <n> | none
last_sha: <sha> | none
pr: <url> | none
restore: <list> | none   # local state to put back (swapped images, test data)
snapshots: <list: path + restore command> | none   # data loss only
open_questions: <list> | none
```

Other files in `$NOTES`: `spec.md`, `plan.md`, `evals.md` (eval results),
`demo/` (scenes and video), `retro.md`.
