import { useState } from 'react'
import {
  RiAddLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCalendarCheckLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiEditLine,
  RiTrophyLine,
} from '@remixicon/react'
import { Chip } from '@/components/base/badges/chip'
import { Button } from '@/components/base/buttons/button'
import { Checkbox } from '@/components/base/checkbox/checkbox'
import { Input } from '@/components/base/input/input'
import { AlertDialog } from '@/components/base/modal/modal'
import { toast } from '@/components/base/toast/toast'
import { cx } from '@/utils/cx'
import {
  addTask,
  formatDay,
  formatFullDay,
  formatMinutes,
  longestStreakOf,
  monthTitle,
  parseKey,
  readOn,
  removeTask,
  streakOf,
  todayKey,
  toggleTask,
  totalCheckIns,
  undoCheckIn,
  useStudy,
  useToday,
} from '@/lib/study'
import { CheckInModal, type CheckInNote } from './CheckInModal'
import { MonthCalendar } from './MonthCalendar'

const MILESTONES = [3, 7, 14, 21, 30, 60, 100]

/**
 * 每日打卡页：月历 + 选中日详情 + 统计与里程碑 + 最近记录 + 今日任务。
 * 日期相关的界面等挂载后才渲染（useToday），避免水合不一致。
 */
export function CheckInBoard({ notes }: { notes: CheckInNote[] }) {
  const state = useStudy()
  const today = useToday()
  const [cursor, setCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [selected, setSelected] = useState(() => todayKey())
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [taskText, setTaskText] = useState('')

  if (!today) return <div className="h-96" />

  const record = state.checkins[selected]
  const keys = Object.keys(state.checkins)
  const streak = streakOf(state, today)
  const longest = longestStreakOf(state)
  const monthCount = keys.filter((key) => {
    const date = parseKey(key)
    return date.getFullYear() === cursor.year && date.getMonth() === cursor.month
  }).length
  const history = [...keys].sort().reverse().slice(0, 10)
  const now = parseKey(today)
  const atCurrentMonth = cursor.year === now.getFullYear() && cursor.month === now.getMonth()
  const readNotes = readOn(state, selected)
  const tasks = state.tasks[today] ?? []

  function shiftMonth(delta: number) {
    const date = new Date(cursor.year, cursor.month + delta, 1)
    setCursor({ year: date.getFullYear(), month: date.getMonth() })
  }

  function remove() {
    undoCheckIn(selected)
    toast.success('已删除这一天的打卡记录')
  }

  const tiles = [
    { label: '连续打卡', value: streak },
    { label: '最长连续', value: longest },
    { label: '累计打卡', value: totalCheckIns(state) },
    { label: '本月打卡', value: monthCount },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-12">
        <section className="rounded-3xl bg-background-secondary-default p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-title-2-semibold text-text-primary">{monthTitle(cursor.year, cursor.month)}</h2>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={RiArrowLeftSLine}
                aria-label="上个月"
                onClick={() => shiftMonth(-1)}
              />
              <Button
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={RiArrowRightSLine}
                aria-label="下个月"
                disabled={atCurrentMonth}
                onClick={() => shiftMonth(1)}
              />
            </div>
          </div>
          <div className="mt-4">
            <MonthCalendar
              year={cursor.year}
              month={cursor.month}
              checkins={state.checkins}
              selected={selected}
              onSelect={setSelected}
              today={today}
            />
          </div>
          <p className="mt-3 text-caption-1-regular text-text-tertiary">
            本月打卡 {monthCount} 天 · 点日期查看详情，漏掉的日子可以补卡。
          </p>
        </section>

        <div className="space-y-4 lg:col-span-5">
          <section className="rounded-3xl bg-background-secondary-default p-5">
            <p className="text-caption-1-medium text-text-tertiary">{formatFullDay(selected)}</p>
            {record ? (
              <>
                <p className="mt-1 text-title-2-semibold text-text-primary">已打卡 · {record.minutes} 分钟</p>
                {record.note && <p className="mt-2 text-body-regular text-text-secondary">{record.note}</p>}
                {readNotes.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {readNotes.map((key) => {
                      const note = notes.find((item) => item.key === key)
                      return (
                        <Chip key={key} variant="subtle" color="blue">
                          {note?.title ?? key}
                        </Chip>
                      )
                    })}
                  </div>
                )}
                <div className="mt-4 flex items-center gap-2">
                  <Button variant="secondary" size="small" leadingIcon={RiEditLine} onClick={() => setModalOpen(true)}>
                    编辑
                  </Button>
                  <Button variant="ghost" size="small" leadingIcon={RiDeleteBinLine} onClick={() => setConfirmOpen(true)}>
                    删除
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="mt-1 text-title-2-semibold text-text-primary">
                  {selected === today ? '今天还没打卡' : '这一天没有打卡'}
                </p>
                <p className="mt-1 text-body-regular text-text-secondary">
                  {selected === today ? '读了一篇？记一笔，连续天数会接着算。' : '可以补卡，补上之后连续天数会重新计算。'}
                </p>
                <Button className="mt-4" leadingIcon={RiCalendarCheckLine} onClick={() => setModalOpen(true)}>
                  {selected === today ? '今日打卡' : '补打卡'}
                </Button>
              </>
            )}
          </section>

          <section className="rounded-3xl bg-background-secondary-default p-5">
            <dl className="grid grid-cols-2 gap-2">
              {tiles.map((tile) => (
                <div key={tile.label} className="rounded-2xl bg-background-primary-default p-3 shadow-card">
                  <dt className="text-caption-1-medium text-text-tertiary">{tile.label}</dt>
                  <dd className="mt-1 text-title-1-semibold text-text-primary">
                    {tile.value}
                    <span className="ms-1 text-caption-1-regular text-text-tertiary">天</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-4">
              <p className="flex items-center gap-1.5 text-caption-1-semibold text-text-tertiary">
                <RiTrophyLine className="size-4" aria-hidden />
                连续打卡里程碑
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MILESTONES.map((days) => (
                  <span
                    key={days}
                    className={cx(
                      'rounded-full px-2.5 py-1 text-caption-1-medium',
                      longest >= days
                        ? 'bg-status-lime-background text-status-lime-text'
                        : 'bg-background-primary-default text-text-tertiary',
                    )}
                  >
                    {days} 天
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">最近记录</h2>
        {history.length === 0 ? (
          <p className="mt-3 text-body-regular text-text-secondary">还没有打卡记录。今天读一篇，然后打个卡吧。</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {history.map((key) => {
              const item = state.checkins[key]
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => {
                      const date = parseKey(key)
                      setCursor({ year: date.getFullYear(), month: date.getMonth() })
                      setSelected(key)
                    }}
                    className="flex w-full flex-col gap-1.5 rounded-2xl bg-background-primary-default p-3.5 text-start shadow-card transition-colors outline-none hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <span className="flex w-full items-center justify-between gap-3">
                      <span className="text-body-medium text-text-primary">{formatDay(key)}</span>
                      <span className="text-caption-1-medium text-text-tertiary">{formatMinutes(item.minutes)}</span>
                    </span>
                    {item.note && <span className="text-body-regular text-text-secondary">{item.note}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-title-3-semibold text-text-primary">今日任务</h2>
          <Chip variant="caption" color="neutral">
            {tasks.filter((task) => task.done).length} / {tasks.length}
          </Chip>
        </div>
        <form
          className="mt-4 flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            addTask(taskText, today)
            setTaskText('')
          }}
        >
          <Input
            aria-label="新增任务"
            placeholder="今天要做什么？"
            value={taskText}
            onChange={(value) => setTaskText(value)}
            className="min-w-0 flex-1"
          />
          <Button
            type="submit"
            variant="secondary"
            size="medium"
            iconOnly
            leadingIcon={RiAddLine}
            aria-label="添加任务"
            disabled={!taskText.trim()}
          />
        </form>
        {tasks.length ? (
          <ul className="mt-3 space-y-1">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-2 rounded-2lg px-1 py-1 hover:bg-background-secondary-hover"
              >
                <Checkbox size="sm" isSelected={task.done} onChange={() => toggleTask(task.id, today)} className="min-w-0">
                  <span className={cx('text-body-regular', task.done ? 'text-text-tertiary line-through' : 'text-text-primary')}>
                    {task.text}
                  </span>
                </Checkbox>
                <Button
                  variant="ghost"
                  size="xs"
                  iconOnly
                  leadingIcon={RiCloseLine}
                  aria-label={`删除任务 ${task.text}`}
                  onClick={() => removeTask(task.id, today)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-body-regular text-text-tertiary">还没有任务，写一条今天想完成的事。</p>
        )}
      </section>

      <CheckInModal isOpen={modalOpen} onOpenChange={setModalOpen} dateKey={selected} notes={notes} />
      <AlertDialog
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="删除这一天的打卡记录？"
        description="删除后连续天数会重新计算，这个操作无法撤销。"
        confirmLabel="删除"
        cancelLabel="取消"
        onConfirm={remove}
      />
    </div>
  )
}
