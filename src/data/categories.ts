export interface CategoryMeta {
  title: string
  order: number
  description?: string
  accent?: string
}

/**
 * 文件夹的显示名、排序与说明。
 * `content/` 下新增文件夹即使忘了登记，也会以文件夹名作为标题显示。
 */
const CATEGORIES: Record<string, CategoryMeta> = {
  react: {
    title: 'React',
    order: 1,
    description: '组件、状态与渲染。',
    accent: '#087EA4',
  },
  python: {
    title: 'Python',
    order: 2,
    description: '语言、环境与常用工具。',
    accent: '#0F766E',
  },
  typst: {
    title: 'Typst',
    order: 3,
    description: '排版与文档生成。',
    accent: '#8B5CF6',
  },
  ai: {
    title: 'AI',
    order: 4,
    description: '大模型、智能体与提示词。',
    accent: '#4F46E5',
  },
  HUSTOJ: {
    title: 'HUSTOJ',
    order: 5,
    description: 'BUPT_ICPC 入门题目集 1–3 · C 语言题解。',
    accent: '#D97706',
  },
  uncategorized: {
    title: '未分类',
    order: 99,
    description: '还没有放进文件夹的笔记。',
  },
}

export function categoryMeta(id: string): CategoryMeta {
  return CATEGORIES[id] ?? { title: id, order: 50 }
}
