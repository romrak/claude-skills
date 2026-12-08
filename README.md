# claude-skills

Skills for [Claude Code](https://claude.com/claude-code).

## jira-to-pr

Takes one Jira ticket to one reviewed pull request:

1. **Intake**: checks the assignee, status and existing work.
2. **Sizing gate**: proposes sub-tasks if the ticket is too big.
3. **Start work**: assigns the ticket to you, moves it to In Progress and
   creates a git worktree.
4. **Grilling**: settles what the code can answer itself and asks you the
   rest, including a dedicated observability round.
5. **Plan**, then **TDD implementation**, one commit per task.
6. **Local verification**: the exact CI chain, plus proof that the agreed
   metrics, logs and audit events appear.
7. **Local review loop** before any push: a reviewer skill in a subagent,
   plus the CodeRabbit CLI if you use it.
8. **Pull request**, ready for review.

Every write to Jira or GitHub waits for your explicit go-ahead. The only
exception is claiming the ticket when you start work. Progress is kept in a
`state.md` per ticket, so a later session can resume where the last one
stopped.

Run it with:

```
/jira-to-pr ABC-1234
```

### Install

```bash
git clone https://github.com/<you>/claude-skills.git
ln -s "$PWD/claude-skills/skills/jira-to-pr" ~/.claude/skills/jira-to-pr
cp claude-skills/skills/jira-to-pr/config.example.md claude-skills/skills/jira-to-pr/config.md
```

Then edit `config.md`: notes folder, worktree folder, Jira status names, the
reviewer skill, and the CI command and commit rules for each repository.
`config.md` is git-ignored.

### Dependencies

| Needed for | What |
|---|---|
| Jira | Atlassian MCP server (`getJiraIssue`, `editJiraIssue`, `transitionJiraIssue`) |
| GitHub | `gh` CLI, signed in |
| Grilling (Phase 2) | `grilling` and `domain-modeling` from [mattpocock/skills](https://github.com/mattpocock/skills) |
| Planning (Phase 3) | `superpowers:writing-plans` ([superpowers](https://github.com/obra/superpowers)) |
| Local review (Phase 6) | `thermo-nuclear-code-quality-review` from [cursor/plugins](https://github.com/cursor/plugins/tree/main/thermos/skills/thermo-nuclear-code-quality-review), or any reviewer set in `config.md`; falls back to the built-in `code-review` |
| Second reviewer (optional) | [CodeRabbit CLI](https://www.coderabbit.ai/cli), signed in |

## License

MIT
