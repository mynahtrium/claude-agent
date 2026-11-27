# fleet-sidebar

A Claude Code mod that shows the workers of a `tmux-fleet` run (tmux session `fleet`) in a sidebar
beside the boss chat: every agent by its job name, what it is doing right now (live spinner line,
the question it is asking, or its last action), and who needs you. Answer permission prompts with a
click or a digit, message agents that wait for input, peek at their last lines, or use
`/fleet-say <agent> <message>` from the prompt — no `tmux attach` needed. A row above the prompt and
a status-line summary flag agents that need you. Requires the `tmux-fleet` skill (its `fleet-status`
script in `~/.claude/skills/tmux-fleet/`), `tmux` and `jq`. Open it any time with `/fleet`.

## Install

```
/plugin install fleet-sidebar --marketplace mynahtrium/claude-agent
```

Also copy the `tmux-fleet` skill (`.claude/skills/tmux-fleet/` in this repo) to `~/.claude/skills/tmux-fleet/`.
