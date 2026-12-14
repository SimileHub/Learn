# TechLearn 笔记

按文件夹组织的 Markdown 笔记站，用 Astro 生成静态页面、Pagefind 提供全文搜索。

## 写一篇笔记

在 `content/` 下新建文件，文件夹就是分类：

```text
content/
├─ react/hooks.md
├── python/venv.md
└─ typst/compile.md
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

保存后开发服务器会立刻出现新页面；线上需要推送一次，由 CI 重新构建。

## 命令

```bash
npm install
npm run dev       # 开发服务器
npm run build     # 构建 + 生成 Pagefind 索引
npm run preview   # 预览构建产物
```

## 结构

- `content/`：笔记源文件，新增文件夹即新增分类；
- `src/lib/notes.ts`：构建时读取 Markdown、解析 frontmatter；
- `src/data/categories.ts`：分类的显示名、排序、说明；
- `src/pages/`：首页、分类页、文章页、搜索页；
- `src/styles/`：主题 token、排版、Markdown 正文样式；
- `src/components/`：从旧站复制的 BoardUI 组件。

## 开发规范

后续开发（尤其是 AI 助手）请先读 [`AGENTS.md`](AGENTS.md)：内容 frontmatter、分类与 URL、`base` 约定、BoardUI 样式规则、Pagefind、部署与提交前检查清单都写在里面。

## 部署

推送到 `main` 后由 GitHub Actions 构建并发布到 GitHub Pages：

<https://similehub.github.io/learn/>

`base` 配置在 `astro.config.mjs`，改仓库名时同步修改。
