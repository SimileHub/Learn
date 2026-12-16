// 正文渲染体检：扫描 dist/notes/**/index.html，报告排版与渲染问题。
// 用法：npm run build && npm run audit
// 只读 dist/，不修改任何文件；退出码 0 表示没有「必须修」的问题。
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const DIST = 'dist/notes'

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (entry === 'index.html') out.push(full)
  }
  return out
}

const decode = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

const stripTags = (s) => decode(s.replace(/<[^>]+>/g, ''))

/** 只留正文文字：去掉代码块、行内代码、KaTeX 的 LaTeX 源码注释与标签。 */
const plainText = (html) =>
  stripTags(
    html
      .replace(/<pre[\s\S]*?<\/pre>/g, '')
      .replace(/<code[\s\S]*?<\/code>/g, '')
      .replace(/<annotation[\s\S]*?<\/annotation>/g, '')
      .replace(/<style[\s\S]*?<\/style>/g, ''),
  )

const files = walk(DIST).sort()
const totals = {
  pages: 0,
  katexError: 0,
  displayMath: 0,
  inlineMath: 0,
  codeBlocks: 0,
  codeBlocksNotHighlighted: 0,
  codeBlocksWithoutHead: 0,
  longCodeLines: 0,
  tables: 0,
  unrenderedDollar: 0,
  unrenderedLatex: 0,
  h1InBody: 0,
  mathInHeading: 0,
  sampleNotInBlock: 0,
  softBreakInParagraph: 0,
  orphanMathLine: 0,
  suspiciousInlineCode: 0,
}

const blocking = []
const review = []

for (const file of files) {
  const html = readFileSync(file, 'utf8')
  const start = html.indexOf('class="note-prose"')
  if (start < 0) continue
  const end = html.indexOf('<footer', start)
  const body = html.slice(start, end < 0 ? html.length : end)
  const page = relative(DIST, file).replace(/\\/g, '/').replace(/\/index\.html$/, '')
  totals.pages += 1
  const pageBlocking = []
  const pageReview = []

  // 1. KaTeX 报错
  const katexErrors = (body.match(/katex-error/g) ?? []).length
  if (katexErrors) {
    totals.katexError += katexErrors
    pageBlocking.push(`katex-error × ${katexErrors}`)
  }

  // 2. 公式统计
  totals.displayMath += (body.match(/class="math-block"/g) ?? []).length
  totals.inlineMath += (body.match(/class="katex"/g) ?? []).length

  // 3. 代码块
  const pres = [...body.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)]
  totals.codeBlocks += pres.length
  for (const m of pres) {
    if (!/class="shiki/.test(m[0])) {
      totals.codeBlocksNotHighlighted += 1
      pageBlocking.push('代码块没有经过 Shiki 高亮')
    }
    const before = body.slice(Math.max(0, m.index - 200), m.index)
    if (!before.includes('code-block-head')) {
      totals.codeBlocksWithoutHead += 1
      pageBlocking.push('代码块缺少语言标签 / 复制按钮')
    }
    const long = stripTags(m[1])
      .split('\n')
      .filter((line) => line.length > 100).length
    if (long) {
      totals.longCodeLines += long
      pageReview.push(`代码块有 ${long} 行超过 100 列（需横向滚动）`)
    }
  }

  // 4. 正文里不该有 h1；标题里不该有公式（目录取的是纯文本）
  if (/<h1[\s>]/.test(body)) {
    totals.h1InBody += 1
    pageBlocking.push('正文里出现 h1')
  }
  for (const m of body.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/g)) {
    if (/class="katex"/.test(m[1])) {
      totals.mathInHeading += 1
      pageBlocking.push('标题里含公式，目录会显示 LaTeX 源码')
    }
  }

  // 5. 未渲染的 $ 或 LaTeX 命令
  const text = plainText(body)
  // 单个 $ 不会触发公式（需要成对），只有同一段里出现两个以上才可能是没写完的公式
  for (const m of body.replace(/<pre[\s\S]*?<\/pre>/g, '').matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
    const dollars = (plainText(m[1]).match(/\$/g) ?? []).length
    if (dollars >= 2) {
      totals.unrenderedDollar += dollars
      pageReview.push(`同一段里有 ${dollars} 个 $，可能被当成公式：${plainText(m[1]).trim().slice(0, 40)}`)
    }
  }
  const latex = text.match(/\\[a-zA-Z]{2,}/g) ?? []
  if (latex.length) {
    totals.unrenderedLatex += latex.length
    pageBlocking.push(`正文里残留 LaTeX 命令 ${latex.length} 处：${latex.slice(0, 3).join(' ')}`)
  }

  // 6. 表格
  if (/<table[\s>]/.test(body)) totals.tables += 1

  // 7. 「样例输入 / 样例输出」后面必须是代码块
  for (const m of body.matchAll(/<h[23][^>]*>([^<]*样例[^<]*)<\/h[23]>/g)) {
    const after = body.slice(m.index + m[0].length, m.index + m[0].length + 400)
    if (!/<pre[\s>]/.test(after)) {
      totals.sampleNotInBlock += 1
      pageBlocking.push(`「${m[1]}」后面不是代码块`)
    }
  }

  // 8. 段落里的软换行（引用块除外：引用块由 CSS 按源码换行显示）
  const noQuote = body.replace(/<blockquote[\s\S]*?<\/blockquote>/g, '')
  const noPre = noQuote.replace(/<pre[\s\S]*?<\/pre>/g, '')
  for (const m of noPre.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
    const inner = m[1]
    // 软换行：只有「上一行没结束在标点、下一行以小写字母开头」的英文段落才算误折行
    const lines = stripTags(inner)
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    for (let i = 0; i < lines.length - 1; i++) {
      if (!/[。！？；：，、.!?;:,]$/.test(lines[i]) && /^[a-z]/.test(lines[i + 1])) {
        totals.softBreakInParagraph += 1
        pageReview.push(`英文段落疑似误折行：${lines[i].slice(-30)} / ${lines[i + 1].slice(0, 30)}`)
        break
      }
    }
    // 9. 整段只有一个行内公式 / 行内代码：应该是展示公式或代码块
    const visible = stripTags(inner.replace(/<annotation[\s\S]*?<\/annotation>/g, '')).trim()
    const hasMath = /class="katex"/.test(inner)
    const hasCode = /<code/.test(inner)
    if (!visible && (hasMath || hasCode)) {
      totals.orphanMathLine += 1
      pageReview.push(`独占一行的行内${hasMath ? '公式' : '代码'}没有升级为展示块：${stripTags(inner).slice(0, 40)}`)
    }
  }

  // 10. 可疑的行内代码：像样例数据
  for (const m of noPre.matchAll(/<code(?![^>]*class="language)[^>]*>([\s\S]*?)<\/code>/g)) {
    const raw = stripTags(m[1]).trim()
    if (/^\d+(\s+\S+){1,}$/.test(raw)) {
      totals.suspiciousInlineCode += 1
      pageReview.push(`像样例数据的行内代码：\`${raw.slice(0, 50)}\``)
    }
  }

  if (pageBlocking.length) blocking.push({ page, items: pageBlocking })
  if (pageReview.length) review.push({ page, items: pageReview })
}

console.log('=== 体检汇总 ===')
for (const [key, value] of Object.entries(totals)) console.log(`${key.padEnd(28)} ${value}`)

console.log(`\n=== 必须修（${blocking.length} 页）===`)
for (const { page, items } of blocking) {
  console.log(`\n[${page}]`)
  for (const item of items.slice(0, 6)) console.log(`  - ${item}`)
  if (items.length > 6) console.log(`  … 另有 ${items.length - 6} 条`)
}

console.log(`\n=== 建议人工确认（${review.length} 页）===`)
for (const { page, items } of review) {
  console.log(`\n[${page}]`)
  for (const item of items.slice(0, 6)) console.log(`  - ${item}`)
  if (items.length > 6) console.log(`  … 另有 ${items.length - 6} 条`)
}

process.exitCode = blocking.length ? 1 : 0
