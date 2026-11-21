---
name: scientific-skills
description: Look up and apply one of 177 scientific/bioinformatics/chemistry/data-analysis skills (databases, packages, lab and ML workflows) from the vendored K-Dense library. Use for research-science, bio/chem, statistics or scientific-Python tasks.
---

# Scientific agent skills library (K-Dense-AI/scientific-agent-skills @ ec59a29)

177 skills live in `.claude/library/scientific/skills/<name>/` (not auto-loaded, to keep
context small). MIT licensed.

## How to use
1. Search the index: `grep -i "<keyword>" .claude/library/scientific/INDEX.txt` (format: `name | description`).
2. Read `.claude/library/scientific/skills/<name>/SKILL.md`; open `references/`, `assets/`, `scripts/` only when the skill points to them.
3. Follow it, pinning package versions; cite primary sources.

## Rules
- Library scripts are reference material: read before running; install deps in a venv/uv env, pinned.
- Some skills call external APIs/databases: only send data the user has approved sending.
