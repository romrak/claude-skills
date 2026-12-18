import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Pick, Seen } from '../types'

const pick = atom({ plugin: 'jira-to-pr-progress', key: 'pick' } as const, { key: null } as Pick, {
  shape: 'pick-1',
})
// Off until /jira-to-pr runs in this session (or /jira-progress turns it on).
const active = atom({ plugin: 'jira-to-pr-progress', key: 'active' } as const, false, { shape: 'active-1' })
const seen = atom({ plugin: 'jira-to-pr-progress', key: 'seen' } as const, { mtimeMs: 0, key: null } as Seen, {
  shape: 'seen-1',
})

const PHASES: [string, string, string][] = [
  ['Intake', 'stop or go on', '📥'],
  ['Sizing', 'split / one PR', '📏'],
  ['Grill', 'spec + decisions', '🔥'],
  ['Plan', 'plan + dependencies', '🗺️'],
  ['Implement', 'TDD, one commit per task', '🛠️'],
  ['Verify', 'CI, suites, evals', '🧪'],
  ['Review', 'one clean round', '🔍'],
  ['Demo', 'user reviews it', '🎬'],
  ['Open PR', 'push + create', '🚀'],
  ['Hand-off', 'Jira move + comment', '🤝'],
  ['Retro', 'improve the skill', '🧠'],
]
type Loop = { from: number; to: number; label: string; lane: number; side: number; isEscape?: boolean }

/** Phases 4-6 repeat as one unit (implement, verify, review; at most three review rounds): drawn as one box. */
const BUILD_LOOP = { first: 4, last: 6, label: 'build loop · ≤3 rounds' }
const inBuildLoop = (done: number) => done >= BUILD_LOOP.first && done <= BUILD_LOOP.last

// The workflow's loops: a phase that repeats, or sends the work back to an earlier one.
const LOOPS: Loop[] = [
  { from: 4, to: 4, label: 'per task', lane: 0, side: 1 },
  { from: 9, to: 5, label: 'PR comments', lane: 1, side: -1 },
  { from: 6, to: 2, label: 'spec wrong', lane: 2, side: -1, isEscape: true },
]

type Ticket = { key: string; dir: string; mtimeMs: number }
type State = Record<string, string>

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The skill's notes folder: `notes_dir` in its config.md, else ~/.jira-to-pr. */
async function notesDir($: any): Promise<string> {
  const home = (await $.env.get('HOME')) ?? ''
  try {
    const config = await $.fs.read(`${home}/.claude/skills/jira-to-pr/config.md`)
    const m = config.match(/^notes_dir:\s*(\S+)/m)
    if (m?.[1]) return m[1].replace(/^~(?=\/|$)/, home)
  } catch {}
  return `${home}/.jira-to-pr`
}

/** Every run with a state.md, the most recently changed first. */
async function tickets($: any): Promise<Ticket[]> {
  const dir = await notesDir($)
  let entries: { name: string; kind: string }[] = []
  try {
    entries = await $.fs.list(dir)
  } catch {
    return []
  }
  const found: Ticket[] = []
  for (const entry of entries) {
    if (entry.kind !== 'dir') continue
    const path = `${dir}/${entry.name}`
    try {
      const stat = await $.fs.stat(`${path}/state.md`)
      if (stat) found.push({ key: entry.name, dir: path, mtimeMs: stat.mtimeMs })
    } catch {}
  }
  return found.sort((a, b) => b.mtimeMs - a.mtimeMs)
}

function parse(text: string): State {
  const state: State = {}
  for (const line of text.split('\n')) {
    if (line.startsWith('#')) break
    const m = line.match(/^([a-z_]+):\s*(.*)$/)
    const key = m?.[1]
    if (key && !(key in state)) state[key] = (m?.[2] ?? '').replace(/\s+#.*$/, '').trim()
  }
  return state
}

async function readState($: any, ticket: Ticket): Promise<State> {
  try {
    return parse(await $.fs.read(`${ticket.dir}/state.md`))
  } catch {
    return {}
  }
}

/** Phases finished: `phase: N` means 0..N are done; `done` means all of them. */
function finished(state: State): number {
  const phase = (state.phase ?? '').split(/[\s(]/)[0] ?? ''
  if (phase === 'done') return PHASES.length
  const n = Number.parseInt(phase, 10)
  return Number.isNaN(n) ? 0 : Math.min(PHASES.length, n + 1)
}

/** The ticket's Jira link: `jira_url` in state.md, else a browse link in the run's own notes. */
async function jiraLink($: any, ticket: Ticket, state: State): Promise<string | null> {
  const own = (state.jira_url ?? '').match(/https?:\/\/\S+/)?.[0]
  if (own) return own
  for (const file of ['spec.md', 'plan.md', 'pr-body.md']) {
    try {
      const m = (await $.fs.read(`${ticket.dir}/${file}`)).match(/https:\/\/[a-z0-9-]+\.atlassian\.net\/browse\//)
      if (m) return `${m[0]}${ticket.key}`
    } catch {}
  }
  return null
}

const BAND_W = 1000
const BAND_H = 150
/** The workflow in one row, for the band above the prompt. */
function bandSvg(done: number, waiting = false): string {
  const sy = 88
  const r = 15
  const x = (i: number) => 50 + i * 90
  const laneY = (lane: number) => 52 - lane * 16
  const green = '#3ee39a'
  const amber = waiting ? '#6cb6ff' : '#ffb547'
  const dim = '#5b6478'
  const sub = '#8f98ab'
  const red = '#ff6b6b'
  const loopGrey = '#8a94ab'
  const font = 'font-family="-apple-system, BlinkMacSystemFont, system-ui, sans-serif"'
  const isComplete = done >= PHASES.length
  const current = Math.min(done, PHASES.length - 1)
  const out: string[] = []
  const marker = (id: string, color: string) =>
    `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${color}"/></marker>`
  out.push(`<defs>
    <linearGradient id="bbg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#121725"/><stop offset="1" stop-color="#1c1430"/></linearGradient>
    <radialGradient id="bhalo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${amber}" stop-opacity="0.5"/><stop offset="1" stop-color="${amber}" stop-opacity="0"/></radialGradient>
    <filter id="bglow" filterUnits="userSpaceOnUse" x="0" y="0" width="${BAND_W}" height="${BAND_H}"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    ${marker('bg', loopGrey)}${marker('ba', amber)}${marker('br', red)}
  </defs>`)
  out.push(`<rect x="0" y="0" width="${BAND_W}" height="${BAND_H}" rx="16" fill="url(#bbg)"/>`)

  const isInLoop = !isComplete && inBuildLoop(done)
  const boxX = x(BUILD_LOOP.first) - 46
  const boxW = x(BUILD_LOOP.last) - x(BUILD_LOOP.first) + 92
  const boxColor = isInLoop ? amber : loopGrey
  const boxFill = isInLoop ? (waiting ? '#18213a' : '#2a2218') : '#171c2b'
  out.push(
    `<rect x="${boxX}" y="30" width="${boxW}" height="${BAND_H - 36}" rx="14" fill="${boxFill}" fill-opacity="${isInLoop ? 0.55 : 0.6}" stroke="${boxColor}" stroke-width="${isInLoop ? 2 : 1.2}" stroke-opacity="${isInLoop ? 0.9 : 0.5}"${isInLoop ? ' filter="url(#bglow)"' : ''}/>`,
    `<text x="${boxX + boxW / 2}" y="${BAND_H - 12}" text-anchor="middle" ${font} font-size="10.5" font-weight="${isInLoop ? 700 : 600}" fill="${boxColor}">${esc(BUILD_LOOP.label)}</text>`,
  )
  out.push(`<line x1="${x(0)}" y1="${sy}" x2="${x(PHASES.length - 1)}" y2="${sy}" stroke="${dim}" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>`)
  const solidTo = isComplete ? current : Math.max(0, current - 1)
  if (solidTo > 0) {
    out.push(`<line x1="${x(0)}" y1="${sy}" x2="${x(solidTo)}" y2="${sy}" stroke="${green}" stroke-width="6" stroke-linecap="round" filter="url(#bglow)"/>`)
  }
  if (!isComplete && current > 0) {
    out.push(
      `<path id="blive" d="M${x(current - 1)} ${sy} L${x(current)} ${sy}" stroke="${amber}" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#bglow)"/>`,
      `<path d="M${x(current - 1)} ${sy} L${x(current)} ${sy}" stroke="#fff3dc" stroke-width="2" stroke-dasharray="4 10" fill="none"><animate attributeName="stroke-dashoffset" values="28;0" dur="0.7s" repeatCount="indefinite"/></path>`,
      `<circle r="5" fill="#fff3dc" filter="url(#bglow)"><animateMotion dur="1.1s" repeatCount="indefinite"><mpath href="#blive" xlink:href="#blive"/></animateMotion></circle>`,
    )
  }

  LOOPS.forEach((loop, n) => {
    const isActive = !loop.isEscape && !isComplete && done === loop.from
    const color = loop.isEscape ? red : isActive ? amber : loopGrey
    const arrow = loop.isEscape ? 'br' : isActive ? 'ba' : 'bg'
    const ly = laneY(loop.lane)
    const topOf = sy - r
    let d: string
    let mid: number
    if (loop.from === loop.to) {
      const cx = x(loop.from)
      d = `M${cx + 5} ${topOf} V${ly} H${cx - 30} V${sy} H${cx - r - 2}`
      mid = cx - 12
    } else {
      const x0 = x(loop.from) + 5 * loop.side
      const x1 = x(loop.to) + 5 * loop.side
      d = `M${x0} ${topOf} V${ly} H${x1} V${topOf - 2}`
      mid = (x0 + x1) / 2
    }
    out.push(
      `<path id="bloop${n}" d="${d}" fill="none" stroke="${color}" stroke-width="${isActive ? 3 : 2}" stroke-opacity="${isActive ? 1 : 0.8}" stroke-linejoin="round"${loop.isEscape ? ' stroke-dasharray="5 4"' : ''} marker-end="url(#${arrow})"${isActive ? ' filter="url(#bglow)"' : ''}/>`,
    )
    if (isActive) {
      out.push(
        `<path d="${d}" fill="none" stroke="#fff3dc" stroke-width="1.8" stroke-dasharray="4 9" stroke-linejoin="round"><animate attributeName="stroke-dashoffset" values="26;0" dur="0.7s" repeatCount="indefinite"/></path>`,
        `<circle r="4.5" fill="#fff3dc" filter="url(#bglow)"><animateMotion dur="1.6s" repeatCount="indefinite"><mpath href="#bloop${n}" xlink:href="#bloop${n}"/></animateMotion></circle>`,
      )
    }
    const label = loop.label
    const w = label.length * 6 + 12
    out.push(
      `<rect x="${mid - w / 2}" y="${ly - 7}" width="${w}" height="14" rx="7" fill="#151a28"/>`,
      `<text x="${mid}" y="${ly + 3.5}" text-anchor="middle" ${font} font-size="10.5" font-weight="${isActive ? 700 : 600}" fill="${color}">${esc(label)}</text>`,
    )
  })

  PHASES.forEach(([name, , icon], i) => {
    const cx = x(i)
    const isDone = i < done
    const isCurrent = i === done && !isComplete
    if (isDone) {
      out.push(
        `<circle cx="${cx}" cy="${sy}" r="${r}" fill="#163a2c" stroke="${green}" stroke-width="2.5" filter="url(#bglow)"/>`,
        `<path d="M${cx - 6} ${sy + 1} l4.5 4.5 l8.5 -10" fill="none" stroke="${green}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      )
    } else if (isCurrent) {
      out.push(
        `<circle cx="${cx}" cy="${sy}" r="30" fill="url(#bhalo)"><animate attributeName="r" values="24;34;24" dur="2.4s" repeatCount="indefinite"/></circle>`,
        `<circle cx="${cx}" cy="${sy}" r="20" fill="none" stroke="${amber}" stroke-width="2" stroke-dasharray="6 7"><animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${sy}" to="360 ${cx} ${sy}" dur="7s" repeatCount="indefinite"/></circle>`,
        `<circle cx="${cx}" cy="${sy}" r="${r + 1}" fill="${amber}" filter="url(#bglow)"/>`,
        `<text x="${cx}" y="${sy + 5.5}" text-anchor="middle" font-size="15">${icon}</text>`,
      )
    } else {
      out.push(
        `<circle cx="${cx}" cy="${sy}" r="13" fill="#141a28" stroke="${dim}" stroke-width="2"/>`,
        `<text x="${cx}" y="${sy + 5}" text-anchor="middle" font-size="12" opacity="0.45">${icon}</text>`,
      )
    }
    out.push(
      `<text x="${cx}" y="${sy + 36}" text-anchor="middle" ${font} font-size="${isCurrent ? 14 : 12.5}" font-weight="${isCurrent ? 800 : 600}" fill="${isCurrent ? amber : isDone ? '#e9edf5' : '#7a8297'}"><tspan fill="${sub}" font-size="11">${i}</tspan> ${esc(name)}</text>`,
    )
  })
  if (isComplete) {
    out.push(`<text x="${BAND_W - 16}" y="22" text-anchor="end" ${font} font-size="12" font-weight="700" fill="${green}">🏁 shipped</text>`)
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${BAND_W}" height="${BAND_H}" viewBox="0 0 ${BAND_W} ${BAND_H}">${out.join('')}</svg>`
}

type View = { key: string; done: number; gate: string | null; progress: string | null; pr: string | null; jira: string | null; mtimeMs: number }

// What the band draws, worked out on the clock so a redraw reads no file.
let view: View | null = null

async function refresh($: any): Promise<void> {
  const chosen = (await read($, pick)).key
  const list = await tickets($)
  // A run picked before its state.md exists shows at its start, not as another run.
  const ticket =
    list.find(t => t.key === chosen) ??
    (chosen ? { key: chosen, dir: `${await notesDir($)}/${chosen}`, mtimeMs: 0 } : list[0])
  if (!ticket) {
    view = null
    return
  }
  if (view && view.key === ticket.key && view.mtimeMs === ticket.mtimeMs) return
  const state = await readState($, ticket)
  view = {
    key: ticket.key,
    done: finished(state),
    gate: state.gate && state.gate !== 'none' ? state.gate : null,
    progress: state.progress && state.progress !== 'none' ? state.progress : null,
    pr: (state.pr ?? '').match(/https?:\/\/\S+/)?.[0] ?? null,
    jira: await jiraLink($, ticket, state),
    mtimeMs: ticket.mtimeMs,
  }
  await update($, seen, () => ({ mtimeMs: ticket.mtimeMs, key: ticket.key }))
}

const KEY = /\b[A-Z][A-Z0-9]+-\d+\b/

async function activate($: any, args: string): Promise<void> {
  const key = args.match(KEY)?.[0] ?? null
  await update($, pick, () => ({ key }))
  await update($, active, () => true)
  await refresh($)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'jira-progress',
      description: 'Show the jira-to-pr band above the prompt: a ticket key, or "off"',
    })
    $.clock.every(4000, async () => {
      if (await read($, active)) await refresh($)
    })
    return next(e)
  })

  on('command.run', { command: 'jira-progress' }, async ($, e) => {
    const arg = (e.args ?? '').trim()
    if (arg.toLowerCase() === 'off') {
      await update($, active, () => false)
      return { text: 'jira-to-pr band off.' }
    }
    await activate($, arg.toUpperCase())
    return { text: 'jira-to-pr band on.' }
  })

  // The band turns on when the skill runs, by the model or by the person.
  on('tool.call', { tool: 'Skill' }, async ($, e, next) => {
    if (/(^|:)jira-to-pr$/.test(e.skill)) await activate($, e.args ?? '')
    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    const m = e.text.match(/^\/jira-to-pr(?=\s|$)(.*)/s)
    if (m) await activate($, m[1] ?? '')
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || !(await read($, active))) return next(e)
    await read($, seen)
    if (!view) await refresh($)
    if (!view) return next(e)
    const { key, done, gate, progress, pr, jira } = view
    const { Box, Text, Link, Svg } = $.ui.resolve(e) as any
    const label =
      done >= PHASES.length
        ? 'workflow complete'
        : `phase ${done} · ${inBuildLoop(done) ? 'build loop › ' : ''}${PHASES[done]?.[0] ?? ''}${progress ? ` · ${progress}` : ''}${gate ? ` · waiting for you: ${gate}` : ''}`
    const width = Math.max(420, Math.min(1400, (e.props.bodyColumns ?? 110) * 8))
    return (
      <Box flexDirection="column">
        <Box flexDirection="row" gap={2}>
          <Text weight="bold">{key}</Text>
          <Text dimColor>{label}</Text>
          {jira && <Link href={jira} label="Jira" />}
          {pr && <Link href={pr} label={`PR ${pr.split('/').pop()}`} />}
        </Box>
        <Svg
          source={bandSvg(done, gate !== null)}
          alt={`${key}: ${done} of ${PHASES.length} workflow phases done; ${label}`}
          width={width}
          height={Math.round((width * BAND_H) / BAND_W)}
        />
      </Box>
    )
  })
}
