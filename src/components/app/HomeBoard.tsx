import { useState } from 'react'
import {
  RiAddLine,
  RiArrowRightLine,
  RiBookOpenLine,
  RiCalendarCheckLine,
  RiCheckLine,
  RiCloseLine,
  RiFireLine,
  RiStackLine,
  RiTimeLine,
} from '@remixicon/react'
import { StatCards, type Stat } from '@/components/application/dashboard/stat-cards'
import { Button } from '@/components/base/buttons/button'
import { Checkbox } from '@/components/base/checkbox/checkbox'
import { Input } from '@/components/base/input/input'
import { ProgressBar } from '@/components/base/progress/progress'
import { toast } from '@/components/base/toast/toast'
import { cx } from '@/utils/cx'
import {
  addPlanItem,
  checkIn,
  formatFullDay,
  longestStreakOf,
  planItems,
  readCount,
  removePlanItem,
  streakOf,
  togglePlanItem,
  totalCheckIns,
  undoCheckIn,
  useStudy,
  useToday,
  weekCount,
} from '@/lib/study'
import { CategoryBadge } from './CategoryBadge'
import { Heatmap, HeatmapLegend } from './Heatmap'

export interface HomeNote {
  key: string
  title: string
  summary: string
  href: string
  minutes: number
  categoryTitle: string
  categoryIndex: number
  accent?: string
}

interface HomeBoardProps {
  notes: HomeNote[]
  categories: number
  base: string
}

function greeting(hour: number): string {
  if (hour < 6) return '凌晨好'
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

/** 今日计划圆环：已完成 / 条目数。 */
function GoalRing({ done, total }: { done: number; total: number }) {
  const size = 132
  const stroke = 10
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const ratio = total > 0 ? Math.min(1, done / total) : 0

  return (
    <div className="relative flex size-33 shrink-0 items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90 text-accent-500" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-background-tertiary-default"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke="currentColor"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-title-1-semibold text-text-primary tabular-nums">
          {done}
          <span className="text-body-regular text-text-tertiary">/{total}</span>
        </span>
        <span className="text-caption-1-regular text-text-tertiary">今日计划</span>
      </div>
    </div>
  )
}

/**
 * 首页上半部分：问候与今日计划圆环、指标行、继续学习、今日计划、打卡记录。
 * 笔记数据在构建时传入并由 React 在服务端渲染成 HTML；计划、打卡与已读状态来自浏览器本地。
 */
export function HomeBoard({ notes, categories, base }: HomeBoardProps) {
  const state = useStudy()
  const today = useToday()
  const ready = today !== null
  const [draft, setDraft] = useState('')

  const checked = ready ? Boolean(state.checkins[today]) : false
  const streak = ready ? streakOf(state, today) : 0
  const total = totalCheckIns(state)
  const longest = longestStreakOf(state)
  const week = ready ? weekCount(state, today) : 0
  const read = readCount(state)

  const items = ready ? planItems(state, today) : []
  const doneCount = items.filter((item) => item.done).length
  const notesByKey = new Map(notes.map((note) => [note.key, note]))
  const planned = new Set(items.map((item) => item.noteKey).filter((key): key is string => Boolean(key)))
  const suggestions = notes.filter((note) => !state.read[note.key] && !planned.has(note.key)).slice(0, 3)
  const current = notes.find((note) => !state.read[note.key]) ?? notes[0]
  const next = notes
    .filter((note) => !state.read[note.key] && note.key !== current?.key)
    .slice(0, 3)

  const byCategory = new Map<string, { total: number; read: number }>()
  for (const note of notes) {
    const entry = byCategory.get(note.categoryTitle) ?? { total: 0, read: 0 }
    entry.total += 1
    if (state.read[note.key]) entry.read += 1
    byCategory.set(note.categoryTitle, entry)
  }
  const finishedCategories = [...byCategory.values()].filter((entry) => entry.total > 0 && entry.read === entry.total).length

  const headline = !ready
    ? '欢迎回来'
    : items.length > 0
      ? `${greeting(new Date().getHours())}，今天有 ${items.length} 项计划`
      : `${greeting(new Date().getHours())}，今天还没排计划`

  const stats: Stat[] = [
    {
      icon: RiFireLine,
      label: '连续打卡',
      value: String(streak),
      delta: checked ? '今日已打卡' : '今日未打卡',
      deltaColor: 'neutral',
    },
    {
      icon: RiCalendarCheckLine,
      label: '累计打卡',
      value: String(total),
      delta: `最长 ${longest} 天`,
      deltaColor: 'neutral',
    },
    {
      icon: RiBookOpenLine,
      label: '已读笔记',
      value: `${read} / ${notes.length}`,
      delta: `${notes.length ? Math.round((read / notes.length) * 100) : 0}%`,
      deltaColor: 'neutral',
    },
    {
      icon: RiStackLine,
      label: '读完分类',
      value: String(finishedCategories),
      delta: `共 ${categories} 个`,
      deltaColor: 'neutral',
    },
  ]

  const secondaryLink = cx(
    'inline-flex h-9 items-center gap-1 rounded-2lg bg-background-primary-default px-3 text-body-medium text-accent-500 shadow-card',
    'transition-colors hover:bg-background-primary-hover',
    'outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
  )

  return (
    <div className="space-y-6">
      <section className="hero-surface rounded-3xl bg-background-secondary-default p-6 sm:p-8 lg:p-10">
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-caption-1-medium text-text-tertiary">{today ? formatFullDay(today) : ' '}</p>
            <h1 className="mt-2 text-display-4-semibold text-text-primary sm:text-display-3-semibold">{headline}</h1>
            <p className="mt-3 max-w-xl text-body-regular text-text-secondary">
              {items.length > 0
                ? `已完成 ${doneCount} / ${items.length} 项。读完记得打个卡。`
                : '在「今日计划」里写一条今天想完成的事，或者挑一篇没读的笔记加进来。'}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Button
                variant={checked ? 'secondary' : 'primary'}
                size="medium"
                leadingIcon={checked ? RiCheckLine : RiCalendarCheckLine}
                disabled={!ready}
                onClick={() => {
                  if (!today) return
                  if (checked) {
                    undoCheckIn(today)
                    toast('已撤销今天的打卡')
                  } else {
                    checkIn({}, today)
                    toast.success('打卡成功', { description: `连续 ${streak + 1} 天` })
                  }
                }}
              >
                {checked ? '今日已打卡' : '今日打卡'}
              </Button>
              {current && (
                <a href={current.href} className={secondaryLink}>
                  继续读：{current.title}
                  <RiArrowRightLine className="size-4 shrink-0" aria-hidden />
                </a>
              )}
            </div>
          </div>
          <GoalRing done={doneCount} total={items.length} />
        </div>
      </section>

      <StatCards stats={stats} columns={4} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="flex flex-col rounded-3xl bg-background-secondary-default p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-title-2-semibold text-text-primary">继续学习</h2>
            <a href={`${base}/search/`} className="text-body-2-regular text-text-tertiary hover:text-text-primary">
              全部笔记
            </a>
          </div>
          {current ? (
            <div className="mt-4 rounded-2xl bg-background-inner-default p-5 shadow-card">
              <div className="flex items-center gap-2.5">
                <CategoryBadge index={current.categoryIndex} accent={current.accent} />
                <span className="truncate text-caption-1-medium text-text-tertiary">{current.categoryTitle}</span>
              </div>
              <h3 className="mt-3 text-title-1-semibold text-text-primary">{current.title}</h3>
              {current.summary && (
                <p className="mt-2 text-body-regular text-text-secondary">{current.summary}</p>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href={current.href}
                  className={cx(
                    'inline-flex h-9 items-center gap-1 rounded-2lg bg-linear-to-b from-accent-500 to-accent-600 px-3 text-body-medium text-white',
                    'transition-opacity hover:opacity-90',
                    'outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring',
                  )}
                >
                  开始阅读
                  <RiArrowRightLine className="size-4 shrink-0" aria-hidden />
                </a>
                <span className="flex items-center gap-1 text-caption-1-regular text-text-tertiary">
                  <RiTimeLine className="size-3.5" aria-hidden />
                  约 {current.minutes} 分钟
                </span>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-body-regular text-text-tertiary">还没有笔记。</p>
          )}

          {next.length > 0 && (
            <div className="mt-5">
              <p className="text-caption-1-semibold text-text-tertiary">接下来读</p>
              <ul className="mt-2 space-y-1.5">
                {next.map((note) => (
                  <li key={note.key}>
                    <a
                      href={note.href}
                      className="group flex w-full items-center gap-3 rounded-2xl bg-background-inner-default p-2.5 shadow-card transition-colors outline-none hover:bg-background-tertiary-default focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                    >
                      <CategoryBadge index={note.categoryIndex} accent={note.accent} className="size-6" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body-2-medium text-text-primary">{note.title}</span>
                        <span className="block truncate text-caption-2-regular text-text-tertiary">
                          {note.categoryTitle} · 约 {note.minutes} 分钟
                        </span>
                      </span>
                      <RiArrowRightLine
                        className="size-4 shrink-0 text-foreground-icon-tertiary transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-auto pt-5" data-pagefind-ignore>
            <ProgressBar
              label="已读进度"
              value={read}
              maxValue={Math.max(1, notes.length)}
              valueLabel={`${read} / ${notes.length} 篇`}
              size="md"
            />
          </div>
        </section>

        <section className="flex flex-col rounded-3xl bg-background-secondary-default p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-title-2-semibold text-text-primary">今日计划</h2>
            <span className="text-caption-1-regular text-text-tertiary tabular-nums">
              已完成 {doneCount} / {items.length}
            </span>
          </div>

          <form
            className="mt-4 flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              if (!today) return
              addPlanItem(draft, undefined, today)
              setDraft('')
            }}
          >
            <Input
              aria-label="新增计划"
              placeholder="今天要做什么？"
              value={draft}
              onChange={(value) => setDraft(value)}
              className="min-w-0 flex-1"
            />
            <Button
              type="submit"
              variant="secondary"
              size="medium"
              iconOnly
              leadingIcon={RiAddLine}
              aria-label="添加计划"
              disabled={!ready || !draft.trim()}
            />
          </form>

          {items.length > 0 ? (
            <ul className="mt-3 space-y-1">
              {items.map((item) => {
                const note = item.noteKey ? notesByKey.get(item.noteKey) : undefined
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-2lg px-1 py-1 hover:bg-background-secondary-hover"
                  >
                    <Checkbox
                      size="sm"
                      isSelected={item.done}
                      onChange={() => today && togglePlanItem(item.id, today)}
                      className="min-w-0"
                    >
                      <span className={cx('text-body-regular', item.done ? 'text-text-tertiary line-through' : 'text-text-primary')}>
                        {item.text}
                      </span>
                    </Checkbox>
                    <span className="flex shrink-0 items-center gap-1">
                      {note && (
                        <a
                          href={note.href}
                          aria-label={`打开笔记 ${note.title}`}
                          title="打开笔记"
                          className="flex size-7 items-center justify-center rounded-lg text-foreground-icon-tertiary transition-colors hover:bg-background-tertiary-default hover:text-text-primary"
                        >
                          <RiBookOpenLine className="size-4" aria-hidden />
                        </a>
                      )}
                      <Button
                        variant="ghost"
                        size="xs"
                        iconOnly
                        leadingIcon={RiCloseLine}
                        aria-label={`删除计划 ${item.text}`}
                        onClick={() => today && removePlanItem(item.id, today)}
                      />
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-3 text-body-regular text-text-tertiary">
              还没有计划。写一条今天想完成的事，或者从下面挑一篇没读的笔记。
            </p>
          )}

          {suggestions.length > 0 && (
            <div className="mt-4 border-t border-separator-border pt-3">
              <p className="text-caption-1-semibold text-text-tertiary">没读的笔记</p>
              <ul className="mt-2 space-y-1.5">
                {suggestions.map((note) => (
                  <li key={note.key}>
                    <button
                      type="button"
                      onClick={() => today && addPlanItem(note.title, note.key, today)}
                      className="group flex w-full items-center gap-2.5 rounded-2xl bg-background-inner-default p-2.5 text-start shadow-card transition-colors outline-none hover:bg-background-tertiary-default focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                    >
                      <CategoryBadge index={note.categoryIndex} accent={note.accent} className="size-6" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body-2-medium text-text-primary">{note.title}</span>
                        <span className="block truncate text-caption-2-regular text-text-tertiary">
                          {note.categoryTitle} · 约 {note.minutes} 分钟
                        </span>
                      </span>
                      <RiAddLine
                        className="size-4 shrink-0 text-foreground-icon-tertiary transition-transform group-hover:scale-110"
                        aria-hidden
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-auto pt-5" data-pagefind-ignore>
            <div className="border-t border-separator-border pt-4">
              <ProgressBar
                label="本周目标"
                value={week}
                maxValue={Math.max(1, state.goal)}
                valueLabel={`${week} / ${state.goal} 天`}
                size="md"
              />
              <a
                href={`${base}/checkin/`}
                className="mt-3 inline-flex items-center gap-1 text-body-2-regular text-text-tertiary transition-colors hover:text-text-primary"
              >
                去打卡页看日历
                <RiArrowRightLine className="size-3.5 shrink-0" aria-hidden />
              </a>
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-3xl bg-background-secondary-default p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-title-2-semibold text-text-primary">打卡记录</h2>
          <a href={`${base}/checkin/`} className="text-body-2-regular text-text-tertiary hover:text-text-primary">
            查看日历
          </a>
        </div>
        <div className="mt-4">
          {today ? <Heatmap state={state} today={today} weeks={52} cell="0.75rem" gap="0.1875rem" /> : <div className="h-24" />}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-caption-1-regular text-text-tertiary">近一年 · 共 {total} 天</span>
          <HeatmapLegend />
        </div>
      </section>
    </div>
  )
}
