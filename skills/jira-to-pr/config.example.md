# jira-to-pr configuration

Copy this file to `config.md` in the same folder and fill it in. `config.md`
is git-ignored, so your organization's names stay local.

## Placeholders

| Placeholder | Meaning |
|---|---|
| `<KEY>` | Ticket key as in Jira, e.g. `ABC-123` |
| `<key>` | The same, lowercase: `abc-123` |
| `<user>` | Your GitHub login (`gh api user -q .login`) |
| `<slug>` | Kebab-case summary of the ticket, at most 5 words |
| `<repo>` | Repository name without the owner, e.g. `backend` |

## Settings

```yaml
# Spec, plan and state per ticket. Outside any repo, outside ~/.claude.
notes_dir: ~/.jira-to-pr

# Where the ticket's worktree goes, and the branch name.
worktree_dir: ~/code/<repo>-worktrees/<key>
branch: <user>/<key>-<slug>

# Jira status names in your workflow. A status in none of the lists:
# the skill asks.
jira:
  start: [New, To Do, Open]          # moved to in_progress by "Start work"
  in_progress: In Progress
  stop: [In Review, Done, Closed]    # the skill stops

# Structure reviewer, run in Phase 6 next to the built-in `code-review`
# (which looks for bugs). Install: see the README.
reviewer:
  skill: thermo-nuclear-code-quality-review
  # For a user-invoke-only skill (disable-model-invocation: true): its
  # SKILL.md, which the review subagent reads and follows. Leave empty for a
  # skill the model can call by name.
  path: ~/.claude/skills/thermo-nuclear-code-quality-review/SKILL.md
  # Extra lines for the reviewer prompt. Usually empty.
  prompt_extra: ""

# Run the CodeRabbit CLI as a third reviewer in Phase 6.
coderabbit: off

# Signals the observability round looks for, and when an audit event is
# always required. Adjust to your stack.
observability:
  signals: [metrics, logs with trace id, spans around outbound calls, audit events]
  audit_required_for: []             # e.g. [data export, download]

# Warn before pushing when the diff (tests, generated files and pure
# deletions excluded) is larger than this. A warning, not a block.
diff_warn_lines: 400

# Frontend guidance. When a change touches UI, these skills are consulted at
# the named stage: grilling (questions), implement, review. Leave skills
# empty to skip. paths is optional; without it the agent judges from files.
frontend:
  paths: []                          # e.g. ["src/ui/**", "**/*.tsx"]
  skills: []
  # - {skill: my-ui-text-skill, stage: implement}
  # - {skill: my-a11y-review-skill, stage: review}

# PR body when the repo has no pull request template. A "Rollout &
# verification" part is always added.
pr_template: |
  **<What the PR does, in one sentence.>** <Scope caveat.>

  <Ticket: KEY>

  ## What this implements
  <What a reviewer needs and won't find in the diff.>

  ## Decisions
  1. <The choice, stated as a claim.>
     <Why, and what it costs.>

# Per repository. Key = <owner>/<name>.
repos:
  example-org/backend:
    path: ~/code/backend                 # main checkout
    ci: make build && make test          # the full CI chain, not a subset
    commit: "Conventional Commits"
    mutation: ""                         # optional, e.g. "mutmut run --paths-to-mutate <changed files>"
  example-org/web-app:
    path: ~/code/web-app
    ci: npm run validate
    commit: "Subject ≤50 chars; no trailers"
```
