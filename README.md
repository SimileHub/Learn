# Learn 笔记站

按文件夹组织的 Markdown 笔记站：Astro 静态生成、Pagefind 全文搜索、KaTeX 数学公式排版，外加一个纯前端的「每日打卡」学习看板。

- 线上：<https://similehub.github.io/learn/>
- 本地项目目录：`C:\Users\Simile\Documents\Projects\Learns`（注意不要和旧站 `Learn` / `techlearn` 混淆）
- GitHub 仓库：`SimileHub/learn`（小写；`astro.config.mjs` 的 `base` 是 `/learn`）

## 当前内容

| 分类（文件夹名） | 篇数 | 说明 |
| --- | ---: | --- |
| `AI`（`content/ai/`） | 1 | 大模型、智能体与提示词 |
| `HUSTOJ`（`content/HUSTOJ/`） | 63 | BUPT_ICPC 入门题目集 1–3 的题解（1308：25 题、1309：18 题、1310：20 题），C 语言代码 + 数学原理讲解 |

## 写一篇笔记（添加 Markdown 页面）

**文件夹就是分类，一个 `.md` 文件就是一篇笔记。** 不需要改页面代码，也不需要手动维护路由或列表。

```text
content/
├─ ai/
│  └─ deepseek.md
└─ HUSTOJ/
   ├─ A-最小公倍数.md
   ├─ A-数塔.md
   └─ …（共 63 篇）
```

### 添加步骤

1. 选一个已有的分类文件夹，或在 `content/` 下新建一个文件夹（如 `content/rust/`）；
2. 在文件夹里新建 `<文件名>.md`，写 frontmatter 与正文；
3. 可选：在 `src/data/categories.ts` 里登记分类的显示名、排序、介绍、强调色；
4. 本地跑 `npm run dev` 或 `npm run build` 验证；
5. 提交并推送到 `main`，由 CI 重新构建、部署。**Pagefind 搜索索引只在 build 时更新**（dev 下搜不到新文章是正常的，先 build 再 preview 验证）。

### 最小示例

```markdown
---
title: 我的第一篇笔记
date: '2026-12-15'
summary: 一句话简介
tags: [笔记, 示例]
order: 1
---

## 第一节

正文……行内公式写成 `O(n log n)`，整行公式单独写一行：

`f(n) = f(n-1) + f(n-2)`
```

### frontmatter 字段

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 建议必填 | 文章标题；缺省用文件名（不含 `.md`）。页面顶部的 `h1` 由它生成 |
| `date` | 建议 | 带引号的 `'YYYY-MM-DD'`，如 `'2026-12-15'`；不写则不显示日期 |
| `summary` | 建议 | 文章头部与列表里的一句话简介 |
| `tags` | 否 | 字符串数组，如 `[HUSTOJ, 动态规划]`；只展示，不参与筛选 |
| `order` | 否 | 同分类内排序，数字越小越靠前（缺省 0） |
| `slug` | 否 | 覆盖 URL 的最后一段；缺省用文件名。一旦发布不要随意改 |

## 添加 Markdown 页面时的注意点

1. **文件夹只能有一级**。分类来自 `content/` 下的第一层文件夹；当前路由是 `[category]/[slug]`（单段分类），把 `.md` 放到 `content/rust/advanced/` 里不会得到「二级分类」，不要这样放。直接放在 `content/` 根目录的笔记会归到「未分类」。
2. **文件名就是默认 URL 的 slug**。可以用中文，例如 HUSTOJ 的 `A-数塔.md`；也可以用英文 + 连字符。**文件名不要含 `\ / : * ? " < > |`，不要以点或空格结尾**（Windows 下会出问题）。空格、中文在 URL 里会被编码，能用但不简洁；想让 URL 更干净就写 frontmatter 的 `slug`。例如 `L-Degree Sequence of Graph G.md` 的 URL 会带 `%20`。
3. **同一分类内 `slug` 必须唯一**；不要产生重复的 URL。不同分类可以同名。
4. **正文标题从 `##` 开始**：页面模板已经渲染了 `h1`（来自 `title`）。正文里的 `##` / `###` 会自动生成右侧「目录」；正文里再写 `#` 会多出一个一级标题。
5. **`date` 要带引号**写成字符串；`order` 决定同分类列表顺序，重复也不会崩，但建议规划好。HUSTOJ 的题解按 `order` 排成 1308（1–25）→ 1309（26–43）→ 1310（44–63）。
6. **不要随便改分类文件夹名或已有 `slug`**。URL 会变、外部书签会失效，浏览器里的「已读」记录用的是 `分类/slug`，也会对不上。改分类时记得同步更新 `src/data/categories.ts`、README、AGENTS.md。
7. **样例输入/输出、代码必须用围栏代码块**（三个反引号）：

   ````markdown
   ### 样例输入

   ```text
   1
   5
   7
   ```

   ### 样例输出

   ```text
   30
   ```
   ````

   围栏要独占一行，前后最好留空行；**不要用两个反引号作为围栏标记**（Markdown 会把它解析成行内代码），也不要把样例写成一行行内代码。这正是 HUSTOJ 题解里踩过的坑：21 篇题解的样例曾因此显示成行内代码。围栏后面要写语言标记（` ```c `、` ```text `），否则没有语法高亮。
8. **数学公式用 KaTeX 排版**，支持自动识别、`$...$`、`$$...$$` 三种写法，详见下一节。纯代码（如 `scanf`、`next_permutation`）仍保留等宽代码样式；代码块里的内容不会被当作公式。
9. **不要把正文写成需要客户端渲染的格式**，也不要写 `<script>`：正文必须在构建后就是静态 HTML，Pagefind 才能索引。
10. **图片等静态资源**放 `public/`；如果要在 Markdown 正文里插图，用 `/learn/文件名` 这样的绝对路径（`base` 改了要同步改），并在 preview 里确认能加载。站点组件里则用 `${base}/文件名` 拼接，不要硬编码。
11. **新增文件后必须 build 验证**：`npm run build` 会同时生成 Pagefind 搜索索引；只写文件不跑构建不算完成。
12. **分类名区分大小写**：`content/HUSTOJ/` 的 URL 是 `/learn/notes/HUSTOJ/`，不是 `/learn/notes/hustoj/`。改仓库名时要同步改 `astro.config.mjs` 的 `base`。

## 数学公式（KaTeX）

依赖：`katex`；样式在文章页引入 `katex/dist/katex.min.css`；渲染逻辑在 `src/lib/math.ts`，由 `src/lib/notes.ts` 接入 marked；版式微调在 `src/styles/note.css`。

### 推荐写法（新内容）

- **行内公式**：`$...$`，例如 `$dp[i][j] = \min(dp[i-1][j], dp[i-2][j-1] + w_i)$`。
- **展示公式**（居中、单独成行）：独占一段的 `$$...$$`：

  ```markdown
  $$
  f[i][j] = a[i][j] + \max(f[i+1][j], f[i+1][j+1])
  $$
  ```

- 中文说明尽量写在公式外面；显式 `$...$` / `$$...$$` 里需要文字时用 `\text{...}`。公式里需要 `#`、`%`、`&` 等字符时用 LaTeX 转义（`\#`、`\%`、`\&`）；`%` 在 LaTeX 里是注释符。

### 已有题解的写法：反引号公式自动升级

之前 63 篇 HUSTOJ 题解主要用「反引号包公式」。渲染器会**自动识别并交给 KaTeX**：

- 行内代码里含有数学运算/关系（`= < > ≤ ≥ × · → Σ ∏ ∞ ∈ ∪ ∩ ≠ ≡ ≈`、上下标 `^ _`、`mod`、`xor` 等）的片段会按**行内公式**排版；
- 一整行只有（一个或多个）反引号公式、末尾只带中文标点时，会自动升级为**居中展示公式**。例如 `A-数塔.md` 的 `` `f[i][j] = ...`；``；
- 纯代码标识符（`scanf`、`next_permutation`、`lower_bound`、`last_end` 等）仍保留代码样式；
- 自动转换会把常见 Unicode 数学符号转成 LaTeX（`≤ → \le`、`× → \times`、`Σ → \sum`、`α → \alpha` 等），把 `^15`、`dp_old` 这类多字符上下标补成 `^{15}`、`_{old}`，并处理 `mod`、`xor`、`max`、`min`、`gcd`、`lcm`、`INF`；
- **公式里混排的中文说明**会自动包进 `\text{...}` 后再排版（例如 `result ≡ d^{N 已处理的低位}`、`T_i 对 K_min`、`c = N - 成功合并次数`、`f_大` 都能正常显示）；`#` 也会转义为 `\#`（如集合基数 `#{...}`）；
- C 代码、伪代码、含 C 关键字/字符字面量的片段会自动保持原样等宽显示，不会强行渲染。想让它变成公式，请改写为显式的 `$...$`。

**建议**：新写或改写的数学内容优先用 `$...$` / `$$...$$` 的显式 LaTeX；老题解可以继续用反引号，但遇到自动识别效果不理想的公式，就改成 `$...$`。展示公式 `$$...$$` 前后各留一个空行；列表内的公式如果写成整行，可能仍按行内公式渲染。

改完公式后跑 `npm run build`，在 preview 的文章页确认公式正常显示；如果出现红色报错（`katex-error` 样式），说明 LaTeX 写法有问题，需要修正。渲染不影响 Markdown 源文件的可读性，源文件里仍是普通文本、反引号或 `$...$`。

## 代码块与正文排版

- **围栏代码块要写语言标记**：```c、```text（样例输入/输出用 `text`）。构建时由 Shiki 做语法高亮，浅色用 github-light、深色用 github-dark（两套颜色同时写进 HTML，切主题不用重新构建）；代码块顶部会显示语言标签和「复制」按钮。没写语言标记的块没有高亮，标签显示「文本」。
- **代码块里的内容不会被当成公式**；只有行内代码里「像公式」的片段才会交给 KaTeX（见上一节）。
- **源码里的换行会渲染成换行**：题目原文按行给的图例、对话、输入格式会保留分行；反过来，写自然段时不要手动折行。
- **引用块**（`>`）按题目信息卡显示（左侧竖线 + 浅底），块内按行写的内容保留换行。
- **展示公式**（`$$...$$` 或整行反引号公式）独占一块浅色底，长公式可以横向滚动。
- **标题里不要放公式**：右侧目录取的是纯文本，公式会显示成 LaTeX 源码。
- 行内代码是浅底圆角样式，用 Cascadia Code 并关闭编程连字（`!=`、`<=`、`->` 按原样显示）。
- 代码区底色是比页面深一档的浅灰（头部再深一档），不是纯白；深色下跟随 Shiki 主题的底色。
- 以上排版都在 `src/styles/note.css` 的 `.note-prose` 下，改动会影响所有文章；实现细节见 `AGENTS.md` 的 5.6 与 8.5。

## 字体

- 界面/正文：Inter（`@fontsource/inter`，自托管）。
- 代码块与行内代码：**Cascadia Code Variable**（`@fontsource-variable/cascadia-code`，自托管）—— VS Code 风格的代码专用等宽字体；Windows 下还没加载完时以 Consolas 兜底。
- 字体栈定义在 `src/styles/theme.css` 的 `--font-sans` / `--font-mono`；`note.css` 的 `.note-prose code` 使用 `--font-mono`，并关闭了编程连字（`font-variant-ligatures: none`），保证 C 的 `!=`、`<=`、`->` 等运算符按原样显示。

## 每日打卡

- 首页 `/` 是学习看板：问候语 + 今日目标圆环、指标行、「今天」卡片（当前笔记 + 今日计划 + 接下来读）、近一年打卡热力图，下面是分类网格和最近更新。
- `/checkin/` 是打卡页：月历里点任意一天查看详情，今天打卡、漏掉的日子补卡；右侧是连续天数等统计和里程碑，下面是最近记录与今日任务。
- `/guide/` 是指南：怎么用这个站、和 AI 协作的六条原则、卡壳时先看什么。
- `/settings/` 是设置：主题、阅读字号、每周打卡目标，以及学习数据的导出 / 导入 / 清空。
- 文章页可以「标记已读」，侧栏的分类行会显示「已读/总数」；在文章页侧栏当前分类会展开文章列表。
- **数据只存在浏览器的 `localStorage`（键 `learn:study`）**，没有后端、没有账号：换浏览器、清站点数据、无痕模式都会丢。

## 命令

```bash
npm install
npm run dev       # 开发服务器，http://localhost:4321/learn/
npm run build     # 构建 + 生成 Pagefind 索引
npm run audit     # 体检：扫描 dist/notes 里的正文渲染问题（只读，需要先 build）
npm run preview   # 预览构建产物
```

需要 Node 24。Windows 的 PowerShell 如果拦截 `npm.ps1`，改用 `npm.cmd run build`。构建后可以访问 `/learn/notes/HUSTOJ/` 查看分类页，访问 `/learn/search/` 验证搜索。

## 结构

- `content/`：笔记源文件，新增文件夹即新增分类；
- `src/lib/notes.ts`：构建时读取 Markdown、解析 frontmatter、渲染正文与目录；
- `src/lib/math.ts`：数学公式识别与 KaTeX 渲染（行内反引号公式自动转换、`$...$`、`$$...$$`）；
- `src/lib/notes.ts` 里的 `highlightBlocks`：用 Shiki 给围栏代码块做语法高亮（`renderNote` 因此是异步的）；
- `scripts/audit-notes.mjs`：构建后的正文渲染体检脚本（`npm run audit`）；
- `src/lib/study.ts`：打卡 / 已读 / 任务 / 每周目标的数据层（localStorage + 跨组件同步）；
- `src/data/categories.ts`：分类的显示名、排序、说明、强调色（当前登记了 `AI`、`HUSTOJ`）；
- `src/pages/`：首页、打卡页、分类页、文章页、搜索页、404；
- `src/components/app/`：本站自己的组件（侧栏、顶栏、看板、打卡、热力图、已读等）；
- `src/components/base|application|foundations/`：从旧站复制的 BoardUI 组件源码；
- `src/layouts/BaseLayout.astro`：外壳与字体引入（Inter、Cascadia Code）；
- `src/styles/`：主题 token、排版、Markdown 正文样式（`note.css`，含 KaTeX 版式与代码字体）、小部件样式，以及观感覆盖层 `refine.css`（页面/卡片/内嵌三层表面、卡片发丝边、圆角与阴影、ghost 按钮灰阶）；
- `public/`：favicon 等原样复制的静态资源；
- `.github/workflows/pages.yml`：GitHub Actions 构建与部署。

## 开发规范

后续开发（尤其是 AI 助手）请先读 [`AGENTS.md`](AGENTS.md)：内容 frontmatter、分类与 URL、`base` 约定、学习记录的数据层与水合规则、BoardUI 样式规则与踩过的布局坑、数学公式实现、Pagefind、部署与提交前检查清单都写在里面。

## 部署

推送到 `main` 后由 GitHub Actions 构建并发布到 GitHub Pages：

<https://similehub.github.io/learn/>

`base` 配置在 `astro.config.mjs`（当前 `/learn`），改仓库名时同步修改。GitHub 仓库 Settings → Pages 的 Source 必须是 **GitHub Actions**，不要选「Deploy from a branch」。
