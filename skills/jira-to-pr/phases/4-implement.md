# Phase 4: implement (one task at a time)

Goal: one green commit per plan task, each test proven able to fail.

Each task ends in its own commit before the next starts: that commit is both
the resume point and the unit reviewers read.

**Behavior task:**
1. **RED**: write the test, run it, see it fail for the right reason.
2. **GREEN**: minimum code to pass. Refactor within the task's scope.
3. **Prove red** for every new test that guards behavior: break the guarded
   line, watch the test fail, and restore it immediately, before anything
   else; `git diff` clean. A test that cannot fail guards nothing. Check that
   the run really collected the test: "0 tests ran" proves nothing. A common
   cause in zsh: arguments stored in one variable reach the test runner as a
   single argument; use an array or a function.
4. Commit only after the task's tests and the formatter on the touched
   files pass, chained with `&&` so a failure stops the commit; then
   `state.md`: `last_task`, `last_sha`.

**Refactor task:** run the existing tests (green), make the change without
touching test files, run them again (green), commit, update `state.md`. No
RED or prove-red: unchanged behavior has nothing new to fail.

**Other tasks:** config, deployment values, generated clients and copy get a
verification step instead (render the template, run the generator, diff the
output). Say which each task got.

A dependency not listed in the plan turns out to be needed: stop and get a
yes for it (with its registry evidence) before adding it; add it to the plan.

Frontend tasks with `implement`-stage skills in `<config: frontend.skills>`:
read `../references/running-configured-skills.md` first, then consult them
before RED. None configured: skip.

Bug with no failing test after 2 honest attempts (needs a database, other
services, production data): stop and ask. Log or trace evidence plus a
narrower unit test is an acceptable substitute only with the user's yes.

`state.md`: `phase: 4` after the last task.
