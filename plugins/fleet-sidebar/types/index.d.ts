export type AgentState = 'working' | 'needs-you' | 'idle' | 'exited'
export type AgentOption = { key: string; label: string }
export type Agent = {
  name: string
  pane: string
  state: AgentState
  activity: string
  issue: string
  options: AgentOption[]
  tail: string[]
}

declare module 'claude-code' {
  interface PluginState {
    'fleet-sidebar': { agents: Shaped<Agent[]>; seenFleet: boolean; peek: string; sent: string }
  }
}
