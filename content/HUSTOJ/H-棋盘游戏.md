---
title: H-棋盘游戏
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集3 · H 题 · 二分图匹配与关键边计数
tags: [HUSTOJ, 图论, 二分图匹配]
order: 51
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集3 · H 题

### 题目描述

小希和Gardon在玩一个游戏：对一个N*M的棋盘，在格子里放尽量多的一些国际象棋里面的“车”，并且使得他们不能互相攻击，这当然很简单，但是Gardon限制了只有某些格子才可以放，小希还是很轻松的解决了这个问题（见下图）注意不能放车的地方不影响车的互相攻击。
所以现在Gardon想让小希来解决一个更难的问题，在保证尽量多的“车”的前提下，棋盘里有些格子是可以避开的，也就是说，不在这些格子上放车，也可以保证尽量多的“车”被放下。但是某些格子若不放子，就无法保证放尽量多的“车”，这样的格子被称做重要点。Gardon想让小希算出有多少个这样的重要点，你能解决这个问题么？

### 输入

输入包含多组数据，
第一行有三个数N、M、K(1<N,M<=100 1<K<=N*M)，表示了棋盘的高、宽，以及可以放“车”的格子数目。接下来的K行描述了所有格子的信息：每行两个数X和Y，表示了这个格子在棋盘中的位置。

### 输出

对输入的每组数据，按照如下格式输出：
Board T have C important blanks for L chessmen.

### 样例输入

```text
3 3 4
1 2
1 3
2 1
2 2
3 3 4
1 2
1 3
2 1
3 2
```

### 样例输出

```text
Board 1 have 0 important blanks for 2 chessmen.
Board 2 have 3 important blanks for 3 chessmen.
```

## 思路与数学原理

在棋盘上放「车」，要求任意两个车不在同一行、同一列。把每一行看成一个左部顶点，每一列看成一个右部顶点，允许放车的格子 `(x,y)` 对应一条边 `行 x — 列 y`。选一些格子且两两不同行、不同列，恰好对应二分图中的一个匹配；最多能放的车数就是最大匹配数 `L`。

现在要统计「重要点」：删掉该格子（边）后，最大匹配数会变小（也就是无法再放 `L` 个车）。这样的边叫做**关键边**（属于所有最大匹配的边）。显然，如果一条边不在任何最大匹配中，删掉它当然不影响；而且，任何关键边一定在我们求出的某一个最大匹配里（因为关键边属于所有最大匹配，特别属于当前找到的这个）。因此只需对当前匹配中的 `L` 条边逐一做测试：删除这条边后重新求最大匹配，若结果 `< L`，它就是重要点。

为什么这样不会误判？当前匹配的边都是允许放车的格子；若它是关键边，删除后最大匹配必减少，测试会发现；若它不是关键边，存在另一个同样大的最大匹配不用它，删除后最大匹配仍为 `L`，测试不会计入。未出现在当前匹配中的边不可能是关键边（否则它属于所有最大匹配，也属于当前这个），所以不用测试，最多 `L≤min(N,M)` 次重算。

每次重算用 Kuhn 算法（对每行 DFS 找增广路）。`N,M≤100`，`K≤N·M`，最多 100 次重算，`O(min(N,M)·N·M)` 级别，可以在时限内完成。注意删边只是在匹配计算时跳过指定格子，不要改坏原图（可以用参数 `banX,banY` 让 DFS 跳过该边）。

输出格式为 `Board T have C important blanks for L chessmen.`，其中 `T` 从 1 开始按测试数据编号；`C` 为重要点数，`L` 为最大车数。多组数据读到 EOF。`N,M` 从 1 开始编号，`K` 行列含义要对应好。

## 算法步骤

1. 循环读入 `N,M,K` 直到 EOF；清空 `adj`，读入 `K` 个允许格子 `(x,y)` 并置 `adj[x][y]=1`。
2. 求原始最大匹配 `L`；把匹配中的边保存到 `mu[],mv[]`（由 `matchR` 反查）。
3. 对每条匹配边 `(u,v)`，调用 `maxMatching(u,v)`（DFS 时跳过这条边）；若结果 `< L`，重要点计数 `C++`。
4. 按格式输出，`boardNo++`。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

#define MAXN 105

static int adj[MAXN][MAXN];
static int matchR[MAXN];
static int seen[MAXN];
static int N, M;

int dfs(int u, int banU, int banV)
{
    for (int v = 1; v <= M; ++v) {
        if (!adj[u][v] || seen[v])
            continue;
        if (u == banU && v == banV)
            continue;
        seen[v] = 1;
        if (matchR[v] == 0 || dfs(matchR[v], banU, banV)) {
            matchR[v] = u;
            return 1;
        }
    }
    return 0;
}

int maxMatching(int banU, int banV)
{
    memset(matchR, 0, sizeof(matchR));
    int res = 0;
    for (int u = 1; u <= N; ++u) {
        memset(seen, 0, sizeof(seen));
        if (dfs(u, banU, banV))
            ++res;
    }
    return res;
}

int main(void)
{
    int K;
    int boardNo = 1;
    while (scanf("%d%d%d", &N, &M, &K) == 3) {
        memset(adj, 0, sizeof(adj));
        for (int i = 0; i < K; ++i) {
            int x, y;
            scanf("%d%d", &x, &y);
            adj[x][y] = 1;
        }
        int L = maxMatching(0, 0);
        int mu[MAXN], mv[MAXN], cnt = 0;
        for (int v = 1; v <= M; ++v) {
            if (matchR[v] != 0) {
                mu[cnt] = matchR[v];
                mv[cnt] = v;
                ++cnt;
            }
        }
        int important = 0;
        for (int i = 0; i < cnt; ++i) {
            if (maxMatching(mu[i], mv[i]) < L)
                ++important;
        }
        printf("Board %d have %d important blanks for %d chessmen.\n",
               boardNo++, important, L);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：一次最大匹配 `O(N·K)`；最多测试 `L ≤ min(N,M) ≤ 100` 条匹配边，总 `O(L·N·K)`，最坏约 10⁸ 级，C 语言可过。
- 空间复杂度：`O(N + M + K)`（邻接矩阵 `O(NM)`）。

## 易错点

- 只需要测试当前最大匹配中的边；测试所有 `K` 条边会超时，而且重复计数逻辑也容易乱。
- 重新计算匹配时一定要在 DFS 中跳过被删的那条边，而不是把 `adj` 清掉不恢复（虽然也可恢复，但用 `ban` 参数更简洁）。
- `matchR` 在每次 `maxMatching` 内都要重新初始化；`seen` 在每个左部顶点 DFS 前清零。
- 输出 `Board T` 的 `T` 从 1 开始；英文句子、空格和单复数要与样例完全一致。
- 多组数据到 EOF，`boardNo` 每组递增。
