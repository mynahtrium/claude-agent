import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Agent, AgentState } from '../types'

// Live, interactive view of the tmux-fleet workers (tmux session "fleet"): every agent by job name with
// what it is doing; answer permission prompts with one click, send free-text replies, peek at output —
// no tmux attach needed. Plus a row above the prompt when one needs you, and a status-line summary.
const PANE = 'fleet'
// the tmux-fleet skill's status script, resolved against the host's $HOME (works for any user)
const STATUS_CMD = ['bash', '-c', 'exec "$HOME/.claude/skills/tmux-fleet/fleet-status"']
const POLL_MS = 3000

const agents = atom({ plugin: 'fleet-sidebar', key: 'agents' } as const, [] as Agent[], { shape: 'agents-2' })
const seenFleet = atom({ plugin: 'fleet-sidebar', key: 'seenFleet' } as const, false)
const peek = atom({ plugin: 'fleet-sidebar', key: 'peek' } as const, '')
const sent = atom({ plugin: 'fleet-sidebar', key: 'sent' } as const, '')

const LABEL: Record<AgentState, string> = { working: 'working', 'needs-you': 'needs you', idle: 'waiting for input', exited: 'done' }
const DOT: Record<AgentState, string> = { working: '●', 'needs-you': '▲', idle: '○', exited: '✓' }
const COLOR: Record<AgentState, string> = { working: 'claude', 'needs-you': 'warning', idle: 'suggestion', exited: 'success' }

function parse(stdout: string): Agent[] {
  const out: Agent[] = []
  for (const line of stdout.split('\n')) {
    if (!line.trim()) continue
    try {
      const a = JSON.parse(line) as Agent
      out.push({ ...a, options: a.options ?? [], tail: a.tail ?? [] })
    } catch { /* torn line */ }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name))
}

function summary(list: Agent[]): string | undefined {
  if (list.length === 0) return undefined
  const n = (s: AgentState) => list.filter(a => a.state === s).length
  const parts = [`${n('working')} working`]
  if (n('needs-you')) parts.unshift(`${n('needs-you')} need you`)
  if (n('idle')) parts.push(`${n('idle')} waiting`)
  if (n('exited')) parts.push(`${n('exited')} done`)
  return `fleet: ${parts.join(' · ')}`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'fleet', description: 'Show the tmux-fleet agents sidebar' })
    await $.command.register({
      name: 'fleet-say',
      description: 'Send a message to a fleet agent',
      argumentHint: '<agent> <message>',
    })

    const poll = async () => {
      let list: Agent[] = []
      try {
        const r = await $.process.run(STATUS_CMD, { timeoutMs: 10000 })
        list = parse(r.stdout)
      } catch { return }
      const before = await read($, agents)
      if (JSON.stringify(before) !== JSON.stringify(list)) {
        for (const a of list) {
          const was = before.find(b => b.name === a.name)?.state
          if (a.state === 'needs-you' && was !== 'needs-you') $.ui.toast(`▲ ${a.name} needs you`)
          if (a.state === 'idle' && was === 'working') $.ui.toast(`○ ${a.name} finished its turn`)
          if (a.state === 'exited' && was && was !== 'exited') $.ui.toast(`✓ ${a.name} exited`)
        }
        await update($, agents, () => list)
      }
      $.ui.status(summary(list))
      if (list.length > 0 && !(await read($, seenFleet))) {
        await update($, seenFleet, () => true)
        void $.ui.open({ id: PANE, title: 'Fleet' })
      }
      if (list.length === 0 && (await read($, seenFleet))) await update($, seenFleet, () => false)
    }
    // poll is reachable from button handlers through this closure
    pollNow = () => { void poll() }
    $.clock.every(POLL_MS, () => { void poll() })
    void poll()

    return next(e)
  })

  // shared by handlers: send keys to an agent's pane, then refresh soon after
  let pollNow: () => void = () => {}

  on('command.run', { command: 'fleet' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Fleet', focus: true })
    return { text: 'Fleet sidebar opened.' }
  })

  on('command.run', { command: 'fleet-say' }, async ($, e) => {
    const [name, ...rest] = e.args.trim().split(/\s+/)
    const msg = rest.join(' ')
    const a = (await read($, agents)).find(x => x.name === name)
    if (!a || !msg) return { text: 'Usage: /fleet-say <agent> <message>. Agents: ' + (await read($, agents)).map(x => x.name).join(', ') }
    await $.process.run(['tmux', 'send-keys', '-t', a.pane, '-l', msg])
    await $.process.run(['tmux', 'send-keys', '-t', a.pane, 'Enter'])
    pollNow()
    return { text: `Sent to ${a.name}: ${msg}` }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Input } = $.ui.resolve(e)
    const list = await read($, agents)
    const peeked = await read($, peek)
    const lastSent = await read($, sent)
    const width = Math.max(24, (e.viewport?.columns ?? 44) - 4)

    const press = async (a: Agent, key: string, label: string) => {
      await $.process.run(['tmux', 'send-keys', '-t', a.pane, key])
      await update($, sent, () => `${a.name} ← ${label}`)
      $.clock.after(400, () => pollNow())
    }
    const say = async (a: Agent, text: string) => {
      if (!text.trim()) return
      await $.process.run(['tmux', 'send-keys', '-t', a.pane, '-l', text])
      await $.process.run(['tmux', 'send-keys', '-t', a.pane, 'Enter'])
      await update($, sent, () => `${a.name} ← ${text.slice(0, 60)}`)
      $.clock.after(400, () => pollNow())
    }

    if (list.length === 0) {
      return (
        <Box flexDirection="column">
          <Text bold>Fleet</Text>
          <Text dimColor>No agents running.</Text>
          <Text dimColor wrap="wrap">Start some with /tmux-fleet; they appear here by job name, and you can answer them from here.</Text>
        </Box>
      )
    }

    // digit hotkeys belong to the first agent that needs you
    const firstNeeds = list.find(a => a.state === 'needs-you')?.name ?? ''
    const needs = list.filter(a => a.state === 'needs-you').length

    return (
      <Box flexDirection="column">
        <Text bold>
          Fleet <Text dimColor>· {list.length} agent{list.length === 1 ? '' : 's'}</Text>
          {needs > 0 ? <Text color="warning"> · {needs} need{needs === 1 ? 's' : ''} you</Text> : ''}
        </Text>
        {list.map(a => {
          const open = peeked === a.name
          const asking = a.state === 'needs-you'
          return (
            <Box flexDirection="column" marginTop={1}>
              <Box>
                <Button key={`peek-${a.name}`} plain dimColor={!open} onPress={() => update($, peek, p => (p === a.name ? '' : a.name))}>
                  {open ? '▾' : '▸'}
                </Button>
                <Text wrap="truncate-end">
                  {' '}
                  <Text color={COLOR[a.state]}>{DOT[a.state]} </Text>
                  <Text bold>{a.name}</Text>
                  <Text color={COLOR[a.state]}> {LABEL[a.state]}</Text>
                  {a.issue ? <Text dimColor> · {a.issue}</Text> : ''}
                </Text>
              </Box>
              {a.activity ? (
                <Text color={asking ? 'warning' : undefined} dimColor={!asking} wrap="truncate-end">
                  {'   '}{a.activity.slice(0, width)}
                </Text>
              ) : null}
              {asking && a.options.length > 0 ? (
                <Box flexDirection="column" marginLeft={3}>
                  {a.options.map(o => (
                    <Button
                      key={`opt-${a.name}-${o.key}`}
                      hotkey={a.name === firstNeeds ? o.key : undefined}
                      plain
                      onPress={() => press(a, o.key, `${o.key}. ${o.label}`)}
                    >
                      {`${o.key}. ${o.label}`.slice(0, width - 2)}
                    </Button>
                  ))}
                  <Button key={`esc-${a.name}`} plain dimColor onPress={() => press(a, 'Escape', 'Esc')}>
                    Esc · cancel
                  </Button>
                </Box>
              ) : null}
              {open ? (
                <Box flexDirection="column" marginLeft={3} marginTop={1}>
                  {a.tail.map(l => <Text dimColor wrap="truncate-end">{l.slice(0, width)}</Text>)}
                </Box>
              ) : null}
              {open || (a.state === 'idle') || (asking && a.options.length === 0) ? (
                <Box marginLeft={3}>
                  <Input
                    key={`say-${a.name}`}
                    placeholder={`message ${a.name}…`}
                    submitLabel="send"
                    onSubmit={v => { void say(a, v) }}
                  />
                </Box>
              ) : null}
            </Box>
          )
        })}
        {lastSent ? (
          <Box marginTop={1}><Text dimColor wrap="truncate-end">sent: {lastSent}</Text></Box>
        ) : null}
        <Box marginTop={1}>
          <Text dimColor wrap="wrap">▸ peek · digits answer the first prompt · /fleet-say name msg</Text>
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const waiting = (await read($, agents)).filter(a => a.state === 'needs-you')
    const first = waiting[0]
    if (!first) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box>
        <Text color="warning" wrap="truncate-end">
          ▲ {first.name} needs you{first.activity ? `: ${first.activity}` : ''}
          {waiting.length > 1 ? `  (+${waiting.length - 1} more)` : ''}  — answer in the Fleet pane (/fleet)
        </Text>
      </Box>
    )
  })
}
