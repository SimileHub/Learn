---
title: L-Degree Sequence of Graph G
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集1 · L 题 · Erdős–Gallai 度序列判定
tags: [HUSTOJ, 图论, 度序列]
order: 12
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集1 · L 题

### 题目描述

Wang Haiyang is a strong and optimistic Chinese youngster. Although born and brought up in the northern inland city Harbin, he has deep love and yearns for the boundless oceans. After graduation, he came to a coastal city and got a job in a marine transportation company. There, he held a position as a navigator in a freighter and began his new life.

The cargo vessel, Wang Haiyang worked on, sails among 6 ports between which exist 9 routes. At the first sight of his navigation chart, the 6 ports and 9 routes on it reminded him of Graph Theory that he studied in class at university. In the way that Leonhard Euler solved The Seven Bridges of Knoigsberg, Wang Haiyang regarded the navigation chart as a graph of Graph Theory. He considered the 6 ports as 6 nodes and 9 routes as 9 edges of the graph. The graph is illustrated as below.

The original problem includes a figure of this 6-node, 9-edge graph. The figure is not reproduced here; the textual description is authoritative.

According to Graph Theory, the number of edges related to a node is defined as Degree number of this node.

Wang Haiyang looked at the graph and thought, If arranged, the Degree numbers of all nodes of graph G can form such a sequence: 4, 4, 3,3,2,2, which is called the degree sequence of the graph. Of course, the degree sequence of any simple graph (according to Graph Theory, a graph without any parallel edge or ring is a simple graph) is a non-negative integer sequence?

Wang Haiyang is a thoughtful person and tends to think deeply over any scientific problem that grabs his interest. So as usual, he also gave this problem further thought, As we know, any a simple graph always corresponds with a non-negative integer sequence. But whether a non-negative integer sequence always corresponds with the degree sequence of a simple graph? That is, if given a non-negative integer sequence, are we sure that we can draw a simple graph according to it.?

Let's put forward such a definition: provided that a non-negative integer sequence is the degree sequence of a graph without any parallel edge or ring, that is, a simple graph, the sequence is draw-possible, otherwise, non-draw-possible. Now the problem faced with Wang Haiyang is how to test whether a non-negative integer sequence is draw-possible or not. Since Wang Haiyang hasn't studied Algorithm Design course, it is difficult for him to solve such a problem. Can you help him?

### 输入

The first line of input contains an integer T, indicates the number of test cases. In each case, there are n+1 numbers; first is an integer n (n<1000), which indicates there are n integers in the sequence; then follow n integers, which indicate the numbers of the degree sequence.

### 输出

For each case, the answer should be "yes" or "no" indicating this case is "draw-possible" or "non-draw-possible".

### 样例输入

```text
2
6 4 4 3 3 2 2
4 2 1 1 1
```

### 样例输出

```text
yes
no
```

## 思路与数学原理

**问题模型。** 给定 n 个非负整数 `d_1, ..., d_n`，问是否存在一个简单无向图（无自环、无重边），使第 i 个顶点的度数恰好为 `d_i`。存在则称序列是 draw-possible（可图化的），输出 `yes`；否则输出 `no`。

**两个最基本的必要条件。** 由握手定理，每条边给总度数贡献 2，因此 `Σ_{i=1}^n d_i = 2|E|` 必须是偶数；又因为简单图中一个顶点最多连接其余 n-1 个顶点，所以每个 `d_i` 必须满足 `0 <= d_i <= n-1`。这两个条件只是必要的，并不充分。例如 `(3,3,3,1)` 的度数和为 10（偶数），但有三个顶点度数为 3，它们都必须与剩下的那个顶点相连，于是那个顶点度数至少为 3，不可能等于 1。需要更强的充要条件。

**Erdős–Gallai 定理。** 将序列按非增序排列：`d_1 >= d_2 >= ... >= d_n >= 0`。该序列是某个简单图的度序列，当且仅当：

1. `Σ_{i=1}^n d_i` 是偶数；
2. 对每个 `k = 1, 2, ..., n`，都有
   `Σ_{i=1}^k d_i <= k(k-1) + Σ_{i=k+1}^n min(d_i, k)`。

**必要性。** 取度数最大的 k 个顶点组成集合 S，左边是 S 中顶点的度数总和。S 内部的边对度数和的贡献最多为 `k(k-1)`：S 内最多有 `C(k,2) = k(k-1)/2` 条边，每条边的两个端点都在 S 中，给度数和贡献 2，合计最多 `k(k-1)`。S 外每个顶点 v_i 最多向 S 连 `min(d_i, k)` 条边——既不能超过它自己的总度数 `d_i`，也不能超过 S 中的 k 个顶点。因此 S 的度数和不超过右边，不等式必须成立。至于为什么只需考虑最大的 k 个顶点：任意 k 个顶点的度数和都不超过最大的 k 个度数之和，所以如果最大的 k 个都满足上界，其他 k 元子集自然也满足。对每个 k 都检验，就覆盖了所有可能造成障碍的 k 元子集。

**充分性。** 这是定理的深刻部分：如果所有上述不等式和偶数条件都成立，就一定可以构造出简单图。标准证明思路是对 n 归纳，配合 Havel–Hakimi 构造：取度数最大的顶点 v，让它与度数次大的 `d_1` 个顶点相连；把这 `d_1` 个顶点的度数各减 1、删去 v，得到长度 n-1 的序列；可以验证新序列仍然满足 Erdős–Gallai 条件，于是归纳地画出剩余部分，再加上 v 的边即可。正是这个定理让我们只需逐条检验不等式，而不必真正构造图或做搜索。

**如何高效计算右边。** 排序后先求前缀和 `S_k = Σ_{i=1}^k d_i`（`S_0 = 0`）。对固定的 k，需要计算 `Σ_{i=k+1}^n min(d_i, k)`。由于 d 单调不增，在 `i > k` 的部分中存在分界点 p（`k <= p <= n`），使得 `d_i >= k` 对 `i = k+1..p` 成立，而 `d_i < k` 对 `i = p+1..n` 成立。于是
`Σ_{i=k+1}^n min(d_i, k) = (p-k)·k + (S_n - S_p)`。
p 就是「下标大于 k 且满足 `d_i >= k` 的最后一个下标」；若不存在，取 `p = k`。可以在 `[k+1, n]` 上二分查找 p，单次 `O(log n)`，全部 k 共 `O(n log n)`。也可以对每个 k 直接 `O(n)` 求和，n<1000 时 `O(n^2)` 同样能通过；代码采用前缀和加二分，整体为 `O(n log n)`。

**样例与边界。** 样例一：n=6，排序后为 `4,4,3,3,2,2`，总和 18 为偶数。逐个 k 检验：k=1 时 `4 <= 0+5`；k=2 时 `8 <= 2+8`；k=3 时 `11 <= 6+7`；k=4 时 `14 <= 12+4`；k=5 时 `16 <= 20+2`；k=6 时 `18 <= 30`，全部成立，输出 `yes`。题面中那张图有 6 个顶点、9 条边，度数和 `18 = 2×9`，也正好印证了握手定理。样例二：`2,1,1,1` 的总和为 5，是奇数，直接输出 `no`；这提醒我们不能漏掉奇偶性检查。再如 `(3,3,3,1)` 总和为 10（偶数），但 k=3 时左边 `3+3+3=9`，右边 `3·2 + min(1,3) = 7`，不等式不成立，输出 `no`。另外，若出现 `n=0` 的空序列，总和为 0、没有 k 需要检查，按定理是 `yes`。代码对每个 `d_i` 都检查 `0 <= d_i <= n-1`，即使题面保证非负，也能防御越界数据。

**输入输出与数值范围。** 第一行是 T 组；每组数据是 `n d_1 d_2 ... d_n`，共 n+1 个整数，可能跨行，`scanf` 按空白读取即可。每组输出一行小写的 `yes` 或 `no`，组间不要空行。n<1000，度数之和最大约 `n(n-1) < 10^6`，int 已够用，但代码统一用 `long long` 保存前缀和与右边，避免中间溢出。排序、前缀和、二分查找都是精确整数运算。

## 算法步骤

1. 读入测试组数 T。
2. 对每组数据读入 n，再读入 n 个度数 `d[1..n]`；顺带检查是否都有 `0 <= d_i <= n-1`，否则标记为不可图化。
3. 将 `d[1..n]` 按非增序排序（`qsort`），计算前缀和 `pref[i] = d[1] + ... + d[i]`。
4. 若 `pref[n]` 为奇数，标记为不可图化。
5. 对 `k = 1..n`（在仍可能时）：在 `[k+1, n]` 中二分查找最后一个满足 `d[p] >= k` 的下标 p（不存在则 `p = k`）；计算
   `rhs = k(k-1) + (p-k)·k + (pref[n] - pref[p])`；
   若 `pref[k] > rhs`，标记为不可图化并停止检验。
6. 输出 `yes` 或 `no`，换行；处理下一组数据。

## C 语言代码

```c
#include <stdio.h>
#include <stdlib.h>

#define MAXN 1005

static int cmp_desc(const void *pa, const void *pb)
{
    long long a = *(const long long *)pa;
    long long b = *(const long long *)pb;
    return (a < b) - (a > b);
}

int main(void)
{
    int T;
    if (scanf("%d", &T) != 1)
        return 0;
    while (T--) {
        int n;
        if (scanf("%d", &n) != 1)
            return 0;
        static long long d[MAXN], pref[MAXN];
        int possible = 1;
        for (int i = 1; i <= n; ++i) {
            if (scanf("%lld", &d[i]) != 1)
                return 0;
            if (d[i] < 0 || d[i] > n - 1)
                possible = 0;
        }
        qsort(d + 1, (size_t)n, sizeof(d[0]), cmp_desc);
        pref[0] = 0;
        for (int i = 1; i <= n; ++i)
            pref[i] = pref[i - 1] + d[i];
        if (pref[n] % 2 != 0)
            possible = 0;
        for (int k = 1; k <= n && possible; ++k) {
            long long rhs = 1LL * k * (k - 1);
            int lo = k + 1, hi = n, p = k;
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (d[mid] >= k) {
                    p = mid;
                    lo = mid + 1;
                } else {
                    hi = mid - 1;
                }
            }
            rhs += 1LL * (p - k) * k + (pref[n] - pref[p]);
            if (pref[k] > rhs)
                possible = 0;
        }
        printf("%s\n", possible ? "yes" : "no");
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：每组排序 `O(n log n)`，n 次检验每次二分 `O(log n)`，合计 `O(n log n)`；总复杂度 `O(Σ n log n)`。
- 空间复杂度：`O(n)`，用于存放度数数组与前缀和数组。

## 易错点

- 只检查「度数和为偶数」和「每个度数不超过 n-1」是不够的，例如 `(3,3,3,1)` 满足这两条却不可图化；必须使用 Erdős–Gallai 不等式。
- 应用定理前一定要先把度数按**非增序**排序，公式中的前缀和与 `min(d_i, k)` 都依赖这个顺序。
- 奇偶性检查和每个 k 的不等式检查缺一不可：样例二就只败在度数和为奇数上。
- 要检查所有 `k = 1..n`，不能只查前几个或只查 k=n；不同 k 对应不同的顶点子集约束。
- 计算右边时注意分段：`i = k+1..p` 的贡献是 `k`，`i = p+1..n` 的贡献是 `d_i`；二分找不到满足 `d_i >= k` 的下标时取 `p = k`。下标从 1 开始，边界容易写错。
- 用 `long long` 保存前缀和、乘积 `k(k-1)` 与不等式右边，避免中间溢出。
- 输出是每行一个**小写** `yes` 或 `no`，组间不要额外空行，也不要输出多余的说明文字。
- 输入每组是 `n` 后跟 n 个整数，可能跨行；不要按行读取或误以为第一行只有一个 n。
- 这里的简单图不允许自环和重边，所以 `d_i` 必须在 `[0, n-1]` 内；不要按有向图或允许重边的图来判断。
