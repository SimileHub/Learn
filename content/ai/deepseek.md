---
title: DeepSeek 介绍
date: '2026-12-14'
summary: 深度求索是谁、做过哪些模型、怎么用，以及它的技术路线为什么值得记一笔。
tags: [ai, llm, deepseek]
order: 1
---

DeepSeek（深度求索）是一家做基础大模型的公司，2023 年 7 月 17 日成立于杭州，由量化基金幻方量化创立，创始人是梁文锋。它最出名的两件事：一是把模型权重用 MIT 协议开源，二是用相对低的训练和推理成本做出接近第一梯队的模型。

> 这篇笔记整理自公开资料，模型版本和价格变化很快，用之前以官方文档为准。

## 公司背景

深度求索的全称是杭州深度求索人工智能基础技术研究有限公司。它的母公司幻方量化长期做量化交易，攒下了不少 GPU 算力和数学、算法方面的人。2023 年幻方把一部分资源单独划出来成立深度求索，专注做基础模型。

早期它没有对外融资，主要靠母公司支持，团队以技术人员为主，管理比较扁平。

## 模型路线

### 早期：V2 与 V3

2024 年 1 月发布第一个模型 DeepSeek LLM（670 亿参数）。同年 5 月的 DeepSeek-V2 用混合专家（MoE）架构把价格打下来，被戏称为「AI 界的拼多多」。

2024 年 12 月 26 日发布并开源 DeepSeek-V3：

- 6710 亿总参数，每个 token 激活 370 亿；
- 在 14.8 万亿 token 上预训练；
- 官方技术报告称预训练用了 2048 张 H800、约 55 天，花费约 557.6 万美元。

### 推理模型：R1

2025 年 1 月 20 日发布 DeepSeek-R1，定位是推理模型，权重同样以 MIT 协议开源。它让「开源模型也能做好推理」这件事被更多人接受，也带动了国内外一批应用接入。

### 现在：V4 与 V4.1 Flash

2026 年 4 月发布 V4 系列。2026 年 9 月 10 日推出的 V4.1 Flash 是新架构里最小的成员，原生支持视觉：

| 项目 | 参数 |
| --- | --- |
| 骨干参数 | 552B |
| 每 token 激活 | 读提示时 8B，生成时 16B |
| 上下文窗口 | 100 万 token |
| 权重许可 | MIT |

之后这条线迭代得很快：

1. 2026-10-17：V4.1-Flash-1017，目标是「性能—成本」，缩短输出长度和任务耗时；
2. 2026-12-14：V4.1-Flash-1214，目标是「性能—时间」，用并行工具调用减少等待，并强化了让模型自己操作电脑的 CUA 能力。

1214 版本是英伟达和昇腾 950DT GPU 联合训练的，官方公布的几项成绩如下（都是官方自测，尚无第三方复现）：

| 基准 | 1017 | 1214 |
| --- | --- | --- |
| Terminal-Bench 4.1 | 39.2 | 61.1 |
| Terminal-Bench Science | 11.3 | 46.5 |
| OSWorld V2.1 | 74.9 | 83.3 |
| SWE-sweep | 4.9 | 13.1 |

## 技术特点

- **MoE 稀疏激活**：总参数很大，但每个 token 只激活一小部分，推理成本因此可控；
- **MLA（多头潜在注意力）**：压缩 KV 缓存，显存占用更小；
- **低精度训练**：用 FP8 之类的低精度方案降低训练开销；
- **开源**：模型权重和代码以 MIT 协议开放，可以商用和本地部署。

## 怎么用

### 网页和 App

官网 [deepseek.com](https://www.deepseek.com) 提供网页版和 App，日常问答、写作、解题、读文件都可以直接用。

### API

开发者通过 [platform.deepseek.com](https://platform.deepseek.com) 调用，按 token 计费。目前主力模型名是 `deepseek-flash`（V4.1 Flash）和 `deepseek-v4-pro`，价格以官方价格页为准。

```bash
curl https://api.deepseek.com/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPSEEK_API_KEY" \
  -d '{
    "model": "deepseek-flash",
    "messages": [{"role": "user", "content": "用一句话解释 MoE"}]
  }'
```

### 本地部署

开源权重在 Hugging Face 的 [deepseek-ai](https://huggingface.co/deepseek-ai) 账号下。V4.1 Flash 这种规模需要不少显存，个人机器更适合用更早的蒸馏小模型。

## 一点观察

DeepSeek 的路线可以概括成「用工程效率换成本」。它没有堆最多算力，而是把精力放在架构和训练效率上，再配合开源把生态做起来。对写代码的人来说，最实用的两点是：便宜的 API 可以放心用在工具里，开源权重让本地跑模型成为可能。

## 参考

- [DeepSeek 官网](https://www.deepseek.com)
- [DeepSeek API 文档](https://api-docs.deepseek.com)
- [Hugging Face：deepseek-ai](https://huggingface.co/deepseek-ai)
- [DeepSeek-V3 技术报告](https://arxiv.org/abs/2412.19437)
