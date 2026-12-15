import { RiCalendarCheckLine, RiCheckDoubleLine, RiCheckLine } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { toast } from '@/components/base/toast/toast'
import { checkIn, isRead, toggleRead, useStudy, useToday } from '@/lib/study'

/** 文章页的「标记已读」，以及今天还没打卡时的「读完打卡」。 */
export function ReadToggle({ noteKey }: { noteKey: string }) {
  const state = useStudy()
  const today = useToday()
  const read = isRead(state, noteKey)
  const checkedToday = today ? Boolean(state.checkins[today]) : true

  return (
    <div className="flex flex-wrap items-center gap-2" data-pagefind-ignore>
      <Button
        variant={read ? 'secondary' : 'primary'}
        size="small"
        leadingIcon={read ? RiCheckDoubleLine : RiCheckLine}
        onClick={() => {
          toggleRead(noteKey)
          toast(read ? '已取消已读标记' : '已标记为已读')
        }}
      >
        {read ? '已读' : '标记已读'}
      </Button>
      {!checkedToday && (
        <Button
          variant="secondary"
          size="small"
          leadingIcon={RiCalendarCheckLine}
          onClick={() => {
            if (!today) return
            checkIn({}, today)
            toast.success('打卡成功')
          }}
        >
          读完打卡
        </Button>
      )}
    </div>
  )
}
