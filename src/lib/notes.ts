import matter from 'gray-matter'
import { categoryMeta } from '@/data/categories'

export interface Note {
  category: string
  slug: string
  title: string
  summary: string
  date: string
  order: number
  tags: string[]
  body: string
}

// 构建时把 content/ 下所有 Markdown 读进来；新增文件夹不用改代码。
const files = import.meta.glob('../../content/**/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

function parseNote(path: string, raw: string): Note {
  const relative = path.replace('../../content/', '')
  const parts = relative.split('/')
  const file = parts.pop()!.replace(/\.md$/, '')
  const category = parts.join('/') || 'uncategorized'
  const { data, content } = matter(raw)
  const rawDate = data.date
  const date =
    rawDate == null
      ? ''
      : rawDate instanceof Date
        ? rawDate.toISOString().slice(0, 10)
        : String(rawDate).slice(0, 10)

  return {
    category,
    slug: String(data.slug ?? file),
    title: String(data.title ?? file),
    summary: String(data.summary ?? ''),
    date,
    order: Number(data.order ?? 0),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    body: content,
  }
}

export const notes: Note[] = Object.entries(files).map(([path, raw]) => parseNote(path, raw))

export const categoryIds: string[] = [...new Set(notes.map((note) => note.category))].sort(
  (a, b) => categoryMeta(a).order - categoryMeta(b).order || a.localeCompare(b),
)

export function notesOf(category: string): Note[] {
  return notes
    .filter((note) => note.category === category)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
}

export function noteCount(category: string): number {
  return notes.filter((note) => note.category === category).length
}

export function findNote(category: string, slug: string): Note | undefined {
  return notes.find((note) => note.category === category && note.slug === slug)
}
