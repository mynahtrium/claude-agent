# Vendored skills manifest

Installed 2026-11-21 from GitHub (shallow clones, pinned commit). Only skill folders were
copied — no benchmarks, tests, plugin hooks, settings or MCP configs. Each was scanned with
NVIDIA SkillSpector v2.12.0 (`--no-llm`, static only; per skill folder) and grep-reviewed (hidden Unicode,
remote-exec, obfuscation, network calls in scripts): no malicious content found. Scanner
HIGH hits were false positives (security-guidance prose, config-path docs, SVG label text).
A "SAFE" verdict is not proof of safety; static mode only.

**Scan coverage (be aware):** the 60 auto-loaded skills were all scanned and reviewed.
Science library: 177/177 scanned; scanner rated 35 "DO_NOT_INSTALL" — I reviewed the
CRITICAL ones (API keys read from env and sent only to openrouter.ai / api.parallel.ai, the
providers the scripts exist for) but did not hand-review every flagged skill. Cybersecurity
library: only ~80/818 scanned when committed (scan is slow; the rest only grep-reviewed for
hidden Unicode / remote-exec / obfuscation). Its flags are mostly malware-analysis keywords
(C2, reverse-shell YARA) in defensive docs. It is offensive-security reference material:
treat its scripts as untrusted until read.

| Skill(s) | Upstream @ commit | License | Needs (not installed here) |
|---|---|---|---|
| agentmemory (17 skills + `_shared`) | rohitg00/agentmemory @ 5c9e2e6 | Apache-2.0 | `agentmemory` server on :3111 (npm); hooks NOT enabled |
| OpenViking memory (5) | volcengine/OpenViking `examples/claude-code-memory-plugin` @ 1efb03a | **AGPL-3.0** | OpenViking server + API key; plugin hooks NOT enabled |
| browser-use | browser-use/browser-use `skills/browser-use` @ e682e0d | MIT | `browser-use` CLI (uv/pip) |
| diagram-design | cathrynlavery/diagram-design @ d74d8c2 | MIT | none (writes HTML+SVG) |
| skill-inspector | NVIDIA/SkillSpector `skills/skill-inspector` @ 48e0f94 | Apache-2.0 | `skillspector` CLI, Python 3.12/3.13 |
| ponytail (6) | DietrichGebert/ponytail @ 96608e0 | MIT | none; hooks/"band" NOT enabled |
| graphify | safishamsi/graphify `graphify/skill.md` @ b582ad4 | Apache-2.0 | `uv tool install graphifyy`; sends docs/images to Claude API |
| ui-ux-pro-max | nextlevelbuilder/ui-ux-pro-max-skill `.claude/skills/ui-ux-pro-max` @ f76d165 | MIT | Python 3 (tests removed) |
| agent-skills (24) | addyosmani/agent-skills @ 8c99fa3 | MIT | none; hooks NOT enabled |
| cybersecurity-skills (818, library) | mukul975/Anthropic-Cybersecurity-Skills @ 54a7988 | Apache-2.0 | community project, not Anthropic; authorized use only |
| scientific-skills (177, library) | K-Dense-AI/scientific-agent-skills @ ec59a29 | MIT | per-skill packages |
| awesome-harness-engineering (reading list) | walkinglabs/awesome-harness-engineering @ ae9024f | CC0 | none |

## Not installed
- **RTK** (rtk-ai/rtk @ b8cb151, Apache-2.0): a Rust CLI + PreToolUse hook, not a skill. Its
  installer is `curl | sh`; install a pinned release / `cargo install --locked` and verify with
  `rtk gain`, then `rtk init`. Not wired in because the hook rewrites every Bash command.

## Ambiguous names (picked)
agentmemory = rohitg00 (not webzler/agentMemory, which Tessl/Snyk flags Critical);
awesome-harness-engineering = walkinglabs (others: ai-boost, Picrew); Graphify = safishamsi.

## Update / remove
Re-clone upstream at a new commit, re-scan, replace the folder. Remove = delete the folder.

## pstack (added 2026-11-21)

Source: michael-denyer/pstack-claude @ 97d2ba2 (Claude Code port of Lauren Tan's
[cursor/plugins pstack](https://github.com/cursor/plugins/tree/main/pstack); MIT, plus
Cursor-team-kit/thermos MIT notices in `.claude/pstack/`). Includes
`thermo-nuclear-code-quality-review`, `thermo-nuclear-review`, `thermos`.

- 67 skills -> `.claude/skills/` (entry point: `poteto-mode`; help: `poteto-help`; setup: `setup-pstack`)
- 4 agents -> `.claude/agents/` (`poteto-agent`, `comment-sicko`, `thermo-nuclear-review-subagent`, `thermo-nuclear-code-quality-review-subagent`)
- hooks + `models.json` + licenses -> `.claude/pstack/` (**NOT wired**; reference only)
- Scanned with SkillSpector (static): 59 SAFE, 5 CAUTION, 3 DO_NOT_INSTALL (poteto-mode,
  statechart, reflect) — hits reviewed: git/gh commands in playbooks, config-path docs,
  reflect reading local transcripts (no network). Grep review: no hidden Unicode, no remote-exec.

Local modifications (only these): `recall` renamed `pstack-recall` (collides with agentmemory's
`recall`); `pstack:<name>` namespace refs rewritten to bare `<name>` (no plugin namespace here).
Needs: `bun` for poteto-mode/statechart scripts (`bun install --frozen-lockfile`), `gh` CLI for PR playbooks.
Not wired: the SessionStart routing hook (needs plugin runtime env; would stack a second router on
CLAUDE.md Rule 0). Repo CLAUDE.md rules take precedence over pstack.

## Elephant-Goldfish Model / EGM (added 2026-11-27)

Source: google/elephant-goldfish-model @ 46933754e6 (Apache-2.0; "not an officially supported
Google product"). Design with context (elephant), review with fresh zero-context reviewers (goldfish).

- 8 skills -> `.claude/skills/egm-*` (`egm-brainstorm`, `egm-draft`, `egm-review`, `egm-review-loop`,
  `egm-resolve`, `egm-bootstrap`, `egm-drift-report`, `egm-lite`). They keep `disable-model-invocation: true`:
  run them as `/egm-draft` etc.; the `Skill` tool refuses them, so to chain one, read its SKILL.md and follow it.
- 10 agents -> `.claude/agents/egm-*` (8 read-only reviewers `Read/Grep/Glob` + `egm-synthesizer` + `egm-bootstrap-orchestrator`).
  Reviewers use `omitClaudeMd: true` so CLAUDE.md stays out of their context (needs Claude Code >= 2.1.271).
- Plugin-root mirror -> `.claude/egm/` (personas, docs, resources, license). No hooks, MCP or settings.
- SkillSpector static scan: 5 SAFE, 3 CAUTION, 0 critical; hits = harness docs naming config paths. No hidden Unicode.

Local modifications (only these): `${CLAUDE_PLUGIN_ROOT}` -> `.claude/egm` (skills path -> `.claude/skills`),
`egm:egm-*` plugin namespace -> `egm-*`, `../../resources|docs/` links -> `../../egm/...`. Dropped host-specific
files (tests, icons, `agents/openai.yaml`). Not the same as therealr2d2/elephant-goldfish-workflow-skill.

## Own skills and plugins (not vendored)

| Skill / plugin | Path | Needs |
|---|---|---|
| tmux-fleet | `.claude/skills/tmux-fleet/` (SKILL.md, `fleet-spawn`, `fleet-status`) | tmux, jq, git; Linear MCP optional |
| fleet-sidebar (mod) | `plugins/fleet-sidebar/` | the tmux-fleet skill in `~/.claude/skills/` |

## Agent Reach (added 2026-11-27)

Source: Panniantong/Agent-Reach @ 8d9ecc1f55 (v1.6.1, MIT). Read-only internet access for agents
(Twitter/X, Reddit, YouTube subtitles, GitHub, Bilibili, Xiaohongshu, LinkedIn/Boss jobs, V2EX, Xueqiu, RSS, web).

- Installed: the **skill only** -> `.claude/skills/agent-reach/` (SKILL.md rendered from upstream
  `SKILL_en.md` via its own `render_skill("en")`, plus `references/` and LICENSE). SkillSpector: 0 issues, SAFE.
- **The CLI is NOT installed in this repo/container** — the skill is inert without it. Install pinned:
  `uv tool install git+https://github.com/Panniantong/Agent-Reach@8d9ecc1f5521fe7d223cde782aaa4005695e2671` then `agent-reach doctor`.
  Verified in a scratch venv only: installs, `agent-reach doctor` runs offline. No live channel was tested.
- `agent-reach setup`/`add <channel>` pull in Node, uv, ffmpeg, a dedicated (CloakBrowser/Chrome) browser and
  per-channel tools: heavy, so left for the user to run. Not recommended in the ephemeral cloud container.
- CLI code audit (not vendored): no remote-exec, no telemetry. Scanner CRITICAL/HIGH hits reviewed = false
  positives (loopback CDP call, proxy-env copy, an SSRF blocklist).
- Privacy to know: anonymous public reads can route through **r.jina.ai** and search through **mcp.exa.ai**
  (URLs/queries go to those third parties); transcription uses Groq/OpenAI only if you add your own key.
  With the OpenCLI extension it can copy one site's cookies from your Chrome into its own browser profile
  (only on your machine, only per site, only with the extension connected). ClawHub flags a *different
  listing* of this skill as "suspicious patterns"; I found nothing to support that in the upstream source.

## Writing / voice, OSINT, network, animation (added 2026-11-27)

All skill folders only (no hooks, plugin manifests, tests, MCP). SkillSpector static scan per skill; scanner
HIGH hits reviewed = false positives (prose about dashes/AI tells, region clue text, SKILL.md cross-refs).

| Skill(s) | Upstream @ commit | License | Notes |
|---|---|---|---|
| humanizer | blader/humanizer @ a32f244073 (v4.0.0) | MIT | text only |
| caveman, ultracave, megacave, caveman-help, caveman-commit, caveman-review | JuliusBrussee/caveman @ e74a11ccdb | Apache-2.0 | text only. Turn on per session with `/caveman`; off with "stop caveman". Upstream's always-on SessionStart hook, statusline, agents, and `caveman-compress` (Python) were NOT installed |
| geo-sleuth | Oldcircle/geo-sleuth @ ef9ba3a52e | MIT | photo geolocation; 27 scripts via `uv` inline deps (playwright, pillow, torch/transformers models from Hugging Face). **Uploads your photo to Baidu/Yandex reverse-image search** and calls map services via curl. Use on photos you may analyze, not to locate private individuals |
| wifi-optimizer | iAmCorey/wifi-optimizer @ d3a53c1d50 | MIT | read-only probe by default (local ping + HTTPS timing to example.com / Cloudflare); router changes need your explicit authorization + rollback value. Only useful on a machine on the LAN, not in this cloud container |
| reanimate | NiazMorshed2007/reanimate @ 3f7a55a298 | MIT | needs `bun`; `scripts/setup.sh` does `bun install` (lockfile) + `playwright install chromium` (~250 MB) when you run it. Copying animations from other sites: respect their rights |

Already installed earlier: `arena` (from pstack) — no separate install needed.
Scan: caveman* 0-1 issue SAFE; humanizer CAUTION (2 false-positive HIGH); wifi-optimizer SAFE;
reanimate CAUTION (52% coverage, referenced-artifact notes); geo-sleuth scored 100/DO_NOT_INSTALL on 35 MEDIUM
"code execution/data flow" items — I read the subprocess, host, and model-loading code (fixed curl/child-script calls,
no trust_remote_code/pickle) and found nothing malicious.
