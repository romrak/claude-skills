# jira-to-pr-progress

A band above the prompt that shows where a [`/jira-to-pr`](../../skills/jira-to-pr) run
stands: the eleven phases in one row, the loops between them (each plan task,
PR comments, back to grilling when the spec is wrong), and links to the Jira
ticket and the pull request. Implement, verify and review sit in one build-loop
box (at most three review rounds) that lights up while the run is inside it. Only the current phase and its
loop are animated.

It stays off until `/jira-to-pr` runs in the session, and then follows the
ticket from the skill's arguments, reading `state.md` in the skill's notes
folder (`notes_dir` in `~/.claude/skills/jira-to-pr/config.md`) every few
seconds. `/jira-progress ABC-1234` shows another run, `/jira-progress off`
hides the band, and the band's own `[-]` collapses it.

The Jira link is the run's `jira_url` in `state.md`, else the first
`…atlassian.net/browse/` link in the run's own notes; without one, only the PR
link shows. While `gate` in `state.md` names a question, the current phase (and
the build-loop box) turns blue and the text line reads "waiting for you:
<gate>". While a long step runs, its `progress` line from `state.md` (for
example "evals 12/37, ETA 18:40") follows the phase name. The drawing needs the
Claude Code desktop app; the terminal shows the text line alone.

## Install

At the prompt of a Claude Code session:

```
/plugin install jira-to-pr-progress --marketplace romrak/claude-skills
```
