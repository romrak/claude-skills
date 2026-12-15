export type Pick = { key: string | null }
export type Seen = { mtimeMs: number; key: string | null }

declare module 'claude-code' {
  interface PluginState {
    'jira-to-pr-progress': { pick: Shaped<Pick>; seen: Shaped<Seen>; active: Shaped<boolean> }
  }
}
