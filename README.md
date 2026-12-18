# claude-skills

Skills for [Claude Code](https://claude.com/claude-code).

## jira-to-pr

Takes one Jira ticket to one reviewed pull request:

- **Phase 0, intake**: checks the assignee, status and existing work, and
  which asks the code already covers.
- **Phase 1, sizing gate**: proposes sub-tasks if the ticket is too big;
  then assigns the ticket to you, moves it to In Progress and creates a git
  worktree.
- **Phase 2, grilling**: settles what the code can answer itself and asks
  you the rest, with an observability round when the change touches a
  runtime entry point.
- **Phase 3, plan** and **Phase 4, TDD implementation**, one commit per task.
- **Phase 5, local verification**: the exact CI chain, the relevant parts
  of suites CI only runs after merge (e2e, nightly), the LLM eval sets the
  change can reach (branch against the default branch), and proof that the
  agreed metrics, logs and audit events appear.
- **Phase 6, local review loop** before any push: `code-review` for bugs and
  a structure reviewer, each in a subagent, plus the CodeRabbit CLI if you
  use it.
- **Phase 7, demo**: a short captioned video of the change (recorded with
  the demo skill you configure) or a page of screenshots, when the change
  is visible to a user.
- **Phase 8, pull request** from the repo's template, ready for review, with
  a rollout and verification plan.
- **Phase 9, hand-off**: moves the ticket to review (with your yes); then
  review comments and failing CI are handled in the same session, or by
  running `/jira-to-pr ABC-1234` again later.
- **Phase 10, retrospective**: lists what you had to answer or correct
  during the run and proposes changes to the skill or its config, so the
  next run asks less.

`SKILL.md` is the workflow; each phase's steps are in `phases/`. Answers you
always give the same way (demo theme, where eval datasets come from) go
under `defaults` in `config.md` and are no longer asked.

Along the way it checks every new dependency against its registry, keeps
refactors and behavior changes in separate commits, updates docs when usage
changes, and warns when the PR grows too big to review well.

After the PR merges and is deployed, run `/jira-to-pr ABC-1234` again: it
checks the rollout signals and offers to clean up the worktree and branch.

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
mkdir -p ~/.claude/skills
git clone https://github.com/romrak/claude-skills.git
ln -s "$PWD/claude-skills/skills/jira-to-pr" ~/.claude/skills/jira-to-pr
cp claude-skills/skills/jira-to-pr/config.example.md claude-skills/skills/jira-to-pr/config.md
```

Then edit `config.md`: folders, Jira status names, reviewer, PR template,
defaults, demo, and each repository's checkout path, CI command, commit
rules and LLM eval suites.
`config.md` is git-ignored.

### Dependencies

The skill checks these before it starts and names whatever is missing.

| Needed for | What | Install |
|---|---|---|
| Jira | Atlassian MCP server: `getJiraIssue`, `atlassianUserInfo`, `editJiraIssue`, `transitionJiraIssue` and its transitions lookup | Connect Atlassian in Claude Code |
| GitHub | `gh` CLI, signed in | [cli.github.com](https://cli.github.com) |
| Grilling (Phase 2) | `grilling`, `domain-modeling` from [mattpocock/skills](https://github.com/mattpocock/skills) | see below |
| Planning (Phase 3) | `superpowers:writing-plans` from [superpowers](https://github.com/obra/superpowers) | `/plugin install superpowers@claude-plugins-official` |
| Bug review (Phase 6) | `code-review` | built into recent Claude Code |
| Structure review (Phase 6) | `thermo-nuclear-code-quality-review` from [cursor/plugins](https://github.com/cursor/plugins/tree/main/thermos/skills/thermo-nuclear-code-quality-review), or any reviewer set in `config.md` | see below |
| Second opinion (optional) | [CodeRabbit CLI](https://www.coderabbit.ai/cli), signed in; set `coderabbit: on` | see link |
| Frontend guidance (optional) | any UI-text, accessibility or design skills you list under `frontend.skills`, by stage | yours; skipped when none |
| LLM evals (optional) | what your eval suite needs locally (a running stack, model keys, a browser session for datasets), set per repo under `evals` | yours; no eval step when none |
| Demo (optional) | a screen-recording skill, set as `demo.skill` | yours; no demo when empty |
| Nice to have | `run` skill, Explore agent | built into recent Claude Code; the skill works without them |

Skills distributed as plain folders:

```bash
git clone --depth 1 https://github.com/mattpocock/skills.git /tmp/mp-skills
cp -r /tmp/mp-skills/skills/productivity/grilling ~/.claude/skills/
cp -r /tmp/mp-skills/skills/engineering/domain-modeling ~/.claude/skills/

git clone --depth 1 https://github.com/cursor/plugins.git /tmp/cursor-plugins
cp -r /tmp/cursor-plugins/thermos/skills/thermo-nuclear-code-quality-review ~/.claude/skills/
```

### Progress band (optional)

[`mods/jira-to-pr-progress`](mods/jira-to-pr-progress) draws the run above the
prompt: the phases in one row, the loops between them, the current phase
animated, and links to the ticket and the PR. It turns on when `/jira-to-pr`
runs; the desktop app draws it, a terminal shows its text line. Commands and
details are in its README. Install it once:

```
/plugin install jira-to-pr-progress --marketplace romrak/claude-skills
```

## License

MIT
