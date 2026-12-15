import { useEffect } from 'react'
import { useStudy } from '@/lib/study'

/** 把设置里的阅读字号写到 `<html data-font-size>`，note.css 据此调整正文大小。 */
export function FontSizeSync() {
  const state = useStudy()
  useEffect(() => {
    document.documentElement.dataset.fontSize = state.settings.fontSize
  }, [state.settings.fontSize])
  return null
}
