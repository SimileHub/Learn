---
title: F-Bone Collector
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集2 · F 题 · 0-1 背包
tags: [HUSTOJ, 动态规划, 背包]
order: 31
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集2 · F 题

### 题目描述

Many years ago , in Teddy’s hometown there was a man who was called “Bone Collector”. This man like to collect varies of bones , such as dog’s , cow’s , also he went to the grave …
The bone collector had a big bag with a volume of V ,and along his trip of collecting there are a lot of bones , obviously , different bone has different value and different volume, now given the each bone’s value along his trip , can you calculate out the maximum of the total value the bone collector can get ?

### 输入

The first line contain a integer T , the number of cases.
Followed by T cases , each case three lines , the first line contain two integer N , V, (N <= 1000 , V <= 1000 )representing the number of bones and the volume of his bag. And the second line contain N integers representing the value of each bone. The third line contain N integers representing the volume of each bone.

### 输出

One integer per line representing the maximum of the total value (this number will be less than 231).

### 样例输入

```text
1
5 10
1 2 3 4 5
5 4 3 2 1
```

### 样例输出

```text
14
```

## 思路与数学原理

每根骨头只有「拿」或「不拿」两种选择，而且每根最多拿一次，这就是标准的 0-1 背包：物品有体积 `w[i]`、价值 `v[i]`，背包容量为 `V`，求不超过容量的最大总价值。

定义 `dp[j]` 表示容量上限为 `j` 时能获得的最大价值。初始 `dp[j]=0`（什么都不拿）。逐一考虑第 `i` 根骨头，若拿它，则剩下的容量是 `j−w[i]`，能获得 `dp[j−w[i]] + v[i]`；不拿则是 `dp[j]`。所以

`dp_new[j] = max(dp_old[j], dp_old[j−w[i]] + v[i])`（`j ≥ w[i]`）。

关键在实现时的遍历方向。若用一维数组，必须让 `j` 从 `V` **倒序**降到 `w[i]`。因为 `dp[j]` 依赖的是「上一轮（还没考虑第 i 件物品）」的 `dp[j−w[i]]`；倒序时，`j−w[i] < j` 还没有被本轮更新，所以它仍是上一轮的值，保证第 i 件物品只被选一次。若正序遍历，`dp[j−w[i]]` 可能已经包含第 i 件物品，就会重复选择，变成完全背包。

正确性可用对物品做归纳证明：处理完前 `i` 件物品后，`dp[j]` 是所有总重量不超过 `j` 的选取方案中的最大价值。第 `i` 件不选或选都恰好对应转移的两项；倒序保证依赖项来自第 `i−1` 轮。最终 `dp[V]` 即答案。

数据范围 `N,V ≤ 1000`，复杂度 `O(NV)` 约 10⁶，非常宽裕。题目说答案小于 `2^31`，但用 `long long` 更保险。

## 算法步骤

1. 读入测试组数 `T`。
2. 对每组数据：读入 `N,V`，再读入 `N` 个价值、`N` 个体积。
3. 把 `dp[0..V]` 清零。
4. 对每根骨头 `i`，令 `j` 从 `V` 递减到 `w[i]`，执行 `dp[j] = max(dp[j], dp[j−w[i]]+v[i])`。
5. 输出 `dp[V]`，每组一行。

## C 语言代码

```c
#include <stdio.h>

#define MAXV 1005
#define MAXN 1005

static long long val[MAXN], weight[MAXN], dp[MAXV];

int main(void)
{
    int T;
    if (scanf("%d", &T) != 1)
        return 0;
    while (T--) {
        int N, V;
        scanf("%d%d", &N, &V);
        for (int i = 0; i < N; ++i)
            scanf("%lld", &val[i]);
        for (int i = 0; i < N; ++i)
            scanf("%lld", &weight[i]);

        for (int j = 0; j <= V; ++j)
            dp[j] = 0;

        for (int i = 0; i < N; ++i) {
            for (int j = V; j >= weight[i]; --j) {
                long long cand = dp[j - weight[i]] + val[i];
                if (cand > dp[j])
                    dp[j] = cand;
            }
        }
        printf("%lld\n", dp[V]);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(NV)`，每组数据最多约 10⁶ 次转移。
- 空间复杂度：`O(V)`。

## 易错点

- 一维数组必须倒序遍历 `j`；正序会重复选同一根骨头。
- 输入顺序是「先全部价值，再全部体积」，不是每行一对；两组数组要分别读入。
- `j` 的下界是 `weight[i]`，否则 `j−weight[i]` 为负。
- 题目是多组数据，`dp` 要在每组开始时清零。
- 输出是最大总价值，不是达到最大价值的方案数；`dp[V]` 已表示容量不超过 `V` 的最大值，不需要再取 `max`。
