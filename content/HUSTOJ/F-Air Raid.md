---
title: F-Air Raid
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集3 · F 题 · DAG 最小路径覆盖与二分图匹配
tags: [HUSTOJ, 图论, 二分图匹配]
order: 49
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集3 · F 题

### 题目描述

Consider a town where all the streets are one-way and each street leads from one intersection to another. It is also known that starting from an intersection and walking through town's streets you can never reach the same intersection i.e. the town's streets form no cycles.

With these assumptions your task is to write a program that finds the minimum number of paratroopers that can descend on the town and visit all the intersections of this town in such a way that more than one paratrooper visits no intersection. Each paratrooper lands at an intersection and can visit other intersections following the town streets. There are no restrictions about the starting intersection for each paratrooper.

### 输入

Your program should read sets of data. The first line of the input file contains the number of the data sets. Each data set specifies the structure of a town and has the format:

no_of_intersections
no_of_streets
S1 E1
S2 E2
......
Sno_of_streets Eno_of_streets

The first line of each data set contains a positive integer no_of_intersections (greater than 0 and less or equal to 120), which is the number of intersections in the town. The second line contains a positive integer no_of_streets, which is the number of streets in the town. The next no_of_streets lines, one for each street in the town, are randomly ordered and represent the town's streets. The line corresponding to street k (k <= no_of_streets) consists of two positive integers, separated by one blank: Sk (1 <= Sk <= no_of_intersections) - the number of the intersection that is the start of the street, and Ek (1 <= Ek <= no_of_intersections) - the number of the intersection that is the end of the street. Intersections are represented by integers from 1 to no_of_intersections.

There are no blank lines between consecutive sets of data. Input data are correct.

### 输出

The result of the program is on standard output. For each input data set the program prints on a single line, starting from the beginning of the line, one integer: the minimum number of paratroopers required to visit all the intersections in the town.

### 样例输入

```text
2
4
3
3 4
1 3
2 3
3
3
1 3
1 2
2 3
```

### 样例输出

```text
2
1
```

## 思路与数学原理

城镇的街道全是单向的，且无环，构成一个有向无环图（DAG）。每个伞兵降落在某个路口，然后沿街道访问若干个路口；要求所有路口都被访问且每个路口只被一个伞兵访问。这正是一个**最小路径覆盖**问题：用最少条互不相交（顶点不相交）的有向路径覆盖所有顶点。

把每个路口 `u` 拆成两个点：左部的 `u_out` 和右部的 `u_in`。对原图每条有向边 `u→v`，在二分图中连一条边 `u_out — v_in`。设这个二分图的最大匹配为 `M`，则 DAG 的最小路径覆盖数为 `n − M`。

证明：一条覆盖 `k` 个顶点的路径含有 `k−1` 条相邻的边；把所有路径上的这些边拿出来，每个顶点至多有一条入边、至多有一条出边，因此在拆点后的二分图中构成一个大小为 `n − (#路径数)` 的匹配（每条边由 `u_out→v_in` 表示）。所以若用 `p` 条路径覆盖，就有 `n−p ≤ M`，即 `p ≥ n−M`。

反过来，给定一个大小为 `M` 的匹配，匹配中的每条边 `u_out→v_in` 表示在原图中让 `u` 的路径接着走到 `v`。由于匹配中每个 `u_out` 至多连一条边、每个 `v_in` 至多被一条边连入，原图中每个顶点至多有一个后继和一个前驱；又因为原图无环，这些边不会形成环，只会形成若干条路径（以及孤立点）。于是得到 `n−M` 条顶点不相交的路径覆盖全部顶点。两边结合，最小路径覆盖数恰为 `n−M`。这也说明每个匹配边都对应「少用一名伞兵」。

因此算法就是：对拆点后的二分图求最大匹配（匈牙利算法），输出 `n − 匹配数`。本题 `n ≤ 120`，用 `O(VE)` 的 Kuhn 增广路算法即可。输入第一行是数据组数，每组先给 `n`、`m`，再给 `m` 条有向边。

匈牙利算法：对左部每个点 `u`，清空访问标记，DFS 尝试找一条增广路；若能找到未匹配的右部点，或能把它原来匹配的左部点「让」给别的右部点，就增加一条匹配。增广路定理保证反复增广直到没有增广路时得到最大匹配。

## 算法步骤

1. 读入数据组数 `T`。
2. 每组读入 `n,m`，建立 `adj[u]`（`u→v` 的边）。
3. 初始化 `matchR[1..n]=0`；对 `u=1..n` 清空 `seen` 并调用 `dfs(u)`，能增广则 `matching++`。
4. 输出 `n − matching`，每组一行。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

#define MAXN 130

int adj[MAXN][MAXN];
int deg[MAXN];
int matchR[MAXN];
int seen[MAXN];

int dfs(int u)
{
    for (int i = 0; i < deg[u]; ++i) {
        int v = adj[u][i];
        if (seen[v])
            continue;
        seen[v] = 1;
        if (matchR[v] == 0 || dfs(matchR[v])) {
            matchR[v] = u;
            return 1;
        }
    }
    return 0;
}

int main(void)
{
    int T;
    if (scanf("%d", &T) != 1)
        return 0;
    while (T--) {
        int n, m;
        scanf("%d%d", &n, &m);
        memset(deg, 0, sizeof(deg));
        for (int i = 0; i < m; ++i) {
            int s, e;
            scanf("%d%d", &s, &e);
            adj[s][deg[s]++] = e;
        }
        memset(matchR, 0, sizeof(matchR));
        int matching = 0;
        for (int u = 1; u <= n; ++u) {
            memset(seen, 0, sizeof(seen));
            if (dfs(u))
                ++matching;
        }
        printf("%d\n", n - matching);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(n · m)` 每组（Kuhn 算法），`n ≤ 120`，非常宽裕。
- 空间复杂度：`O(n + m)`（邻接表与匹配数组）。

## 易错点

- 是最小**路径**覆盖不是最小边覆盖；公式是 `n − 最大匹配`，不是 `n/2` 或别的。
- 拆点要「左边是出点、右边是入点」；每条原边 `u→v` 对应二分边 `u_out→v_in`。
- 题目保证无环；如果原图有环，路径覆盖与匹配的关系会受环影响，需另作处理。
- 每组数据要清空 `matchR` 和邻接表计数器；`seen` 在每次尝试增广前清空。
- 匈牙利递归中，`matchR[v]==0` 或 `dfs(matchR[v])` 成功都可匹配，别忘了更新 `matchR[v]=u`。
