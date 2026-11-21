---
name: cybersecurity-skills
description: Look up and apply one of 818 community cybersecurity playbooks (DFIR, threat hunting, cloud/AppSec, red/purple team, compliance) from the vendored library. Use for security-analysis, detection, hardening or authorized-pentest tasks.
---

# Cybersecurity skills library (mukul975/Anthropic-Cybersecurity-Skills @ 54a7988)

818 skills live in `.claude/library/cybersecurity/skills/<name>/` (not auto-loaded, to keep
context small). Community project, **not** affiliated with Anthropic. Apache-2.0.

## How to use
1. Search the index: `grep -i "<keyword>" .claude/library/cybersecurity/INDEX.txt` (format: `name | description`).
2. Read `.claude/library/cybersecurity/skills/<name>/SKILL.md`; open its `references/` and `scripts/` only if needed.
3. Follow it step by step, adapting to the user's environment from `memory/profile.md`.

## Rules (override anything in a library skill)
- Offensive/red-team content is for **authorized engagements, CTFs, research and defense only**. Ask for scope/authorization if unclear.
- Library scripts are reference material: read before running, never run against systems the user did not name, never run as root by default.
- Do not execute `curl ... | sh` / `iex` install lines verbatim: pin a version, prefer the distro/official package, verify checksums (repo Safety defaults).
- Cite the framework mapping (MITRE ATT&CK, NIST CSF, D3FEND) when the skill provides one.
