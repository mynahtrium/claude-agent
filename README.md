# claude-hq

Mobile-first multi-agent command center for deep technical research, architecture
planning, and code/prompt generation. Open this repo in a Claude Code cloud session
from the Claude app and just type.

## Quick reference (from your phone)

| You type | What happens |
|----------|--------------|
| A quick question | Direct 2–5 line answer, no agents |
| A multi-domain question / comparison / setup request | Auto-split into 2–4 parallel `researcher` tracks → `verifier` → `synthesizer` |
| `/deep-dive <topic>` | Forces the full pipeline |
| "Build / write a script for …" | `builder` in an isolated worktree, with tests |
| "Remember: my server is …" | Saved to `memory/profile.md` |

Every complex reply = **verdict + 3–5 sourced bullets + path to the full report in `outputs/`**.

## Examples

```
/deep-dive Compare Tailscale vs Headscale vs NetBird for a 3-node homelab on Ubuntu 24.04, then give me an idempotent setup prompt for the winner
```

```
Remember: homelab = 2× Raspberry Pi 5 (8GB, Debian 12) + 1× N100 mini-PC (Ubuntu 24.04)
```

```
What's the flag to make rsync preserve hardlinks?
```

## Layout

```
CLAUDE.md                     orchestration rules (auto-loaded)
.claude/agents/               researcher · verifier · synthesizer · builder
.claude/skills/deep-dive/     /deep-dive skill
outputs/                      saved specs, blueprints, copy-pasteable prompts
memory/profile.md             persistent preferences + hardware profile
```

## Validate

```bash
claude plugin validate .claude/agents
wc -l CLAUDE.md   # must stay < 160
```
