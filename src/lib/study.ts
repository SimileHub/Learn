import { useEffect, useState, useSyncExternalStore } from 'react'

/**
 * 学习记录：打卡、已读、今日任务、每周目标。
 *
 * 站点是纯静态的，没有后端，所以这些数据只存在浏览器的 localStorage 里
 * （键名 `learn:study`），换浏览器或清空站点数据就会丢失。
 * 所有写入都会派发 `learn:study-change`，页面上的多个组件靠它保持同步。
 */

export const STUDY_STORAGE_KEY = 'learn:study'
export const STUDY_CHANGE_EVENT = 'learn:study-change'

export interface CheckInRecord {
  /** 当天学了什么，可以为空 */
  note: string
  /** 学习时长（分钟）；0 表示没有记 */
  minutes: number
  /** 打卡时间（ISO 字符串） */
  at: string
}

export interface StudyTask {
  id: string
  text: string
  done: boolean
}

/** 今日计划条目：自己写的文字，可选关联一篇笔记。 */
export interface StudyPlanItem {
  id: string
  text: string
  /** 关联笔记的 key（`分类/slug`）；笔记删掉后条目仍在，只是不再带链接 */
  noteKey?: string
  done: boolean
}

export interface StudyPlan {
  items: StudyPlanItem[]
  /** 勾选状态对应的日期；换天后条目保留、勾选全部回到未完成 */
  day: string
}

export type FontSize = 'sm' | 'md' | 'lg'

export interface StudySettings {
  /** 阅读字号：只影响文章正文（.note-prose） */
  fontSize: FontSize
}

export interface StudyState {
  /** 日期（YYYY-MM-DD）→ 打卡记录 */
  checkins: Record<string, CheckInRecord>
  /** `分类/slug` → 标记已读的日期 */
  read: Record<string, string>
  /** 日期 → 当天的任务清单 */
  tasks: Record<string, StudyTask[]>
  /** 首页「今日计划」：条目长期保留，勾选按天重置 */
  plan: StudyPlan
  /** 每周目标打卡天数，1–7 */
  goal: number
  /** 外观与阅读偏好 */
  settings: StudySettings
}

const EMPTY: StudyState = {
  checkins: {},
  read: {},
  tasks: {},
  plan: { items: [], day: '' },
  goal: 5,
  settings: { fontSize: 'md' },
}

/** 新的一份空状态（reset 用，避免和 EMPTY 共用对象）。 */
function emptyState(): StudyState {
  return {
    checkins: {},
    read: {},
    tasks: {},
    plan: { items: [], day: '' },
    goal: 5,
    settings: { fontSize: 'md' },
  }
}

/* ------------------------------------------------------------------ 日期 */

export function dateKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayKey(): string {
  return dateKey()
}

export function parseKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

export function shiftKey(key: string, days: number): string {
  const date = parseKey(key)
  date.setDate(date.getDate() + days)
  return dateKey(date)
}

/** 周一是一周的第一天。 */
export function weekStartKey(key: string): string {
  const date = parseKey(key)
  const offset = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - offset)
  return dateKey(date)
}

export function weekKeys(today: string): string[] {
  const start = weekStartKey(today)
  return Array.from({ length: 7 }, (_, index) => shiftKey(start, index))
}

/** 月历网格（周一起始）。每个格子：{ key, day, inMonth }。 */
export function monthGrid(year: number, month: number): { key: string; day: number; inMonth: boolean }[][] {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const start = new Date(year, month, 1 - offset)
  const last = new Date(year, month + 1, 0)
  const total = Math.ceil((offset + last.getDate()) / 7) * 7
  const cells: { key: string; day: number; inMonth: boolean }[] = []
  for (let index = 0; index < total; index += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
    cells.push({
      key: dateKey(date),
      day: date.getDate(),
      inMonth: date.getMonth() === month && date.getFullYear() === year,
    })
  }
  const weeks: (typeof cells)[] = []
  for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7))
  return weeks
}

export function monthTitle(year: number, month: number): string {
  return `${year}年${month + 1}月`
}

const WEEKDAY_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

export function formatDay(key: string): string {
  const date = parseKey(key)
  return `${date.getMonth() + 1} 月 ${date.getDate()} 日 ${WEEKDAY_NAMES[date.getDay()]}`
}

export function formatFullDay(key: string): string {
  const date = parseKey(key)
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 · ${WEEKDAY_NAMES[date.getDay()]}`
}

export function formatShortDay(key: string): string {
  const date = parseKey(key)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

/* ------------------------------------------------------------------ 存储 */

function normalize(raw: unknown): StudyState {
  if (!raw || typeof raw !== 'object') return EMPTY
  const data = raw as Partial<StudyState>

  const checkins: Record<string, CheckInRecord> = {}
  for (const [key, value] of Object.entries(data.checkins ?? {})) {
    if (!value || typeof value !== 'object') continue
    const record = value as Partial<CheckInRecord>
    const minutes = Number(record.minutes)
    checkins[key] = {
      note: typeof record.note === 'string' ? record.note : '',
      minutes: Number.isFinite(minutes) && minutes > 0 ? Math.round(minutes) : 0,
      at: typeof record.at === 'string' ? record.at : '',
    }
  }

  const read: Record<string, string> = {}
  for (const [key, value] of Object.entries(data.read ?? {})) {
    if (typeof value === 'string') read[key] = value
  }

  const tasks: Record<string, StudyTask[]> = {}
  for (const [key, value] of Object.entries(data.tasks ?? {})) {
    if (!Array.isArray(value)) continue
    tasks[key] = value
      .filter((item): item is StudyTask => Boolean(item) && typeof item === 'object' && typeof (item as StudyTask).text === 'string')
      .map((item) => ({ id: String(item.id), text: item.text, done: Boolean(item.done) }))
  }

  const planRaw = (data.plan ?? {}) as Partial<StudyPlan>
  const plan: StudyPlan = {
    items: Array.isArray(planRaw.items)
      ? planRaw.items
          .filter(
            (item): item is StudyPlanItem =>
              Boolean(item) && typeof item === 'object' && typeof (item as StudyPlanItem).text === 'string',
          )
          .map((item) => ({
            id: String(item.id),
            text: item.text,
            ...(typeof item.noteKey === 'string' && item.noteKey ? { noteKey: item.noteKey } : {}),
            done: Boolean(item.done),
          }))
      : [],
    day: typeof planRaw.day === 'string' ? planRaw.day : '',
  }

  const goal = Number(data.goal)
  const fontSize = data.settings?.fontSize
  return {
    checkins,
    read,
    tasks,
    plan,
    goal: Number.isFinite(goal) ? Math.min(7, Math.max(1, Math.round(goal))) : 5,
    settings: { fontSize: fontSize === 'sm' || fontSize === 'lg' ? fontSize : 'md' },
  }
}

let cache: StudyState | null = null

function readStorage(): StudyState {
  if (typeof window === 'undefined') return EMPTY
  try {
    const raw = window.localStorage.getItem(STUDY_STORAGE_KEY)
    return raw ? normalize(JSON.parse(raw)) : EMPTY
  } catch {
    return EMPTY
  }
}

/** 当前状态。同一份数据在两次写入之间返回同一个对象，useSyncExternalStore 才不会反复重渲染。 */
export function getStudyState(): StudyState {
  if (cache === null) cache = readStorage()
  return cache
}

function commit(next: StudyState): void {
  cache = next
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // 隐私模式或存储已满：仍然更新内存里的状态，本次会话内可用。
  }
  window.dispatchEvent(new CustomEvent(STUDY_CHANGE_EVENT))
}

export function subscribeStudy(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const onChange = () => {
    cache = null
    listener()
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STUDY_STORAGE_KEY) {
      cache = null
      listener()
    }
  }
  window.addEventListener(STUDY_CHANGE_EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(STUDY_CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

/** 订阅学习记录。服务端渲染时返回空状态，水合后再读到本地数据。 */
export function useStudy(): StudyState {
  return useSyncExternalStore(subscribeStudy, getStudyState, () => EMPTY)
}

/**
 * 今天的日期键；水合之前是 null。
 *
 * 构建时的「今天」和读者打开页面时的「今天」可能不是同一天，所以日期相关的
 * 界面都等挂载后再渲染，避免水合不一致。
 */
export function useToday(): string | null {
  const [today, setToday] = useState<string | null>(null)
  useEffect(() => setToday(todayKey()), [])
  return today
}

/* ------------------------------------------------------------------ 写入 */

export function checkIn(input: { note?: string; minutes?: number } = {}, date: string = todayKey()): void {
  const state = getStudyState()
  const previous = state.checkins[date]
  commit({
    ...state,
    checkins: {
      ...state.checkins,
      [date]: {
        note: input.note ?? previous?.note ?? '',
        minutes: input.minutes ?? previous?.minutes ?? 0,
        at: previous?.at || new Date().toISOString(),
      },
    },
  })
}

export function undoCheckIn(date: string = todayKey()): void {
  const state = getStudyState()
  if (!state.checkins[date]) return
  const checkins = { ...state.checkins }
  delete checkins[date]
  commit({ ...state, checkins })
}

export function toggleRead(noteKey: string): void {
  const state = getStudyState()
  const read = { ...state.read }
  if (read[noteKey]) delete read[noteKey]
  else read[noteKey] = todayKey()
  commit({ ...state, read })
}

function newTaskId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function addTask(text: string, date: string = todayKey()): void {
  const trimmed = text.trim()
  if (!trimmed) return
  const state = getStudyState()
  const list = state.tasks[date] ?? []
  commit({
    ...state,
    tasks: { ...state.tasks, [date]: [...list, { id: newTaskId(), text: trimmed, done: false }] },
  })
}

export function toggleTask(id: string, date: string = todayKey()): void {
  const state = getStudyState()
  const list = state.tasks[date]
  if (!list) return
  commit({
    ...state,
    tasks: { ...state.tasks, [date]: list.map((task) => (task.id === id ? { ...task, done: !task.done } : task)) },
  })
}

export function removeTask(id: string, date: string = todayKey()): void {
  const state = getStudyState()
  const list = state.tasks[date]
  if (!list) return
  commit({ ...state, tasks: { ...state.tasks, [date]: list.filter((task) => task.id !== id) } })
}

export function setGoal(goal: number): void {
  commit({ ...getStudyState(), goal: Math.min(7, Math.max(1, Math.round(goal))) })
}

export function setFontSize(size: FontSize): void {
  const state = getStudyState()
  commit({ ...state, settings: { ...state.settings, fontSize: size } })
}

/** 导出全部学习记录（JSON 字符串），用于备份。 */
export function exportStudy(): string {
  return JSON.stringify(getStudyState(), null, 2)
}

/** 导入备份；格式不对时抛错，调用方负责提示。 */
export function importStudy(json: string): void {
  const parsed = JSON.parse(json)
  if (!parsed || typeof parsed !== 'object' || typeof parsed.checkins !== 'object') {
    throw new Error('不是有效的学习数据文件')
  }
  commit(normalize(parsed))
}

/** 清空全部学习记录（不可恢复，调用方要先确认）。 */
export function resetStudy(): void {
  commit(emptyState())
}

/** 某一天标记为已读的笔记 key（`分类/slug`）。 */
export function readOn(state: StudyState, date: string): string[] {
  return Object.entries(state.read)
    .filter(([, day]) => day === date)
    .map(([key]) => key)
}

/* ------------------------------------------------------------------ 今日计划 */

/**
 * 今日计划条目。勾选只在 `plan.day` 等于今天时有效：
 * 换天后条目保留，勾选全部回到未完成（不写盘，下次写入时才落库）。
 */
export function planItems(state: StudyState, today: string = todayKey()): StudyPlanItem[] {
  const plan = state.plan ?? { items: [], day: '' }
  const fresh = plan.day === today
  return plan.items.map((item) => ({ ...item, done: fresh ? item.done : false }))
}

function planOf(state: StudyState, today: string): StudyPlan {
  return { items: planItems(state, today), day: today }
}

export function addPlanItem(text: string, noteKey?: string, today: string = todayKey()): void {
  const trimmed = text.trim()
  if (!trimmed) return
  const state = getStudyState()
  const plan = planOf(state, today)
  commit({
    ...state,
    plan: {
      day: today,
      items: [...plan.items, { id: newTaskId(), text: trimmed, ...(noteKey ? { noteKey } : {}), done: false }],
    },
  })
}

export function togglePlanItem(id: string, today: string = todayKey()): void {
  const state = getStudyState()
  const plan = planOf(state, today)
  if (!plan.items.some((item) => item.id === id)) return
  commit({
    ...state,
    plan: {
      day: today,
      items: plan.items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    },
  })
}

export function removePlanItem(id: string, today: string = todayKey()): void {
  const state = getStudyState()
  const plan = planOf(state, today)
  commit({ ...state, plan: { day: today, items: plan.items.filter((item) => item.id !== id) } })
}

/* ------------------------------------------------------------------ 统计 */

/** 连续打卡天数。今天还没打卡时，从昨天往前数（今天结束前连续记录不算断）。 */
export function streakOf(state: StudyState, today: string = todayKey()): number {
  let cursor = state.checkins[today] ? today : shiftKey(today, -1)
  let count = 0
  while (state.checkins[cursor]) {
    count += 1
    cursor = shiftKey(cursor, -1)
  }
  return count
}

export function longestStreakOf(state: StudyState): number {
  let best = 0
  let run = 0
  let previous = ''
  for (const key of Object.keys(state.checkins).sort()) {
    run = previous && shiftKey(previous, 1) === key ? run + 1 : 1
    best = Math.max(best, run)
    previous = key
  }
  return best
}

export function totalCheckIns(state: StudyState): number {
  return Object.keys(state.checkins).length
}

export function monthCount(state: StudyState, today: string = todayKey()): number {
  const prefix = today.slice(0, 8)
  return Object.keys(state.checkins).filter((key) => key.startsWith(prefix)).length
}

export function weekCount(state: StudyState, today: string = todayKey()): number {
  return weekKeys(today).filter((key) => state.checkins[key]).length
}

export function readCount(state: StudyState): number {
  return Object.keys(state.read).length
}

export function isRead(state: StudyState, noteKey: string): boolean {
  return Boolean(state.read[noteKey])
}

/** 热力图强度：0 没有打卡，越高代表学得越久。 */
export function tierOf(record: CheckInRecord | undefined): number {
  if (!record) return 0
  const minutes = record.minutes
  if (!minutes) return 2
  if (minutes < 20) return 1
  if (minutes < 45) return 2
  if (minutes < 90) return 3
  if (minutes < 150) return 4
  return 5
}

export function formatMinutes(minutes: number): string {
  if (!minutes) return '未记时长'
  if (minutes < 60) return `${minutes} 分钟`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} 小时 ${rest} 分` : `${hours} 小时`
}
