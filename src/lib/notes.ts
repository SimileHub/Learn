import matter from 'gray-matter'
import { Marked } from 'marked'
import { categoryMeta } from '@/data/categories'
import { expandDisplayMath, mathExtensions } from './math'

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

export interface NoteHeading {
  id: string
  text: string
  /** 2 = h2，3 = h3 */
  depth: number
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

/** 全部笔记按日期从新到旧，用于首页的「最近更新」。 */
export function recentNotes(limit = 5): Note[] {
  return [...notes]
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
    .slice(0, limit)
}

/** 估算阅读时间（分钟）：按中文阅读速度粗略估算，只用于展示。 */
export function readingMinutes(note: Note): number {
  const chars = note.body.replace(/\s+/g, '').length
  return Math.max(1, Math.round(chars / 400))
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
}

// 公式渲染：行内代码会自动识别数学片段并交给 KaTeX；也支持 $...$ / $$...$$。
const markdown = new Marked({ extensions: mathExtensions })

/**
 * Markdown → HTML，并给正文里的 h2 / h3 加上锚点 id。
 * 返回的 headings 直接用来渲染文章页的目录。
 */
export function renderNote(note: Note): { html: string; headings: NoteHeading[] } {
  const raw = markdown.parse(expandDisplayMath(note.body)) as string
  const headings: NoteHeading[] = []
  const used = new Map<string, number>()

  const html = raw.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_match, depth: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, '').trim()
    const base = slugify(text) || 'section'
    const seen = used.get(base) ?? 0
    used.set(base, seen + 1)
    const id = seen ? `${base}-${seen + 1}` : base
    headings.push({ id, text, depth: Number(depth) })
    return `<h${depth} id="${id}">${inner}</h${depth}>`
  })

  return { html, headings }
}
