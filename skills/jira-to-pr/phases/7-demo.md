# Phase 7: demo

Goal: a short video that shows reviewers the change working, recorded on the
reviewed code.

Runs when the spec has `DEMO`. `DEMO (no video)`: follow "No video" below
instead of steps 1-8. "No demo: <reason>" (written in Phase 2): go to Phase 8.

**No video** (`DEMO (no video)` in the spec): write the demo as one Markdown
page in `$NOTES/demo/demo.md`: the request, baseline vs branch excerpts of the
same input, and the eval table. After the PR opens, publish it as a pull
request artifact: `gh pr-artifact publish <PR URL> --name <KEY>-demo
--body-file "$NOTES/demo/demo.md"` (extension `github/gh-pr-artifact`; the user
enables the Pull Request Artifacts preview on their account first). The command
is part of the PR gate (`8-pr.md` step 5). Not available: put the page under a
"Demo" heading in the PR body instead. Either way, show the page and wait for
the user's ok or corrections (as step 7) before Phase 8. When later numbers change what it shows,
re-publish under the same name, in the push gate.

1. **Brief, from config, not questions**: skill `<config: demo.skill>`,
   theme `<config: demo.theme>`, length `<config: demo.length>`, app URL
   `<config: demo.base_url>`. The demo skill asks for any of them: answer
   from config. Show the brief (scenes from `DEMO`, theme, length) in one
   line and go on; the user overrides it if they want.
2. **Stack**: the local app runs the branch's code (hard rule "Shared local
   state", `SKILL.md`).
3. **Data**: demo objects get ids of your own (ticket key prefix). Never
   delete-then-create an id that may already exist: it exists and is not
   yours, pick another id.
4. **Nothing in the UI shows the change** (a new API field, a backend-only
   option): build a throwaway page in `$NOTES/demo/`, never in the repo,
   with a small local proxy that adds the auth header, so no token appears
   on screen. Use buttons, not native `<select>`: recorders cannot drive
   native dropdowns. Cap tall panels so zoomed scenes stay readable.
5. **Scenes**: each scene shows one acceptance criterion; captions state
   what is deterministic (an id, a field, a status code), not model wording
   that changes between runs.
6. Record with the demo skill (run mode: `../references/running-configured-skills.md`).
   Check every scene in the result (contact sheet or frames) before showing
   it. Send the video to the user.
7. **Gate**: wait for the user's ok or their re-record notes before Phase 8.
8. **Re-record** when a later change (review fix, comment) alters anything a
   scene shows: response fields, error codes, captions. Say so in the gate
   that pushes the change.

The video goes into the PR by hand (`8-pr.md` step 3): the user attaches it.
