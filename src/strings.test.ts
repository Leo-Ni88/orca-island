// The language tables and the English text of the worker. Other test files pin Chinese.
import { afterEach, assert, describe, mockHost, mountWorker, test } from 'orca/testing'
import * as main from './worker'
import { jumpTarget } from './jump'
import { parsePlugins } from './orca-source'
import { secondary } from './directory'
import type { Item } from './state'
import { TABLES, pickLang, s, setLang, type Strings } from './strings'

main.testDeps.helperBinary = ''
main.testDeps.run = async () => {
  throw new Error('no cli in tests')
}

afterEach(() => {
  setLang('zh')
  main.testDeps.languages = undefined
})

/** Every string of a table, with made-up arguments for the ones that take some. */
function texts(t: Strings): string[] {
  const args: Partial<Record<keyof Strings, unknown[]>> = {
    quoted: [['a', 'b'], 3],
    listed: [['a', 'b'], 3],
    notifyCounts: [{ needs_you: 1, failed: 2, done: 3, interrupted: 4 }]
  }
  return Object.entries(t).flatMap(([k, v]) =>
    typeof v === 'function' ? [String(v(...(args[k as keyof Strings] ?? ['x', 'y', 'z'])))] : typeof v === 'object' ? Object.values(v as object).map(String) : [String(v)]
  )
}

describe('tables', () => {
  test('every language has the keys of English, and English has no Chinese text', () => {
    const keys = (t: Strings) => Object.keys(t).sort()
    for (const t of Object.values(TABLES)) assert.deepEqual(keys(t), keys(TABLES.en), t.lang)
    const han = texts(TABLES.en).filter((x) => /\p{Script=Han}/u.test(x))
    assert.deepEqual(han, [])
  })
  test('pickLang: the first preferred language with a table, else English (the helper uses the same rule)', () => {
    assert.equal(pickLang(['en-GB']), 'en')
    assert.equal(pickLang(['zh-Hans-CN', 'en']), 'zh')
    assert.equal(pickLang(['zh_TW']), 'zh')
    assert.equal(pickLang(['fr-FR', 'zh-Hans']), 'zh')
    assert.equal(pickLang(['fr-FR']), 'en')
    assert.equal(pickLang([]), 'en')
  })
  test('parseAppleLanguages reads what `defaults read -g AppleLanguages` prints', () => {
    assert.deepEqual(main.parseAppleLanguages('(\n    "en-GB",\n    "zh-Hans-CN",\n    fr\n)\n'), ['en-GB', 'zh-Hans-CN', 'fr'])
  })
})

const T = 1_800_000_000_000
const item = (o: Partial<Item>): Item => ({ id: 'i1', paneKey: 'tab-1:p', title: 'Agent', state: 'needs_you', priority: 0, startedAt: T - 600_000, stateSince: T - 60_000, unread: true, ...o }) as Item

describe('English worker text', () => {
  test('summary, jump hint, peek line, status bar and notification', () => {
    setLang('en')
    const at = (state: Item['state'], since: number, name: string, id: string) => item({ id, state, stateSince: since, name })
    const off = T - 25 * 60_000
    const items = [at('needs_you', T - 60_000, 'Deploy to staging?', 'a'), at('needs_you', T - 120_000, 'Release v2.3', 'b'), at('failed', T - 60_000, 'Nightly checks', 'c'), at('done', T - 60_000, 'Fix cache', 'd'), at('needs_you', T - 3600_000, 'Old one', 'e')]
    const sum = main.changesSummary(items, off, T, 'off')!
    assert.equal(sum.title, 'In the 25 min Island was off')
    assert.deepEqual(sum.lines, ['2 questions for you: “Release v2.3”, “Deploy to staging?”', '1 task failed: Nightly checks', '1 task done', '1 question waited before that too'])
    assert.equal(sum.older, true)
    assert.equal(sum.badge, '4 new')

    const bi = { kind: 'bot_item' as const, bot: 'atlas', title: '#61 Review the contributor PR' }
    assert.equal(main.jumpHint(bi, false), '#61: Opened atlas. On the right, open Home → Needs you → “#61 Review the contributor…”')
    assert.equal(main.jumpHint({ botChat: true, bot: 'nova', tab: 'Release planning' }, true), 'nova is already open. On the right, switch to the chat “Release planning”')

    assert.equal(main.peekLine(item({ state: 'done', stateSince: T, startedAt: T - 180_000 })), 'Done · took 3 min')
    assert.equal(main.peekLine(item({ state: 'needs_you' })), 'Needs your input')

    const st = main.statusText({ blocked: 2, unreadFailed: 1, unreadDone: 0, working: 3 } as never, item({ name: 'Deploy', project: 'web-app' }))
    assert.deepEqual([st.text, st.tooltip], ['Needs you 2 · Failed 1 · Running 3', 'Next: Deploy (web-app). Click to go there.'])
    const now = new Date(2026, 10, 25, 14).getTime()
    assert.equal(main.offStatus({ on: false, since: now, until: new Date(2026, 10, 26, 8).getTime() }, now).text, 'Island off (until 08:00 tomorrow)')

    const one = main.notificationFor({ ids: ['a'], counts: {} } as never, [item({ id: 'a', state: 'failed', name: 'Nightly', detail: 'exit 1' })])
    assert.deepEqual(one, { title: 'Failed: Nightly', body: 'exit 1' })
    const many = main.notificationFor({ ids: ['a', 'b'], counts: { needs_you: 1, failed: 1, done: 0, interrupted: 0 } } as never, [item({ id: 'a', name: 'A' }), item({ id: 'b', name: 'B' })])
    assert.equal(many.title, 'Island for Orca: 1 need you, 1 failed')
  })
  test('row labels: kind, jump button, Orca rows', () => {
    setLang('en')
    assert.equal(secondary(item({ kind: 'plugin' })), 'Plugin')
    assert.equal(secondary(item({ agent: 'claude', workspace: 'web-app', branch: 'feat/login', dispatched: true, bot: 'atlas' })), 'claude · web-app / feat/login · sent by atlas')
    assert.equal(jumpTarget(item({ terminalId: 't1' })).label, 'Go to session')
    assert.equal(jumpTarget(item({ kind: 'plugin' })).label, 'Open Orca')
    assert.equal(parsePlugins({ plugins: [{ pluginKey: 'k', name: 'Notes Sync', needsReconsent: true }] }, T)[0].title, 'Plugin needs approval again: Notes Sync')
  })
})

describe('worker', () => {
  test('picks the language from the system list once, at activation', async () => {
    main.testDeps.languages = ['en-GB']
    const host = mockHost({ settings: { helper: 'off' } as never, results: { 'workspace.list': { workspaces: [], truncated: false }, 'agents.list': { agents: [] } } })
    const worker = await mountWorker(main, { host })
    try {
      await new Promise((r) => setTimeout(r, 80))
      assert.equal(s().lang, 'en')
      const power = host.callsOf('statusBar.update').find((c) => (c as { id: string }).id === 'island-power') as { tooltip: string } | undefined
      assert.equal(power?.tooltip, 'Turn Island off for 1 hour (more choices under ⏻ at the top of the list)')
    } finally {
      await worker.deactivate()
    }
  })
})

