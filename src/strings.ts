// Every string the worker shows or sends to the helper, one table per language. To add a language, add a table
// to TABLES; the `Strings` type rejects a table that leaves a string out. The helper has its own table
// (`Strings` in helper/island.swift) and gets the language the worker picked as `locale` in its config.
import type { Item } from './state'

export type Lang = 'en' | 'zh'
type State = Item['state']
type Kind = 'bot_item' | 'plugin' | 'automation' | 'gate'

export type Strings = {
  lang: Lang
  /** Between a label and what follows: "失败：x", "Failed: x". */
  colon: string
  states: Record<State, string>
  kinds: Record<Kind, string>
  /** How long a task took: 40 秒, 3 min. */
  took: (s: number, m: number, h: number) => string
  /** A span of minutes: 25 分钟, 1 h 10 min. */
  span: (minutes: number) => string

  quoted: (names: string[], total: number) => string
  listed: (names: string[], total: number) => string
  sumAsks: (n: number, names: string) => string
  sumFailed: (n: number, names: string) => string
  sumDone: (n: number) => string
  sumOlder: (n: number) => string
  sumTitle: (kind: 'off' | 'away', span: string) => string
  badge: (n: number) => string

  offUntil: (time: string, tomorrow: boolean) => string
  offText: (until: string) => string
  offTooltip: string
  powerTooltip: string

  jumpLead: (bot: string, again: boolean) => string
  stepHome: (label: string) => string
  stepChat: (tab: string) => string
  jumpHint: (num: string | undefined, lead: string, step: string) => string
  rowJump: (num: string | undefined, step: string) => string
  detailNote: (step: string) => string
  labelWithTab: (label: string, tab: string) => string

  tookSuffix: (d: string) => string
  needsYouLine: string
  replied: string
  statusTooltip: (name: string, group: string) => string
  botReplied: (bot: string) => string
  botNeedsYou: (bot: string, name: string) => string
  notifyCounts: (c: { needs_you: number; failed: number; done: number; interrupted: number }) => string

  answerInOrca: string
  openOrca: string
  open: (what: string) => string
  workspace: string
  goToSession: string
  typingInTerminal: string
  unknownPrompt: string
  reasons: Record<'gone' | 'editing' | 'unfocused' | 'refused' | 'unsupported' | 'empty' | 'error', string>
  sent: string
  sentStillUp: string
  offNotSent: string
  picked: (label?: string) => string
  snoozedToast: string
  removedToast: string
  clearedToast: (n: number) => string
  simpleTitle: string
  simpleBody: string
  offTitle: string
  offBody: (time?: string) => string
  compiling: string

  mine: string
  other: string
  sessionOf: (agent: string) => string
  unnamed: string
  dispatchedBy: (bot: string) => string
  pluginReconsent: (name: string) => string
  pluginWhere: string
  automationFailed: (title: string) => string
  gateWaiting: (question: string) => string
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const en: Strings = {
  lang: 'en',
  colon: ': ',
  states: { needs_you: 'Needs you', failed: 'Failed', done: 'Done', interrupted: 'Interrupted', working: 'Running' },
  kinds: { bot_item: 'Your decision', plugin: 'Plugin', automation: 'Automation', gate: 'Orchestration' },
  took: (s, m, h) => (h ? `${h} h ${m} min` : m ? `${m} min` : `${s} s`),
  span: (m) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`),

  quoted: (names, total) => names.map((n) => `“${n}”`).join(', ') + (total > names.length ? ` and ${total - names.length} more` : ''),
  listed: (names, total) => names.join(', ') + (total > names.length ? ` and ${total - names.length} more` : ''),
  sumAsks: (n, names) => `${plural(n, 'question', 'questions')} for you: ${names}`,
  sumFailed: (n, names) => `${plural(n, 'task', 'tasks')} failed: ${names}`,
  sumDone: (n) => `${plural(n, 'task', 'tasks')} done`,
  sumOlder: (n) => `${plural(n, 'question', 'questions')} waited before that too`,
  sumTitle: (kind, span) => (kind === 'off' ? `In the ${span} Island was off` : `In the ${span} you were away`),
  badge: (n) => `${n} new`,

  offUntil: (time, tomorrow) => ` (until ${time}${tomorrow ? ' tomorrow' : ''})`,
  offText: (until) => `Island off${until}`,
  offTooltip: 'Click to turn Island on',
  powerTooltip: 'Turn Island off for 1 hour (more choices under ⏻ at the top of the list)',

  jumpLead: (bot, again) => (again ? `${bot} is already open.` : `Opened ${bot}.`),
  stepHome: (label) => `on the right, open Home → Needs you → “${label}”`,
  stepChat: (tab) => `on the right, switch to the chat “${tab}”`,
  jumpHint: (num, lead, step) => `${num ? `${num}: ` : ''}${lead} ${cap(step)}`,
  rowJump: (num, step) => `${num ? `${num}: ` : ''}After it opens, ${step}`,
  detailNote: (step) => `In Orca: ${step}`,
  labelWithTab: (label, tab) => `${label} (tab “${tab}”)`,

  tookSuffix: (d) => ` · took ${d}`,
  needsYouLine: 'Needs your input',
  replied: 'Replied',
  statusTooltip: (name, group) => `Next: ${name} (${group}). Click to go there.`,
  botReplied: (bot) => `${bot} replied`,
  botNeedsYou: (bot, name) => `${bot} needs you: ${name}`,
  notifyCounts: (c) =>
    [c.needs_you && `${c.needs_you} need you`, c.failed && `${c.failed} failed`, c.done && `${c.done} done`, c.interrupted && `${c.interrupted} interrupted`].filter(Boolean).join(', '),

  answerInOrca: 'Answer in Orca',
  openOrca: 'Open Orca',
  open: (what) => `Open ${what}`,
  workspace: 'workspace',
  goToSession: 'Go to session',
  typingInTerminal: 'Someone is typing in the terminal. Answer in Orca.',
  unknownPrompt: 'Island cannot read this prompt. Answer in Orca.',
  reasons: {
    gone: 'Handled elsewhere',
    editing: 'Not sent: someone is typing in the terminal',
    unfocused: 'Not sent: Island could not switch to this terminal',
    refused: 'Orca did not accept the input',
    unsupported: 'You cannot answer this option here',
    empty: 'Nothing to send',
    error: 'Not sent: Island could not read the terminal'
  },
  sent: 'Sent',
  sentStillUp: 'Sent, but the prompt is still there. Check it in Orca.',
  offNotSent: 'Not sent: Island is off',
  picked: (label) => (label === undefined ? 'Opened Orca' : `Opened Orca. Pick “${label}” there.`),
  snoozedToast: 'Hidden. The question still waits; Island reminds you in 30 minutes.',
  removedToast: 'Removed',
  clearedToast: (n) => `Cleared ${plural(n, 'row', 'rows')}`,
  simpleTitle: 'Island for Orca: the simple Island is in use',
  simpleBody: 'For the full Island, install the Xcode command-line tools: run xcode-select --install in a terminal, then restart the plugin.',
  offTitle: 'Island is off',
  offBody: (time) => `${time ? `It turns on again at ${time}. ` : ''}To turn it on now, click “Island off” in the status bar, or turn on “Enable Island” in the plugin settings.`,
  compiling: 'Compiling the Island program (about 1 minute the first time)…',

  mine: 'My sessions',
  other: 'Other',
  sessionOf: (agent) => `${agent} session`,
  unnamed: 'Unnamed session',
  dispatchedBy: (bot) => `sent by ${bot}`,
  pluginReconsent: (name) => `Plugin needs approval again: ${name}`,
  pluginWhere: 'Settings → Plugins',
  automationFailed: (title) => `Automation failed: ${title}`,
  gateWaiting: (question) => `Orchestration waits for your decision: ${question}`
}

const zh: Strings = {
  lang: 'zh',
  colon: '：',
  states: { needs_you: '需要你', failed: '失败', done: '完成', interrupted: '已中断', working: '运行中' },
  kinds: { bot_item: '待你决定', plugin: '插件', automation: '自动化', gate: '编排' },
  took: (s, m, h) => (h ? `${h} 小时 ${m} 分` : m ? `${m} 分钟` : `${s} 秒`),
  span: (m) => (m < 60 ? `${m} 分钟` : m % 60 ? `${Math.floor(m / 60)} 小时 ${m % 60} 分钟` : `${m / 60} 小时`),

  quoted: (names, total) => names.map((n) => `「${n}」`).join('') + (total > names.length ? ` 等 ${total} 个` : ''),
  listed: (names, total) => names.join('、') + (total > names.length ? ` 等 ${total} 个` : ''),
  sumAsks: (n, names) => `${n} 个问题在等你回答：${names}`,
  sumFailed: (n, names) => `${n} 个任务失败：${names}`,
  sumDone: (n) => `${n} 个任务完成`,
  sumOlder: (n) => `另有 ${n} 个问题之前就在等你`,
  sumTitle: (kind, span) => (kind === 'off' ? `关闭的 ${span}里` : `你离开的 ${span}里`),
  badge: (n) => `${n} 条新消息`,

  offUntil: (time, tomorrow) => `（到${tomorrow ? '明天' : ''} ${time}）`,
  offText: (until) => `Island 已关闭${until}`,
  offTooltip: '点击打开 Island',
  powerTooltip: '关闭 Island 1 小时（列表顶部 ⏻ 有更多选项）',

  jumpLead: (bot, again) => (again ? `${bot} 已经打开。` : `已打开 ${bot}。`),
  stepHome: (label) => `请在右侧「主页」→「需要你处理」里点开「${label}」`,
  stepChat: (tab) => `请在右侧「聊天」里切到「${tab}」`,
  jumpHint: (num, lead, step) => `${num ? `${num}：` : ''}${lead}${step}`,
  rowJump: (num, step) => `${num ? `${num}：` : ''}打开后${step}`,
  detailNote: (step) => `去 Orca 后，${step}`,
  labelWithTab: (label, tab) => `${label}（标签「${tab}」）`,

  tookSuffix: (d) => ` · 用时 ${d}`,
  needsYouLine: '需要你处理',
  replied: '回复了',
  statusTooltip: (name, group) => `下一个：${name}（${group}），点击跳转`,
  botReplied: (bot) => `${bot} 回复了`,
  botNeedsYou: (bot, name) => `${bot} 需要你：${name}`,
  notifyCounts: (c) =>
    [c.needs_you && `${c.needs_you} 个需要你`, c.failed && `${c.failed} 个失败`, c.done && `${c.done} 个完成`, c.interrupted && `${c.interrupted} 个中断`].filter(Boolean).join('，'),

  answerInOrca: '去 Orca 回答',
  openOrca: '打开 Orca',
  open: (what) => `打开 ${what}`,
  workspace: '工作区',
  goToSession: '跳转到会话',
  typingInTerminal: '终端里正在输入，请在 Orca 里回答',
  unknownPrompt: '没能识别这个提示，请在 Orca 里回答',
  reasons: {
    gone: '已在别处处理',
    editing: '终端里正在输入，没有发送',
    unfocused: '没能切到这个终端，没有发送',
    refused: 'Orca 没有接受这次输入',
    unsupported: '这个选项不能在这里回答',
    empty: '内容为空',
    error: '读取终端失败，没有继续发送'
  },
  sent: '已发送',
  sentStillUp: '已发送，但提示还在，请到 Orca 里确认',
  offNotSent: 'Island 已关闭，没有发送',
  picked: (label) => (label === undefined ? '已为你打开 Orca' : `已为你打开 Orca，请在那里选择「${label}」`),
  snoozedToast: '已隐藏，问题仍待处理（30 分钟后再提醒）',
  removedToast: '已移除',
  clearedToast: (n) => `已清空 ${n} 项`,
  simpleTitle: 'Island for Orca：正在使用简化版 Island',
  simpleBody: '安装 Xcode 命令行工具后可使用完整版：在终端运行 xcode-select --install，然后重启插件。',
  offTitle: 'Island 已关闭',
  offBody: (time) => `${time ? `会在 ${time} 自动打开。` : ''}点状态栏的「Island 已关闭」或在插件设置里打开「启用 Island」。`,
  compiling: '正在编译 Island 程序（首次约 1 分钟）…',

  mine: '我的会话',
  other: '其他',
  sessionOf: (agent) => `${agent} 会话`,
  unnamed: '未命名会话',
  dispatchedBy: (bot) => `由 ${bot} 派出`,
  pluginReconsent: (name) => `插件需要重新授权：${name}`,
  pluginWhere: '设置 → 插件',
  automationFailed: (title) => `自动化失败：${title}`,
  gateWaiting: (question) => `编排等你决定：${question}`
}

export const TABLES: Record<Lang, Strings> = { en, zh }

/** The first language in `tags` (BCP-47, most preferred first) that has a table; else English. The helper uses the same rule. */
export function pickLang(tags: readonly string[]): Lang {
  for (const tag of tags) {
    const lang = tag.toLowerCase().split(/[-_]/)[0]
    if (lang in TABLES) return lang as Lang
  }
  return 'en'
}

// Chinese until the worker sets the language at activation, so pure functions keep their tested Chinese output.
let current: Strings = zh
export const s = (): Strings => current
export const setLang = (lang: Lang): void => {
  current = TABLES[lang]
}
