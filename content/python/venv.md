---
title: 虚拟环境与 requirements.txt
date: '2026-12-14'
summary: 每个项目一套依赖，避免版本互相打架。
tags: [python, venv]
order: 1
---

## 为什么需要虚拟环境

系统 Python 只有一套。两个项目要不同版本的同一个包时，只有一个能装上。虚拟环境给每个项目单独一间工具房。

```bash
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate
```

## 安装与锁定

```bash
pip install -r requirements.txt
pip freeze > requirements.txt
```

`requirements.txt` 记录的是「这个项目需要哪些包」。把精确版本写进去，别人（和 CI）才能装出一模一样的环境。

## 常见坑

- 忘了激活就直接 `pip install`，包装到了系统环境。
- `.venv` 被提交进 git。它应该出现在 `.gitignore` 里。
