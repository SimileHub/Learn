import { useEffect } from 'react'
import { useStudy } from '@/lib/study'

/**
 * 把「已读」状态写到列表里带 data-note-key 的行上。
 *
 * 列表本身是构建时生成的静态 HTML，这里只翻转一个属性，
 * 具体的显示由 styles/widgets.css 决定。
 */
export function ReadStateSync() {
  const state = useStudy()

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>('[data-note-key]')
    nodes.forEach((node) => {
      const key = node.dataset.noteKey
      if (key && state.read[key]) node.setAttribute('data-read', 'true')
      else node.removeAttribute('data-read')
    })
  }, [state])

  return null
}
