import { useEffect, useState } from 'react'
import { RiCalendarCheckLine } from '@remixicon/react'
import { Chip } from '@/components/base/badges/chip'
import { Button } from '@/components/base/buttons/button'
import { Input } from '@/components/base/input/input'
import { Modal, ModalBody, ModalFooter, ModalHeader } from '@/components/base/modal/modal'
import { Textarea } from '@/components/base/textarea/textarea'
import { toast } from '@/components/base/toast/toast'
import { checkIn, formatDay, getStudyState, readOn, streakOf, todayKey, useStudy } from '@/lib/study'

export interface CheckInNote {
  key: string
  title: string
  href: string
}

/** 打卡 / 补卡 / 编辑打卡记录。日期由外部传入，所以过去的日期也能补。 */
export function CheckInModal({
  isOpen,
  onOpenChange,
  dateKey,
  notes,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  dateKey: string
  notes: CheckInNote[]
}) {
  const state = useStudy()
  const isToday = dateKey === todayKey()
  const read = readOn(state, dateKey)
  const [minutes, setMinutes] = useState('30')
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!isOpen) return
    const record = state.checkins[dateKey]
    setMinutes(String(record?.minutes || 30))
    setNote(record?.note ?? '')
  }, [isOpen, dateKey, state])

  function save(close: () => void) {
    const value = Math.max(1, Math.min(600, Math.round(Number(minutes)) || 0))
    const existed = Boolean(state.checkins[dateKey])
    checkIn({ note: note.trim(), minutes: value }, dateKey)
    const streak = streakOf(getStudyState(), todayKey())
    toast.success(existed ? '打卡记录已更新' : isToday ? '打卡成功' : '补卡成功', {
      description: `连续打卡 ${streak} 天`,
    })
    close()
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="md">
      {({ close }) => (
        <>
          <ModalHeader
            title={isToday ? '今日打卡' : `补打卡 · ${formatDay(dateKey)}`}
            description="记下今天读了什么，连续天数会自动更新。"
            icon={RiCalendarCheckLine}
          />
          <ModalBody className="space-y-4">
            <div>
              <p className="text-body-medium text-text-primary">当天已读的笔记</p>
              {read.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {read.map((key) => (
                    <Chip key={key} variant="subtle" color="blue">
                      {notes.find((item) => item.key === key)?.title ?? key}
                    </Chip>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-body-regular text-text-tertiary">当天还没有标记已读的笔记，也可以直接打卡。</p>
              )}
            </div>
            <Input
              label="学习时长（分钟）"
              type="number"
              inputMode="numeric"
              value={minutes}
              onChange={(value) => setMinutes(value)}
              hint="按实际情况填，不用精确。"
            />
            <Textarea
              label="今日收获"
              placeholder="今天弄懂的一个概念，或踩到的一个坑…"
              rows={3}
              autoResize
              maxRows={6}
              maxLength={280}
              showCount
              value={note}
              onChange={(value) => setNote(value)}
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={close}>
              取消
            </Button>
            <Button onClick={() => save(close)}>确认打卡</Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  )
}
