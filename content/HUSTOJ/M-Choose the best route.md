---
title: M-Choose the best route
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集2 · M 题 · 反向建图 + 单源最短路
tags: [HUSTOJ, 图论, 最短路]
order: 38
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集2 · M 题

### 题目描述

One day , Kiki wants to visit one of her friends. As she is liable to carsickness , she wants to arrive at her friend’s home as soon as possible . Now give you a map of the city’s traffic route, and the stations which are near Kiki’s home so that she can take. You may suppose Kiki can change the bus at any station. Please find out the least time Kiki needs to spend. To make it easy, if the city have n bus stations ,the stations will been expressed as an integer 1,2,3…n.

### 输入

There are several test cases.
Each case begins with three integers n, m and s,(n<1000,m<20000,1=<s<=n) n stands for the number of bus stations in this city and m stands for the number of directed ways between bus stations .(Maybe there are several ways between two bus stations .) s stands for the bus station that near Kiki’s friend’s home.
Then follow m lines ,each line contains three integers p , q , t (0<t<=1000). means from station p to station q there is a way and it will costs t minutes .
Then a line with an integer w(0<w<n), means the number of stations Kiki can take at the beginning. Then follows w integers stands for these stations.

### 输出

The output contains one line for each data set : the least time Kiki needs to spend ,if it’s impossible to find such a route ,just output “-1”.

### 样例输入

```text
5 8 5
1 2 2
1 5 3
1 3 4
2 4 7
2 5 6
2 3 5
3 5 1
4 5 1
2
2 3
4 3 4
1 2 3
1 3 4
2 3 2
1
1
```

### 样例输出

```text
1
-1
```

## 思路与数学原理

城市道路是**有向**的：`p → q` 表示只能从 `p` 坐车到 `q`，耗时 `t`。Kiki 可以从 `w` 个起始站中的任意一个出发，目标固定为 `s`（朋友家附近的车站），求最少时间。

如果对每个起始站分别跑 Dijkstra，`w` 可能很大，太慢。利用有向图的一个对称性：把图中每条边反向，得到反向图 `Gᵀ`；那么原图中从 `u` 到 `s` 的一条路径，反向读就是 `Gᵀ` 中从 `s` 到 `u` 的一条路径，且总耗时完全相同。因此只要在反向图上从 `s` 出发跑一次 Dijkstra，得到 `dist[u]`，它正是原图中 `u → s` 的最短时间。答案是所有起始站 `u` 中 `dist[u]` 的最小值（不能到达的记无穷大，若全不可达输出 `-1`）。

反向建图：读入 `p q t`（`p→q`）时，存 `g[q][p] = min(g[q][p], t)`。注意不要把方向存反。

正确性依赖 Dijkstra 的贪心：边权 `t>0`，每次选未确定顶点中 `dist` 最小者并松弛；由割性质它不会被更短的路径后来推翻。反向图上每条路径与原图路径一一对应，所以最短距离相等。反向图有多个「目标起点」，我们一次从 `s` 求出到所有顶点的最短路，再对起始站取最小，省去了多次最短路。

`n<1000`、`m<20000`，用邻接矩阵 `O(n²)` 的朴素 Dijkstra 即可，每次约 10⁶ 次；若有重边，存最小值。对于每条查询（多组测试数据），读到 EOF 结束。

## 算法步骤

1. 循环读入 `n,m,s`，直到 EOF。
2. 初始化 `g[1..n][1..n]`：对角线 0，其余无穷大。
3. 读入 `m` 条有向边 `p,q,t`，在反向图中存 `g[q][p]=min(g[q][p],t)`。
4. 读入 `w` 及 `w` 个起始站。
5. 从 `s` 出发在反向图上跑 Dijkstra，得到 `dist[1..n]`。
6. 在起始站中取 `dist` 的最小值；无穷大则输出 `-1`。

## C 语言代码

```c
#include <stdio.h>

#define MAXN 1005
#define INF 1000000000

static int g[MAXN][MAXN];
static int dist[MAXN];
static int used[MAXN];

int main(void)
{
    int n, m, s;
    while (scanf("%d%d%d", &n, &m, &s) == 3) {
        for (int i = 1; i <= n; ++i) {
            for (int j = 1; j <= n; ++j)
                g[i][j] = (i == j) ? 0 : INF;
        }
        for (int i = 0; i < m; ++i) {
            int p, q, t;
            scanf("%d%d%d", &p, &q, &t);
            /* 原图 p -> q，反向图中存 q -> p */
            if (t < g[q][p])
                g[q][p] = t;
        }
        for (int i = 1; i <= n; ++i) {
            dist[i] = INF;
            used[i] = 0;
        }
        dist[s] = 0;
        for (int iter = 0; iter < n; ++iter) {
            int u = -1;
            for (int i = 1; i <= n; ++i) {
                if (!used[i] && (u == -1 || dist[i] < dist[u]))
                    u = i;
            }
            if (u == -1 || dist[u] == INF)
                break;
            used[u] = 1;
            for (int v = 1; v <= n; ++v) {
                if (!used[v] && g[u][v] < INF &&
                    dist[u] + g[u][v] < dist[v])
                    dist[v] = dist[u] + g[u][v];
            }
        }

        int w;
        scanf("%d", &w);
        int ans = INF;
        for (int i = 0; i < w; ++i) {
            int start;
            scanf("%d", &start);
            if (dist[start] < ans)
                ans = dist[start];
        }
        printf("%d\n", ans == INF ? -1 : ans);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(n² + m + w)` 每组，`n<1000`，约 10⁶ 次。
- 空间复杂度：`O(n²)`。

## 易错点

- 边是有向的，只能 `p→q`；反向建图时存成 `q→p`，不要写反。
- 起始站有 `w` 个，答案取它们到 `s` 的最小值；`w` 可能为 0 吗？题目说 `w>0`。
- 不可达时输出 `-1`；若起点就是 `s`，距离为 0。
- 多组数据读到 EOF，每组要重新初始化 `g`、`dist`、`used`。
- 反向图的最短路与原图最短路等长，这是由路径反转的一一对应得到的。
