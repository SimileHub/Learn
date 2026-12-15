import { useEffect, useState } from 'react'
import { ProgressTrack } from '@/components/base/progress/progress'

/** 文章顶部的阅读进度条，跟着正文滚动。 */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const [percentage, setPercentage] = useState(0)

  useEffect(() => {
    const target = document.getElementById(targetId)
    if (!target) return

    const update = () => {
      const rect = target.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      const value = total <= 0 ? (rect.top < window.innerHeight ? 100 : 0) : (-rect.top / total) * 100
      setPercentage(Math.min(100, Math.max(0, value)))
    }

    update()
    // 页面是在内部滚动容器里滚的，所以用捕获阶段监听所有滚动。
    window.addEventListener('scroll', update, { capture: true, passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, { capture: true })
      window.removeEventListener('resize', update)
    }
  }, [targetId])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <ProgressTrack percentage={percentage} size="sm" className="h-1 rounded-none bg-transparent" />
    </div>
  )
}
