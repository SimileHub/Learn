---
title: S-拯救丁爸
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集3 · S 题 · 带守卫权值的多源最短路
tags: [HUSTOJ, 最短路, Dijkstra, 优先队列]
order: 62
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集3 · S 题

### 题目描述

丁爸被火星人抓走了，关在一个N * M（N，M <= 200）矩形的监狱（监狱里有墙壁、道路和警卫队）。

丁爸的学生想拯救他（到达丁爸停留的位置即视为成功）。拯救过程中若遇到警卫，则必须干掉（丁爸的学生足够强大，能够战胜所有的警卫）。假设每次向上，向下，向右，向左移动需要1个单位时间，杀死一个守卫额外需要1个单位时间。

请计算：拯救丁爸需要的最短时间（每次只能上，下，左，右移动到边界内的邻居网格）。

### 输入

题目包含多组测试数据。

每组数据第一行包含两个整数N和M。
然后是N行，每行包含M个字符。
其中：
“.” 代表道路，
“a”代表丁爸的位置，
每个“r”代表丁爸的一个学生，
"x"代表警卫，
“#”代表墙壁。

处理到文件的末尾。

### 输出

对于每组数据，请输出拯救丁爸需要的最短时间。
如果实在无法救出丁爸，请输出一句： "Poor Dingba has to stay in the prison all his life."
每组数据输出一行。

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

把每个非墙格子看成图的一个顶点，向上下左右相邻的非墙格子连有向边。设从 `u` 走一步进入 `v`：移动本身花 1 单位时间；如果 `v` 是警卫 `x`，还要再花 1 单位时间干掉警卫，所以边权为 `w(u→v) = 1 + [g[v]=='x']`，即进入普通格（`.`、`a`、`r`）权为 1，进入 `x` 权为 2。学生从任意一个 `r` 出发，起点不花时间；到达 `a` 即成功。要求的是“从任意一个 `r` 到 `a` 的最短时间”，也就是多源最短路。

多源可以统一处理：假想一个虚拟源点 `S`，向每个 `r` 连一条权为 0 的边，那么从 `S` 到任意格子的最短路就是“从某个 `r` 出发”的最短路。实现时不需要真的建这个点：把所有 `r` 的 `dist` 初始化为 0 并全部压入优先队列即可。若只有一个学生，就退化为单源最短路；有多个学生时取所有起点中的最优者。

因为边权只有正的 1 和 2，不能直接用普通 BFS（BFS 只在边权全为 1 时保证第一次到达即为最短）。这里使用 Dijkstra 算法：`dist[x][y]` 表示从任意 `r` 到 `(x,y)` 的当前最短时间估计，初始时所有 `r` 为 0、其余为无穷大；每次从优先队列中取出 `dist` 最小的格子 `(x,y)`，用它的距离去松弛四个邻居：

`dist[nx][ny] = min(dist[nx][ny], dist[x][y] + w((x,y)→(nx,ny)))`，

其中 `w` 按上式计算。所有边权均为正，满足 Dijkstra 的适用条件。

Dijkstra 正确性的要点：设当前从堆中取出的最小距离是 `d`，对应顶点 `u`。若存在一条从源到 `u` 的路径长度 `d'<d`，沿这条路径从源走向 `u`，取第一个尚未被确定（尚未出堆）的顶点 `v`，它前面的顶点 `p` 已被确定且 `dist[p]` 是最优的。当 `p` 被确定时，边 `(p,v)` 已经松弛过，因此 `dist[v] ≤ dist[p] + w(p,v) ≤ d' < d`；这会使 `v` 比 `u` 更早（或同时）从堆中弹出，与 `u` 是当前最小相矛盾。所以 `u` 的当前距离就是最终最短路。按这一归纳，每个顶点第一次以有效距离出堆时即被确定。

一个容易疑惑的点是“警卫是不是只能杀一次”。所有边权都是正数，因此任何最短路径都不会重复经过同一个格子（绕一圈只会让时间严格增加，去掉环更短），所以进入某个 `x` 至多一次，每条最短路径上进入 `x` 付 2 的时间恰好对应“移动 1 + 杀警卫 1”，不需要额外记录“哪些警卫已被杀掉”的状态。若当前弹出的格子就是 `a`，其距离已经是最终答案，可以直接停止；如果堆空仍未到达 `a`，说明不存在可达路径，按题目要求输出英文句子。

实现细节：用数组实现二叉小根堆，堆中元素为 `(距离, 格子编号)`。由于同一个格子可能被多次更新，堆里会有旧距离的冗余项；出堆时若 `d != dist[x][y]` 就跳过（懒删除）。每个格子至多被成功松弛常数次，总入堆次数为 `O(NM)`，因此时间复杂度为 `O(NM log(NM))`。`N,M≤200`，最多 `40000` 个格子、约 `160000` 条有向边；最短时间不超过 `2NM`（简单路径每条边至多权 2），用 `int` 足够。多组数据一直处理到文件末尾，每组要重新初始化 `dist` 和堆。

## 算法步骤

1. 循环读入 `N,M`，直到 EOF；读入 `N` 行地图（每行一个字符串）。
2. 把 `dist` 全部置为无穷大（`INF`），清空堆；扫描地图：遇到 `r` 令 `dist=0` 并压入堆 `(0,编号)`；记录 `a` 的位置。
3. 当堆非空时：弹出最小的 `(d, id)`，若 `d != dist[x][y]` 则跳过（过期项）；若该格是 `a`，则 `ans=d` 并退出循环；否则枚举四个邻居 `(nx,ny)`：越界或是 `#` 则跳过；令 `w = (g[nx][ny]=='x') ? 2 : 1`，`nd = d + w`；若 `nd < dist[nx][ny]`，更新 `dist[nx][ny]=nd` 并压入堆。
4. 若 `ans` 仍为 `INF`，输出 `Poor Dingba has to stay in the prison all his life.`；否则输出 `ans`。
5. 处理下一组数据。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

#define MAXN 205
#define MAXV (MAXN * MAXN)
#define INF 0x3f3f3f3f

typedef struct {
    int d;
    int v;
} Node;

static char grid[MAXN][MAXN];
static int dist[MAXN][MAXN];
static Node heap[5 * MAXV + 10];
static int hsz;

static void heap_push(int d, int v)
{
    int i = hsz++;
    while (i > 0) {
        int p = (i - 1) >> 1;
        if (heap[p].d <= d)
            break;
        heap[i] = heap[p];
        i = p;
    }
    heap[i].d = d;
    heap[i].v = v;
}

static Node heap_pop(void)
{
    Node top = heap[0];
    Node last = heap[--hsz];
    int i = 0;
    for (;;) {
        int l = i * 2 + 1;
        if (l >= hsz)
            break;
        int r = l + 1;
        int c = (r < hsz && heap[r].d < heap[l].d) ? r : l;
        if (heap[c].d >= last.d)
            break;
        heap[i] = heap[c];
        i = c;
    }
    heap[i] = last;
    return top;
}

int main(void)
{
    int n, m;
    while (scanf("%d %d", &n, &m) == 2) {
        for (int i = 0; i < n; ++i)
            scanf("%s", grid[i]);
        memset(dist, 0x3f, sizeof(dist));
        hsz = 0;
        int target = -1;
        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < m; ++j) {
                if (grid[i][j] == 'r') {
                    dist[i][j] = 0;
                    heap_push(0, i * m + j);
                } else if (grid[i][j] == 'a') {
                    target = i * m + j;
                }
            }
        }
        int ans = INF;
        if (target >= 0) {
            static const int dx[4] = {-1, 1, 0, 0};
            static const int dy[4] = {0, 0, -1, 1};
            while (hsz > 0) {
                Node cur = heap_pop();
                int x = cur.v / m, y = cur.v % m;
                if (cur.d != dist[x][y])
                    continue;
                if (cur.v == target) {
                    ans = cur.d;
                    break;
                }
                for (int d = 0; d < 4; ++d) {
                    int nx = x + dx[d], ny = y + dy[d];
                    if (nx < 0 || nx >= n || ny < 0 || ny >= m)
                        continue;
                    if (grid[nx][ny] == '#')
                        continue;
                    int w = (grid[nx][ny] == 'x') ? 2 : 1;
                    int nd = cur.d + w;
                    if (nd < dist[nx][ny]) {
                        dist[nx][ny] = nd;
                        heap_push(nd, nx * m + ny);
                    }
                }
            }
        }
        if (ans == INF)
            printf("Poor Dingba has to stay in the prison all his life.\n");
        else
            printf("%d\n", ans);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：每组 `O(NM log(NM))`。共有 `O(NM)` 个状态，每个状态至多成功松弛常数次，每次堆操作 `O(log(NM))`。
- 空间复杂度：`O(NM)`，用于地图、`dist` 以及大小与 `NM` 同阶的堆；`N,M≤200` 时最多处理 40000 个格子。

## 易错点

- 进入 `x` 的总代价是 **2**（移动 1 + 杀警卫 1），不是 1 或 3；进入 `a`、`r`、`.` 的代价才是 1。代价记在“进入的格子”上。
- 边权不全是 1，普通 BFS 不能保证最短路；应使用 Dijkstra（或能处理权 1、2 的优先队列/双端队列变形）。本代码用二叉堆。
- 可能有多个学生 `r`：必须把所有 `r` 的 `dist` 都初始化为 0 并全部入堆，不能只从第一个 `r` 出发。
- 堆里可能有同一个格子的多个过期距离；弹出时要检查 `d != dist[x][y]`，否则会用旧距离继续松弛。
- `#` 是墙，不可进入；`a` 是终点、不是墙；地图读入用 `%s` 按行读字符串即可。
- 不可达时输出句子的拼写、大小写和句点必须与题面一致：`Poor Dingba has to stay in the prison all his life.`
- 多组测试数据读到 EOF，每组都要清空 `dist` 和堆，不能残留上一组的状态。
- 距离上界为 `2NM`，`INF` 要足够大（如 `0x3f3f3f3f`）；判断不可达用 `ans == INF`。
- 第一次弹出 `a` 时即可停止，因为 Dijkstra 保证此时距离已经最小。
