# Phase 0: intake

Goal: know the ticket, the repo, and that nobody else owns the work.

Input is a Jira URL or key (`ABC-1234`). None given: ask for it and stop.

1. Fetch the issue (`getJiraIssue`), parent/epic, linked issues, comments.
   Open linked Confluence/Figma only if the ticket depends on them. Jira
   unreachable (connector down or signed out): ask the user to paste the
   ticket text, set `jira: pasted`, skip steps 3-4 and "Start work"'s Jira
   writes (`claim: manual`, listed in the hand-off).
2. Name the repo (`<owner>/<name>`). Its main checkout is
   `<config: repos.<owner>/<name>.path>`; not configured: the current
   directory if its `origin` is that repo, else ask. More than one repo is a
   sizing signal. Read code from the checkout until "Start work": there is no
   branch for this ticket yet, and the checkout stays untouched.
3. **Assignee** (compare with `atlassianUserInfo`'s accountId):
   - Nobody, or the user: fine.
   - Someone else: report who, ask "reassign <KEY> to you?". No: stop.
     Yes: reassigned in "Start work".
4. **Status**:
   - In `<config: jira.start>` or `<config: jira.in_progress>`: fine.
   - In `<config: jira.stop>`: report the status and stop. Work there
     belongs to review or is finished.
   - In none of the lists (Backlog, Blocked, …): report it and ask whether to
     treat it as a start status or stop.
5. **Existing work**: `gh pr list -R <owner>/<name> --search "<KEY>" --state
   all` and `git -C <checkout> branch -a | grep -i "<key>"`. Someone else's PR
   or branch, or already merged: report and stop. Your own branch with no
   `state.md`: ask whether to continue on it or start fresh.
6. **Depends-on**: a blocking ticket or PR it needs (an API it consumes, a
   client library release) not merged/released: report and stop.
7. **Scope check against the code**: the ticket's title and description can
   ask for things that already exist or that belong to another ticket. Before
   sizing, `git -C <checkout> fetch origin` and check each ask against
   `origin/<default>` (a local checkout can be weeks old) and the linked
   tickets; report
   "already done: …" and "elsewhere: …" in one line each. Either is not
   empty: wait for the user to confirm the narrowed scope before sizing.
8. Classify **bug** (needs a reproduction) or **change** (needs acceptance
   criteria). Write `state.md` (`phase: 0`, `jira_url` from the issue).
