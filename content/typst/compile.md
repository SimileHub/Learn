---
title: typst compile 的最小用法
date: '2026-12-14'
summary: 一条命令把 .typ 编译成 PDF，--root 决定相对路径的根。
tags: [typst, pdf]
order: 1
---

## 基本命令

```bash
typst compile docs/handbook.typ docs/handbook.pdf
```

## `--root` 是干什么的

Typst 默认只允许读取 `.typ` 所在目录。如果文件里 `#import "theme.typ"` 或引用了上级目录的资源，就要用 `--root` 指定项目根：

```bash
typst compile docs/handbook.typ docs/handbook.pdf --root .
```

## 常用参数

| 参数 | 作用 |
| --- | --- |
| `--root .` | 把当前目录作为资源根 |
| `--font-path fonts/` | 额外字体目录 |
| `--watch` | 文件变化时自动重编 |

## 一个习惯

排版和内容分开：`theme.typ` 管样式，`handbook.typ` 只写内容。改样式时不用翻正文。
