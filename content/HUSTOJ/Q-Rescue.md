---
title: Q-Rescue
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集2 · Q 题 · 带守卫权值的多源最短时间
tags: [HUSTOJ, 搜索, 最短路]
order: 42
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集2 · Q 题

### 题目描述

Angel was caught by the MOLIGPY! He was put in prison by Moligpy. The prison is described as a N * M (N, M <= 200) matrix. There are WALLs, ROADs, and GUARDs in the prison.

Angel's friends want to save Angel. Their task is: approach Angel. We assume that "approach Angel" is to get to the position where Angel stays. When there's a guard in the grid, we must kill him (or her?) to move into the grid. We assume that we moving up, down, right, left takes us 1 unit time, and killing a guard takes 1 unit time, too. And we are strong enough to kill all the guards.

You have to calculate the minimal time to approach Angel. (We can move only UP, DOWN, LEFT and RIGHT, to the neighbor grid within bound, of course.)

### 输入

First line contains two integers stand for N and M.

Then N lines follows, every line has M characters. "." stands for road, "a" stands for Angel, and "r" stands for each of Angel's friend.

Process to the end of the file.

### 输出

For each test case, your program should output a single integer, standing for the minimal time needed. If such a number does no exist, you should output a line containing "Poor ANGEL has to stay in the prison all his life."

### 样例输入

```text
7 8
#.#####.
#.a#..r.
#..#x...
..#..#.#
#...##..
.#......
........
```

### 样例输出

```text
13
```

## 思路与数学原理

把每个可走格子看成顶点，向上下左右相邻格子连边：进入普通格（`.`、`a`、`r`）要 1 单位时间；进入有守卫的格（`x`）要多花 1 单位时间杀守卫，所以边权为 2。多个朋友 `r` 都可以出发，目标是走到安琪儿 `a`。于是问题变成：多源带权最短路。

不能直接用普通 BFS：BFS 只在边权全为 1 时保证第一次到达即最短；这里有边权 2，先到某格子的路径不一定总时间最短。可以把「多源」处理成：初始把所有 `r` 的 `dist` 设为 0 并全部入优先队列，然后做 Dijkstra；等价于加一个虚拟源点向每个 `r` 连权 0 的边。

Dijkstra 的贪心基础：每轮从优先队列取出 `dist` 最小的未确定状态 `(r,c)`；设 `d` 是它的当前距离，如果存在一条到它的更短路 `d'<d`，沿更短路走，第一次离开已确定集合时经过边 `(u,v)`，那么 `dist[v] ≤ dist[u]+w(u,v) < d`（边权为正），这个 `v` 应更早被取出，矛盾。因此 `d` 已经是最优值，可以用于松弛四邻：`dist[nr][nc] = min(dist[nr][nc], d + (grid[nr][nc]=='x' ? 2 : 1))`。

数据规模 `N,M≤200`，共 40000 个格子、每个 4 条边。用数组实现的二叉堆维护 `(距离,行,列)`，复杂度 `O(NM log(NM))`；距离最大不超过几百，`int` 足够。若最终 `a` 的距离是无穷大，说明无法到达，输出 `Poor ANGEL has to stay in the prison all his life.`。多组数据读到 EOF。

## 算法步骤

1. 循环读入 `N,M` 直到 EOF，再读入 `N` 行地图。
2. 初始化所有 `dist=N∞`；找到 `a`；把所有 `r` 的 `dist` 设 0 并压入最小堆。
3. 重复：弹出距离最小的格子 `(r,c)`；若 `d` 与当前 `dist` 不同则跳过；若该格是 `a`，当前 `d` 即答案；向四个邻居松弛，入堆条件为 `新距离 < dist[邻居]`。
4. 输出答案；若堆空仍未到 `a`，输出规定英文句子。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

#define MAXN 205
#define INF 1000000000
#define HEAPSZ 500000

typedef struct {
    int d, r, c;
} HeapNode;

static char grid[MAXN][MAXN];
static int dist[MAXN][MAXN];
static HeapNode heap[HEAPSZ];
static int hs = 0;

static void push(int d, int r, int c)
{
    int i = hs++;
    heap[i] = (HeapNode){d, r, c};
    while (i > 0) {
        int p = (i - 1) / 2;
        if (heap[p].d <= heap[i].d)
            break;
        HeapNode t = heap[p];
        heap[p] = heap[i];
        heap[i] = t;
        i = p;
    }
}

static HeapNode pop(void)
{
    HeapNode ret = heap[0];
    heap[0] = heap[--hs];
    int i = 0;
    while (1) {
        int l = 2 * i + 1, r = 2 * i + 2, m = i;
        if (l < hs && heap[l].d < heap[m].d) m = l;
        if (r < hs && heap[r].d < heap[m].d) m = r;
        if (m == i) break;
        HeapNode t = heap[m];
        heap[m] = heap[i];
        heap[i] = t;
        i = m;
    }
    return ret;
}

int main(void)
{
    int n, m;
    const int dr[4] = {-1, 1, 0, 0};
    const int dc[4] = {0, 0, -1, 1};
    while (scanf("%d%d", &n, &m) == 2) {
        for (int i = 0; i < n; ++i)
            scanf("%s", grid[i]);
        for (int i = 0; i < n; ++i)
            for (int j = 0; j < m; ++j)
                dist[i][j] = INF;
        hs = 0;
        int ar = -1, ac = -1;
        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < m; ++j) {
                if (grid[i][j] == 'r') {
                    dist[i][j] = 0;
                    push(0, i, j);
                } else if (grid[i][j] == 'a') {
                    ar = i;
                    ac = j;
                }
            }
        }
        int ans = INF;
        while (hs > 0) {
            HeapNode cur = pop();
            if (cur.d != dist[cur.r][cur.c])
                continue;
            if (cur.r == ar && cur.c == ac) {
                ans = cur.d;
                break;
            }
            for (int k = 0; k < 4; ++k) {
                int nr = cur.r + dr[k], nc = cur.c + dc[k];
                if (nr < 0 || nr >= n || nc < 0 || nc >= m)
                    continue;
                if (grid[nr][nc] == '#')
                    continue;
                int w = (grid[nr][nc] == 'x') ? 2 : 1;
                if (cur.d + w < dist[nr][nc]) {
                    dist[nr][nc] = cur.d + w;
                    push(dist[nr][nc], nr, nc);
                }
            }
        }
        if (ans == INF)
            printf("Poor ANGEL has to stay in the prison all his life.\n");
        else
            printf("%d\n", ans);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(NM log(NM))` 每组，最多约 40000 个状态。
- 空间复杂度：`O(NM)`，其中堆最多存下若干次松弛的候选状态。

## 易错点

- 不能直接用普通 BFS：进入 `x` 的代价是 2，应使用 Dijkstra（或带权 BFS 的优先队列）。
- 多个朋友 `r`：应把所有 `r` 同时作为源点入队，而不是只从一个出发。
- 进入 `x` 的代价是「移动 1 + 杀守卫 1」；放在原地不花杀守卫的时间，只有进入才付。
- 不可达输出句子的拼写、大小写、空格与句点必须与题目一致。
- 输入有多组，读到 EOF；每组要重置 `dist` 与堆。
