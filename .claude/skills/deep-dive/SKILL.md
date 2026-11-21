---
name: deep-dive
description: Run the full parallel researcher -> adversarial verifier -> synthesizer pipeline on any complex topic or build request.
argument-hint: <topic or build request>
---

# /deep-dive

Run the full pipeline on: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask for the topic in one short line and stop.

You (the main session) orchestrate every step — subagents cannot spawn subagents.

## Step 0 — Context
- Read `memory/profile.md` for hardware, OS, and preferences that constrain the answer.
- Note today's date for the output filename.

## Step 1 — Decompose (no tool calls yet)
- Split the topic into **2–4 non-overlapping tracks** (one domain / tool / option each).
- Post the track list to chat in one line per track.

## Step 2 — Parallel research
- In **one message**, spawn one `researcher` Agent call per track (parallel, never sequential).
- Each brief contains: track scope, out-of-scope (the other tracks), relevant profile
  constraints, and the required output format (findings, exact commands, caveats, inline URLs).

## Step 3 — Adversarial gate
- Send **all** researcher briefs, combined, to `verifier`.
- On `VERDICT: FAIL`: apply each correction; if a fact needs re-sourcing, dispatch a targeted
  `researcher`; then re-run `verifier`. Max 2 loops. Anything still unresolved is carried
  forward only as `⚠️ UNVERIFIED`.

## Step 4 — Synthesize
- Send the verified findings + the final audit to `synthesizer`.
- It writes `outputs/YYYY-MM-DD-<slug>.md` (spec, comparison tables, idempotent prompts/scripts
  with backups, safety guards, and an end-to-end verification checklist).

## Step 5 — Build (only if the request asks for working code/config)
- Dispatch `builder` with the synthesized spec, target paths, and acceptance tests.
- Report only checks it actually ran.

## Step 6 — Reply (phone-sized)
1. **Verdict** — one bold sentence.
2. **3–5 bullets** — key takeaways/caveats, each with a clickable source link.
3. **Saved:** `outputs/<file>.md`
4. One line: verifier result (e.g. `Verifier: PASS after 1 fix loop`).

Then commit the new output file (and any `memory/profile.md` update) with a `docs:` commit.
