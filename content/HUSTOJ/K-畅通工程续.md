---
title: K-畅通工程续
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集2 · K 题 · 单源最短路 Dijkstra
tags: [HUSTOJ, 图论, 最短路]
order: 36
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集2 · K 题

### 题目描述

某省自从实行了很多年的畅通工程计划后，终于修建了很多路。不过路多了也不好，每次要从一个城镇到另一个城镇时，都有许多种道路方案可以选择，而某些方案要比另一些方案行走的距离要短很多。这让行人很困扰。

现在，已知起点和终点，请你计算出要从起点到终点，最短需要行走多少距离。

### 输入

本题目包含多组数据，请处理到文件结束。
每组数据第一行包含两个正整数N和M(0<N<200,0<M<1000)，分别代表现有城镇的数目和已修建的道路的数目。城镇分别以0～N-1编号。
接下来是M行道路信息。每一行有三个整数A,B,X(0<=A,B<N,A!=B,0<X<10000),表示城镇A和城镇B之间有一条长度为X的双向道路。
再接下一行有两个整数S,T(0<=S,T<N)，分别代表起点和终点。

### 输出

对于每组数据，请在一行里输出最短需要行走的距离。如果不存在从S到T的路线，就输出-1.

### 样例输入

```text
3 3
0 1 1
0 2 3
1 2 1
0 2
3 1
0 1 1
1 2
```

### 样例输出

```text
2
-1
```

## 思路与数学原理

城镇是顶点，道路是带正权的无向边，要求 `S` 到 `T` 的最短路径长度——标准的单源最短路。因为边权都为正，可以用 Dijkstra 算法。

设 `dist[v]` 表示从源点 `S` 到 `v` 目前已知的最短距离。Dijkstra 每轮在所有未确定的顶点中选出 `dist` 最小的顶点 `u`，把它的距离「确定」下来，然后用 `u` 去松弛所有邻点：若 `dist[u] + w(u,v) < dist[v]`，就更新 `dist[v]`。

为什么这样贪心是正确的？假设当前未确定顶点中 `dist[u]` 最小，而存在一条从 `S` 到 `u` 的路比 `dist[u]` 更短。沿这条路从 `S` 走到 `u`，第一次离开已确定集合时经过某条边 `(x,y)`（`x` 已确定、`y` 未确定），那么 `dist[y] ≤ dist[x] + w(x,y)`，且由于边权为正，`dist[x] + w(x,y)` 小于这条路径到 `u` 的长度，从而 `dist[y] < dist[u]`，与 `u` 是未确定顶点中 `dist` 最小者矛盾。因此 `dist[u]` 已经最优，可以安全确定。这就是 Dijkstra 的贪心正确性（也是最短路的「割性质」）。

实现用邻接矩阵 `g[u][v]`，`O(N²)` 的朴素 Dijkstra 对 `N<200` 足够快；若两点间有多条路，取最小权值。无法到达时 `dist[T]=∞`，输出 `-1`。注意 `S==T` 时答案为 0。

多组数据，每组道路读完后再读起终点 `S,T`，直到 EOF。

## 算法步骤

1. 循环读入 `N,M`，直到 EOF；用 `g` 存双向边，取较小权值。
2. 读入 `S,T`；初始化 `dist[i]=∞`、`used[i]=false`，`dist[S]=0`。
3. 重复 `N` 轮：选未确定且 `dist` 最小的顶点 `u`；若不存在或 `dist[u]=∞` 则停止；标记 `u` 已确定，用它松弛所有未确定邻点。
4. 输出 `dist[T]`，若为无穷大则输出 `-1`。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

#define MAXN 205
#define INF 1000000000

static int g[MAXN][MAXN];
static int dist[MAXN];
static int used[MAXN];

int main(void)
{
    int n, m;
    while (scanf("%d%d", &n, &m) == 2) {
        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < n; ++j)
                g[i][j] = (i == j) ? 0 : INF;
        }
        for (int i = 0; i < m; ++i) {
            int a, b, x;
            scanf("%d%d%d", &a, &b, &x);
            if (x < g[a][b]) {
                g[a][b] = x;
                g[b][a] = x;
            }
        }
        int s, t;
        scanf("%d%d", &s, &t);

        for (int i = 0; i < n; ++i) {
            dist[i] = INF;
            used[i] = 0;
        }
        dist[s] = 0;

        for (int iter = 0; iter < n; ++iter) {
            int u = -1;
            for (int i = 0; i < n; ++i) {
                if (!used[i] && (u == -1 || dist[i] < dist[u]))
                    u = i;
            }
            if (u == -1 || dist[u] == INF)
                break;
            used[u] = 1;
            for (int v = 0; v < n; ++v) {
                if (!used[v] && g[u][v] < INF &&
                    dist[u] + g[u][v] < dist[v])
                    dist[v] = dist[u] + g[u][v];
            }
        }

        printf("%d\n", dist[t] == INF ? -1 : dist[t]);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(N²)` 每组（朴素 Dijkstra + 邻接矩阵），`N<200` 时约 4 万次操作；`M` 的读入为 `O(M)`。
- 空间复杂度：`O(N²)`。

## 易错点

- 图是无向的：`a→b` 和 `b→a` 都要加边。
- 两个城镇之间可能有多条路，邻接矩阵要取最小值，不能后读的覆盖前面的更优边。
- `S==T` 时最短路长度是 0；若不存在路径才输出 `-1`。
- 多组数据一直到 EOF；每组开始要重新初始化 `g`、`dist`、`used`。
- Dijkstra 只适用于非负边权；本题边权为正，满足条件。不要用 BFS 当最短路（每条边长度不同）。
