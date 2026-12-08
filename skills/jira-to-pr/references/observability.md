# Observability round

Read this in Phase 2 when the change adds or changes a runtime entry point
(endpoint, consumer, scheduled job, LLM call, outbound client), and again in
Phase 5 for the evidence step.

## In grilling (Phase 2)

1. List each new or changed entry point and its nearest *sibling* already in
   the repo. Record what the sibling emits, from
   `<config: observability.signals>`.
2. Ask, as one block in the current grilling round, each with a recommended
   answer:
   1. **Parity**: emit the same signals as the sibling? (default yes)
   2. **Detection**: which signal tells on-call this is broken, and on which
      dashboard or alert? None exists: add it here, or a follow-up?
   3. **Cardinality and data**: which labels and log fields; no secrets or
      personal data in them.
   4. **Audit**: does this move data out? Then is an audit event needed?
      `<config: observability.audit_required_for>` lists the cases where the
      answer is always yes.
3. Answers become acceptance criteria named `OBS-n` in the spec. A
   deliberate "no signal" is a decision with its why, never a silent gap.

Bug that ran through an entry point: also ask whether an existing signal
would have caught it; if not, propose an `OBS-n` that would.

## Evidence (Phase 5)

Exercise each entry point once on success and once on failure, then show
each `OBS-n` signal really appears: the metric in the service's metrics
endpoint, the log line with trace id, the audit event, the trace. Stack not
runnable locally: the `OBS-n` test from Phase 4 is the evidence; say so.
No test seam either: mark the criterion "unverified locally" in the hand-off
table and in the PR's Rollout & verification part, so the post-merge check
looks at it first.
