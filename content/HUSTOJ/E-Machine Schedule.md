---
title: E-Machine Schedule
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集3 · E 题 · 最小点覆盖与 König 定理
tags: [HUSTOJ, 图论, 二分图匹配, 最小点覆盖]
order: 48
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集3 · E 题

### 题目描述

As we all know, machine scheduling is a very classical problem in computer science and has been studied for a very long history. Scheduling problems differ widely in the nature of the constraints that must be satisfied and the type of schedule desired. Here we consider a 2-machine scheduling problem.

There are two machines A and B. Machine A has n kinds of working modes, which is called mode_0, mode_1, ..., mode_n-1, likewise machine B has m kinds of working modes, mode_0, mode_1, ..., mode_m-1. At the beginning they are both work at mode_0.

For k jobs given, each of them can be processed in either one of the two machines in particular mode. For example, job 0 can either be processed in machine A at mode_3 or in machine B at mode_4, job 1 can either be processed in machine A at mode_2 or in machine B at mode_4, and so on. Thus, for job i, the constraint can be represent as a triple (i, x, y), which means it can be processed either in machine A at mode_x, or in machine B at mode_y.

Obviously, to accomplish all the jobs, we need to change the machine's working mode from time to time, but unfortunately, the machine's working mode can only be changed by restarting it manually. By changing the sequence of the jobs and assigning each job to a suitable machine, please write a program to minimize the times of restarting machines.

### 输入

The input file for this program consists of several configurations. The first line of one configuration contains three positive integers: n, m (n, m < 100) and k (k < 1000). The following k lines give the constrains of the k jobs, each line is a triple: i, x, y.

The input will be terminated by a line containing a single zero.

### 输出

The output should be one integer per line, which means the minimal times of restarting machine.

### 样例输入

```text
5 5 10
0 1 1
1 1 2
2 1 3
3 1 4
4 2 1
5 2 2
6 2 3
7 2 4
8 3 3
9 4 3
0
```

### 样例输出

```text
3
```

## 思路与数学原理

**一、哪些作业不产生重启。** 两台机器一开始都在 `mode_0`。若某个作业的 `x = 0`，它可以直接在 A 的 `mode_0` 完成；若 `y = 0`，可以直接在 B 的 `mode_0` 完成。所有这类作业都可以安排在流程最开始、两台机器尚未重启时一起做完，不消耗任何重启次数，因此可以放心地把它们从图中删掉。只有 `x > 0` 且 `y > 0` 的作业才“必须”使用某台机器的某个非零模式。

**二、把“选模式”抽象成点覆盖。** 建立一张二分图 `G`：左部 `L = {A_1, ..., A_{n-1}}` 对应机器 A 的非零模式，右部 `R = {B_1, ..., B_{m-1}}` 对应机器 B 的非零模式；每个 `x > 0, y > 0` 的作业 `(i, x, y)` 对应一条边 `A_x — B_y`。要完成这条边代表的作业，A 必须切换到模式 `x`，或者 B 必须切换到模式 `y`，即所选非零模式的集合必须“碰到”每条边——这正是**顶点覆盖**：`S ⊆ L ∪ R`，使每条边至少有一个端点属于 `S`。

**三、最优重启次数 = 最小点覆盖大小 `τ(G)`。** 一台机器从 `mode_0` 出发，每重启一次只能进入一个新的模式；要使用 `t` 个不同的非零模式，至少需要重启 `t` 次。因此任何可行方案的重启次数都不少于所用非零模式的个数。设方案中实际用到的非零模式集合为 `S`，每条边所代表的作业总要在 A 的 `x` 或 B 的 `y` 上完成，故 `S` 覆盖所有边，`S` 是点覆盖，于是重启次数 `≥ |S| ≥ τ(G)`。反过来，任取一个点覆盖 `C = C_A ∪ C_B`：先处理完所有 `x=0` 或 `y=0` 的作业；然后让机器 A 依次重启到 `C_A` 中的每个模式，完成分配给 A 的作业，再让机器 B 依次重启到 `C_B` 中的每个模式，完成分配给 B 的作业。由于 `C` 覆盖每条边，每个剩余作业至少有一端在 `C` 中，总能被安排，且重启总次数恰为 `|C_A| + |C_B| = |C|`。两侧合起来，最优重启次数就是 `τ(G)`。

**四、König 定理：二分图中 `τ(G) = ν(G)`。** 其中 `ν(G)` 是最大匹配大小。

1. **下界 `τ(G) ≥ ν(G)`（弱对偶）。** 设 `M` 是任一匹配、`C` 是任一点覆盖。匹配的任意两条边不共享端点，而一个覆盖点至多“负责”匹配中的一条边，所以 `|C| ≥ |M|`，取最大匹配即得 `τ ≥ ν`。
2. **上界 `τ(G) ≤ ν(G)` 的构造。** 取一个最大匹配 `M`。从所有未被 `M` 匹配的左部点同时出发，沿交错路径搜索：先走非匹配边到右部，再走匹配边回左部，如此反复。记能到达的左部点集合为 `Z_L`，右部点集合为 `Z_R`。因为 `M` 已最大，不存在增广路，所以 `Z_R` 中没有未匹配的右部点。令

   `C = (L \ Z_L) ∪ Z_R`。

   验证 `C` 是覆盖：任取边 `(u, v)`（`u ∈ L, v ∈ R`）。若 `u ∉ Z_L`，则 `u ∈ C`；若 `u ∈ Z_L`，则当 `(u, v)` 是非匹配边时，从到达 `u` 的交错路径再走一步即可到达 `v`，故 `v ∈ Z_R`；当 `(u, v)` 是匹配边时，`u` 只能是经这条匹配边从 `v` 到达的（或以 `u` 为未匹配起点，但那样它就没有匹配边），故 `v ∈ Z_R`。两种情况 `v` 都在 `C` 中。
3. **计数。** `Z_R` 中每个点都有匹配，其匹配对象是 `Z_L` 中的点；反过来 `Z_L` 中除 `|L| − |M|` 个未匹配起点外，其余点都恰好是某个 `Z_R` 点的匹配对象。于是 `|Z_L| = |Z_R| + |L| − |M|`。因此

   `|C| = |L| − |Z_L| + |Z_R| = |L| − (|Z_R| + |L| − |M|) + |Z_R| = |M| = ν(G)`。

   结合 `τ ≥ ν`，得到 `τ(G) = ν(G)`。这就是 **König 定理**，也是本题把“最小重启次数”转化为“最大匹配”的依据。

**五、结合样例。** 样例中 `n = m = 5`，去掉 `x = 0` 或 `y = 0` 的作业后，边为 `(1,1),(1,2),(1,3),(1,4),(2,1),(2,2),(2,3),(2,4),(3,3),(4,3)`。可以取匹配 `A_1—B_1, A_2—B_2, A_3—B_3`，大小为 3；而 `A_4` 只有一个邻点 `B_3`，若取 `A_4—B_3` 则 `A_3` 无边可用，匹配不可能达到 4，所以 `ν = 3`，输出 3。例如选择模式 `A_1, A_2, A_3` 就能覆盖所有边，只需重启 3 次。

**六、实现与复杂度。** 对过滤后的二分图跑匈牙利算法求最大匹配：按左部模式 `1..n-1` 依次 DFS 找增广路，`vis` 标记右部模式，每次成功匹配数加一。一次 DFS 为 `O(k)`，共 `O(nk)` 时间；空间为 `O(n + m + k)`。注意左部从 1 枚举到 `n-1`，模式 0 已被忽略。

## 算法步骤

1. 读入 `n`；若 `n == 0` 则结束（输入以单独一行 `0` 终止，此时不读 `m, k`）。
2. 读入 `m, k`；建立左部点 `1..n-1`、右部点 `1..m-1` 的邻接表。
3. 依次读入 `k` 行三元组 `(i, x, y)`；若 `x == 0 || y == 0` 则忽略，否则加入边 `x → y`。
4. 初始化 `matchR[0..m-1] = -1`。
5. 对每个左部模式 `u = 1..n-1`：清空 `vis`，调用 `dfs(u)` 找增广路，成功则最大匹配数加一。
6. 输出最大匹配数，回到第 1 步处理下一组数据。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

#define MAXV 105
#define MAXE 1005

static int head[MAXV], to[MAXE], nxt[MAXE], edgeCnt;
static int matchR[MAXV], vis[MAXV];

static void addEdge(int u, int v)
{
    to[edgeCnt] = v;
    nxt[edgeCnt] = head[u];
    head[u] = edgeCnt++;
}

static int dfs(int u)
{
    for (int e = head[u]; e != -1; e = nxt[e]) {
        int v = to[e];
        if (vis[v])
            continue;
        vis[v] = 1;
        if (matchR[v] == -1 || dfs(matchR[v])) {
            matchR[v] = u;
            return 1;
        }
    }
    return 0;
}

int main(void)
{
    int n;
    while (scanf("%d", &n) == 1 && n != 0) {
        int m, k;
        scanf("%d %d", &m, &k);
        for (int i = 0; i < n; ++i)
            head[i] = -1;
        edgeCnt = 0;
        for (int i = 0; i < k; ++i) {
            int job, x, y;
            scanf("%d %d %d", &job, &x, &y);
            if (x == 0 || y == 0)
                continue;
            addEdge(x, y);
        }
        for (int j = 0; j < m; ++j)
            matchR[j] = -1;

        int matching = 0;
        for (int u = 1; u < n; ++u) {
            memset(vis, 0, sizeof(vis));
            if (dfs(u))
                ++matching;
        }
        printf("%d\n", matching);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(n·k)` 每组数据，其中 `n, m < 100`、`k < 1000`。
- 空间复杂度：`O(n + m + k)`，用于邻接表、匹配数组和访问标记。

## 易错点

- 输入以单独一行 `0` 结束：先读 `n`，判断 `n == 0` 就退出，不能直接连读 `n, m, k`。
- 只有 `x == 0` 或 `y == 0` 的作业可以忽略；判断条件是“或”，不是“且”。它们可在初始 `mode_0` 下完成。
- 机器模式编号从 0 开始，左部枚举应从 `1` 到 `n-1`；把 0 也建进图或参与匹配会多算。
- 要求的是**重启次数**，不是作业数；由 König 定理它等于最大匹配数，不是最大独立集。
- `vis` 标记的是右部（机器 B 的模式），每轮 DFS 前必须重置。
- 若一条边两端都是 0（`x = y = 0`）同样被忽略；这类作业初始即可完成。
- 多组数据直到 `0`，每组输出一行；样例结尾的 `0` 不是数据。
