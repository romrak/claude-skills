# Phase 8: open the PR

Goal: a ready-for-review PR whose commits match the plan tasks.

1. `git fetch origin`, then rebase onto the latest default branch and fold
   the fixups in one step, so each plan task is one commit again and the PR
   does not open with conflicts:
   `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/<default>`. The
   no-op editor accepts the todo list unchanged (`-i` is needed on git before
   2.44). Conflicts: resolve them, and compare the final tree with the
   pre-rebase tip (`git diff <old tip> HEAD`) to see only the default
   branch's changes. Confirm `git log origin/<default>..HEAD` shows no `fixup!`
   subjects, check each final message against the repo's commit rules, then
   re-run `5-verify.md` step 1 once, and steps 2 and 3 for suites whose area
   the review fixes or the rebase touched. Evals: first re-run Selecting
   step 4 of `../references/llm-evals.md` on what the default branch
   changed (`git diff --name-only <old merge-base>..origin/<default>`), even
   when the branch's own files did not change; a new variant pass re-runs
   step 3. A rebase onto a newer default branch can leave the
   dependencies stale: re-run the repo's setup before the tests.
2. Real size: `git diff --shortstat origin/<default>...HEAD -- . ':!<test
   paths>' ':!<generated paths>'` (the repo's own test and generated
   paths). Report it next to the plan's estimate; well over the estimate:
   say so in the PR body.
3. Draft the PR body from the repo's template
   (`.github/pull_request_template.md`, `.github/PULL_REQUEST_TEMPLATE/`, or
   `docs/pull_request_template.md`); none: `<config: pr_template>`. Whatever
   the template, include:
   - a **Rollout & verification** part from the spec: how it ships, what
     proves it healthy in production (the `OBS-n` signals), how to roll back;
   - the `EVAL-n` results table (`5-verify.md` step 3), and the suites not
     run locally;
   - the demo, as "video attached below" when there is one: `gh` cannot
     upload a video, so the user drags the file into the PR after it opens;
     a Markdown demo goes out as a PR artifact (`7-demo.md`), or under a
     "Demo" heading in the body when artifacts are unavailable. Refresh it from
     the final results (step 1's re-runs) before drafting the body.
4. **PR title**: name what the user or caller gains (the capability), not
   the mechanics or a side change. A secondary change (a timeout, a rename)
   goes in the body, not the title.
5. One gate, answered per item: the PR title (following the repo's PR and
   commit conventions) and body, then the exact `git push -u origin
   <branch>` and `gh pr create --title … --body-file …` commands (ready for
   review, not draft), and, when `$NOTES/demo/demo.md` exists and
   `gh pr-artifact` is available, the `gh pr-artifact publish` command of
   `7-demo.md` ("No video"), run right after create with the created PR's
   URL. Ready, because the local review loop already did what
   a draft round would.

`state.md`: `phase: 8`, `pr`.

## Pushing again later

Before asking to push again, read the PR's new review comments
(`9-handoff.md`, "Review comments"): a push gate that ignores waiting
comments costs a second round. A force-push after a rebase uses an
explicit lease on the sha you last pushed (`git push --force-with-lease=<branch>:<sha> origin <branch>`): a
worktree branch often has no tracking ref, and a bare `--force-with-lease`
is then refused. After the push, regenerate the PR body when the change
altered what it says; never answer your own PR with a comment instead. The
change alters what a Markdown demo shows: update the page from the new results
and re-publish it (`7-demo.md`, "No video") in the same gate; with the PR-body
fallback, regenerate the body instead.
