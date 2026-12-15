import { ProgressBar } from '@/components/base/progress/progress'
import { useStudy } from '@/lib/study'

/** 分类页头部的「已读 x / y 篇」。 */
export function CategoryProgress({ keys }: { keys: string[] }) {
  const state = useStudy()
  const read = keys.filter((key) => state.read[key]).length

  return (
    <div className="w-full sm:w-64" data-pagefind-ignore>
      <ProgressBar
        label="已读"
        value={read}
        maxValue={Math.max(1, keys.length)}
        valueLabel={`${read} / ${keys.length} 篇`}
        size="md"
      />
    </div>
  )
}
