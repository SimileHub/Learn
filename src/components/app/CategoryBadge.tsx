import type { CSSProperties } from 'react'
import { cx } from '@/utils/cx'

/**
 * 分类编号徽章（01、02…），颜色取分类自己的 accent。
 * `inverted` 用在选中态的强调色行上。
 */
export function CategoryBadge({
  index,
  accent,
  inverted = false,
  className,
}: {
  index: number
  accent?: string
  inverted?: boolean
  className?: string
}) {
  return (
    <span
      className={cx(
        'flex size-7 shrink-0 items-center justify-center rounded-lg text-caption-1-semibold tabular-nums',
        inverted ? 'bg-white/20 text-white' : 'cat-badge',
        className,
      )}
      style={inverted ? undefined : ({ '--cat-color': accent ?? 'var(--color-accent-500)' } as CSSProperties)}
    >
      {String(index).padStart(2, '0')}
    </span>
  )
}
