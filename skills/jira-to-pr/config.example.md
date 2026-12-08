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
| `<changed files>` | Filled in by the skill: the files the branch changed |
| `<selected tests>` | Filled in by the skill: the tests covering the change |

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
  review: In Review                  # offered (gated) after the PR opens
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

# Size limit in changed lines (tests, generated files and deletions
# excluded). Used by the sizing gate and the plan's estimate: over it, the
# skill proposes a split. A warning, not a block.
diff_warn_lines: 400

# Frontend guidance. When a change touches UI, these skills run at the named
# stage: grilling (their questions join the round), implement, review (in a
# subagent). Leave skills empty to skip. paths is optional; without it the
# agent judges from the changed files. path per skill: only for a
# user-invoke-only skill, pointing at its SKILL.md.
frontend:
  paths: []                          # e.g. ["src/ui/**", "**/*.tsx"]
  skills: []
  # - {skill: my-ui-text-skill, stage: implement}
  # - {skill: my-a11y-review-skill, stage: review, path: ~/.claude/skills/my-a11y-review-skill/SKILL.md}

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
    # Suites CI runs only after merge, nightly or at deploy. Run locally in
    # Phase 5 when `when` matches the changed files.
    extra_tests:
      - name: e2e
        run: "cd tests/e2e && pytest <selected tests>"
        when: ["src/api/**", "tests/e2e/**"]
        needs: "local stack on localhost:8080 (docker compose up)"
    mutation: ""                         # optional, e.g. "mutmut run --paths-to-mutate <changed files>"
  example-org/web-app:
    path: ~/code/web-app
    ci:                                  # per component, when they differ
      api: make test
      ui: npm run validate
    commit: "Subject ≤50 chars; no trailers"
```
