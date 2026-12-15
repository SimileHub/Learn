# Learn 笔记站

按文件夹组织的 Markdown 笔记站，用 Astro 生成静态页面、Pagefind 提供全文搜索，外加一个纯前端的「每日打卡」学习看板。

线上：<https://similehub.github.io/learn/>

## 写一篇笔记

在 `content/` 下新建文件，文件夹就是分类：

```text
content/
├─ react/hooks.md
├─ python/venv.md
├─ typst/compile.md
└─ ai/deepseek.md
```

每篇开头写 frontmatter：

```markdown
---
title: 标题
date: '2026-12-14'
summary: 一句话简介
tags: [react, hooks]
order: 1
---

正文……
```

正文标题从 `##` 开始（页面已经渲染了 `h1`）。保存后开发服务器会立刻出现新页面；线上需要推送一次，由 CI 重新构建。

## 每日打卡

- 首页 `/` 是学习看板：问候语 + 今日目标圆环、指标行、继续学习、今日计划、近一年打卡热力图，下面是分类网格和最近更新。
- `/checkin/` 是打卡页：月历里点任意一天查看详情，今天打卡、漏掉的日子补卡；右侧是连续天数等统计和里程碑，下面是最近记录与今日任务。
- `/guide/` 是指南：怎么用这个站、和 AI 协作的六条原则、卡壳时先看什么。
- `/settings/` 是设置：主题、阅读字号、每周打卡目标，以及学习数据的导出 / 导入 / 清空。
- 文章页可以「标记已读」，侧栏的分类行会显示「已读/总数」。
- **数据只存在浏览器的 `localStorage`（键 `learn:study`）**，没有后端、没有账号：换浏览器、清站点数据、无痕模式都会丢。

## 命令

```bash
npm install
npm run dev       # 开发服务器，http://localhost:4321/learn/
npm run build     # 构建 + 生成 Pagefind 索引
npm run preview   # 预览构建产物
```

需要 Node 24。

## 结构

- `content/`：笔记源文件，新增文件夹即新增分类；
- `src/lib/notes.ts`：构建时读取 Markdown、解析 frontmatter、渲染正文与目录；
- `src/lib/study.ts`：打卡 / 已读 / 任务 / 每周目标的数据层（localStorage + 跨组件同步）；
- `src/data/categories.ts`：分类的显示名、排序、说明、强调色；
- `src/pages/`：首页、打卡页、分类页、文章页、搜索页、404；
- `src/components/app/`：本站自己的组件（侧栏、顶栏、看板、打卡、热力图、已读等）；
- `src/components/base|application|foundations/`：从旧站复制的 BoardUI 组件源码；
- `src/styles/`：主题 token、排版、Markdown 正文样式、小部件样式。

## 开发规范

后续开发（尤其是 AI 助手）请先读 [`AGENTS.md`](AGENTS.md)：内容 frontmatter、分类与 URL、`base` 约定、学习记录的数据层与水合规则、BoardUI 样式规则与踩过的布局坑、Pagefind、部署与提交前检查清单都写在里面。

## 部署

推送到 `main` 后由 GitHub Actions 构建并发布到 GitHub Pages：

<https://similehub.github.io/learn/>

`base` 配置在 `astro.config.mjs`，改仓库名时同步修改。
