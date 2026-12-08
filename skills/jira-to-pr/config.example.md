# jira-to-pr configuration

Copy this file to `config.md` in the same folder and fill it in. `config.md`
is git-ignored, so your organization's names stay local.

```yaml
# Spec, plan and state per ticket. Outside any repo, outside ~/.claude.
notes_dir: ~/.jira-to-pr

# Where the ticket's worktree goes, and the branch name.
# Placeholders: <repo>, <key> (lowercase ticket key), <slug>, <user>.
worktree_dir: ~/code/<repo>-worktrees/<key>
branch: <user>/<key>-<slug>

# Jira status names in your workflow.
jira:
  start: [New, To Do, Open]          # moved to in_progress by "Start work"
  in_progress: In Progress
  stop: [In Review, Done, Closed]    # and anything later: the skill stops

# Local reviewer run in Phase 6 (in a subagent, before any push).
reviewer:
  skill: thermo-nuclear-code-quality-review
  # Needed when the skill is user-invoke-only (disable-model-invocation):
  # the subagent reads this file and follows it.
  path: ~/.claude/skills/thermo-nuclear-code-quality-review/SKILL.md
  # Extra lines for the reviewer prompt, e.g. how to review a local branch
  # with a skill that expects a PR. Leave empty if not needed.
  prompt_extra: ""

# Run the CodeRabbit CLI as a second reviewer in Phase 6.
coderabbit: on

# Per-repository settings. Key = <owner>/<name>.
repos:
  example-org/backend:
    ci: make build && make test
    commit: "Conventional Commits; Co-Authored-By trailer allowed"
  example-org/web-app:
    ci: npm run validate
    commit: "Subject ≤50 chars; no trailers"
```
