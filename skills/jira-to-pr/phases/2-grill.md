# Phase 2: grill against the code

Goal: a spec the user approved, with every decision and its why.

Call the Skill tool for `grilling` and `domain-modeling`. Overrides:

- Grilling's closing "shared understanding?" confirmation is the spec gate
  below; do not ask it separately.
- Settle code-answerable facts yourself (inline or the fact-finding agent
  grilling uses); record them in the spec as "decided from code: …".
  Production numbers (latencies, volumes, error rates) are facts too: look
  them up with `<config: observability.tools>` (or whatever logs and metrics
  tools this session has) before asking, and put the
  numbers in the question. Proposing a new limit (a timeout, a size cap):
  first find where the existing ones come from (proxies, callers, other
  services) and what production really uses; a value that ignores them
  comes back as rework.
- A question whose answer is in `<config: defaults>` is not asked: record the
  default in the spec as "decided by default: …". The spec gate shows them,
  so the user can still override one.
- Put every remaining decision to the user as grilling's numbered Q with a
  recommended answer. Turn this checklist into Qs where the code does not
  settle it: consumers (read the consumer, not only the producer), backward
  compatibility, feature flag, migration and rollback, authorization and data
  egress, performance limits, and **rollout**: how it reaches production
  (flag, staged or canary rollout), what proves it healthy there, and how to
  roll back.
- A new config value next to an existing one with a similar name (two
  timeouts, two limits): ask whether one value can serve both before adding
  it. Two near-identical knobs confuse operators.
- **Docs**: if the change alters how anyone builds, uses, configures or
  releases this code, an acceptance criterion names the docs to update
  (README, API reference, changelog); removed code takes its docs with it.
- **Frontend**: the change touches UI (`<config: frontend.paths>`, or judge
  from the files) and `<config: frontend.skills>` has `grilling`-stage
  skills: read `../references/running-configured-skills.md` first, then
  consult them. Their questions join the current round. None configured:
  skip.
- **Observability: decide whether it needs a round, and say so.**
  - The change adds or changes a runtime entry point (endpoint, consumer,
    scheduled job, LLM call, outbound client): run the round in
    `../references/observability.md`.
  - It clearly does not (a pure library, CLI or copy fix): write "no
    observability round: <reason>" in the spec; the spec gate shows it.
  - Unsure: ask the user, as a question in the current round.
- **LLM evals: always check, never skip silently.** Match the files the
  change will touch against `<config: repos.<owner>/<name>.evals>` (see
  `../references/llm-evals.md`, "Selecting"). Each matching eval set becomes
  an acceptance criterion `EVAL-n` ("<set> passes per the suite's `pass`"), with the context it needs (feature flags,
  agent, memory, documents) when the change behaves differently with it.
  No match: write "no eval: <reason>" in the spec. The repo has no `evals`
  entry: the opening section of `../references/llm-evals.md` says how to
  find its eval job; do that before writing "no eval".
- **Demo**: the change is user-visible (UI, or an API a person calls) and
  `<config: demo.skill>` is not empty: an acceptance criterion `DEMO` names what the demo
  shows, in 2-4 scenes. Otherwise "no demo: <reason>".
- Bug: the agreed root cause and repro steps.
- **At most 3 rounds.** Questions still open after round 3 go into the spec
  under "Open questions" with your recommended answers, and the spec gate
  waits until the user answers them or says "take the recommendations".
  Grilling that needs more rounds usually means the ticket needs a split or a
  talk with its owner, not more questions.
- **Glossary and ADR**: do not write them during grilling (domain-modeling
  says to update `GLOSSARY.md` in the moment; here that would dirty the
  worktree and break prove-red's clean diff). Collect term changes in the
  spec under "Glossary", only if the repo already has a `GLOSSARY.md`. An ADR
  only when domain-modeling's three conditions hold. Each becomes its own
  plan task.

## Gate

Write `$NOTES/spec.md`: acceptance criteria as checkable statements
(including `OBS-n`, `EVAL-n`, `DEMO` and docs), decisions with their why
(defaults marked as such), rollout (how it ships, health signal, rollback),
open questions, glossary changes, out-of-scope list. Run the re-score
(`1-sizing.md`). One gate, answered per item: (1) the spec, (2) the decisions
as a Jira comment, with its exact text (not when `jira: pasted`). A bare "go"
approves the spec only.

A decision that changes later (in review, or after new data): update the
spec and offer (gated) to edit the Jira decisions comment, so the ticket
never states a dropped decision.

`state.md`: `phase: 2`.
