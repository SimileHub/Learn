---
title: N-A strange lift
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集2 · N 题 · 电梯状态图上的 BFS
tags: [HUSTOJ, 图论, 广度优先搜索]
order: 39
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集2 · N 题

### 题目描述

There is a strange lift.The lift can stop can at every floor as you want, and there is a number Ki(0 <= Ki <= N) on every floor.The lift have just two buttons: up and down.When you at floor i,if you press the button "UP" , you will go up Ki floor,i.e,you will go to the i+Ki th floor,as the same, if you press the button "DOWN" , you will go down Ki floor,i.e,you will go to the i-Ki th floor. Of course, the lift can't go up high than N,and can't go down lower than 1. For example, there is a buliding with 5 floors, and k1 = 3, k2 = 3,k3 = 1,k4 = 2, k5 = 5.Begining from the 1 st floor,you can press the button "UP", and you'll go up to the 4 th floor,and if you press the button "DOWN", the lift can't do it, because it can't go down to the -2 th floor,as you know ,the -2 th floor isn't exist.
Here comes the problem: when you are on floor A,and you want to go to floor B,how many times at least he has to press the button "UP" or "DOWN"?

### 输入

The input consists of several test cases.,Each test case contains two lines.
The first line contains three integers N ,A,B( 1 <= N,A,B <= 200) which describe above,The second line consist N integers k1,k2,....kn.
A single 0 indicate the end of the input.

### 输出

For each case of the input output a interger, the least times you have to press the button when you on floor A,and you want to go to floor B.If you can't reach floor B,printf "-1".

### 样例输入

```text
5 1 5
3 3 1 2 5
0
```

### 样例输出

```text
3
```

## 思路与数学原理

把每一层楼看成一个顶点。从第 `i` 层出发，如果按「上」可以到达 `i+k[i]` 层，按「下」可以到达 `i−k[i]` 层（必须在 `1..N` 内）。每次按按钮就是沿一条边移动一步，所以问题就是：在有向图中，从 `A` 到 `B` 的最少边数。

这张图所有边权都是 1，因此用广度优先搜索（BFS）。BFS 从起点出发，按「距离 0、1、2、…」的层次向外扩展；第一次访问某个顶点时，经过的边数一定是所有路径中最少的。证明：若存在更短路径，该路径上距离更小的顶点会先被访问并把它加入队列，矛盾。因此 `dist` 第一次被赋值时即最短路长度；若搜索结束仍为 −1，则不可达。

状态只需要「当前楼层」和「步数」，到达同一楼层的先后顺序不影响之后能按的按钮，所以每个楼层只需访问一次，用 `visited` 去重。`k[i]` 可能为 0，此时上下两个目标仍是同一层，已被访问，直接跳过。若 `A==B`，答案是 0。

数据范围 `N≤200`，BFS 复杂度 `O(N)`（每层最多扩展两个方向）。

## 算法步骤

1. 循环读入 `N`，若为 0 结束；读入 `A,B` 和 `k[1..N]`。
2. 初始化队列，`dist[1..N]=−1`；`dist[A]=0`，把 `A` 入队。
3. 队头 `u` 出队，尝试 `v=u+k[u]` 与 `v=u−k[u]`；若 `1≤v≤N` 且 `dist[v]==−1`，令 `dist[v]=dist[u]+1` 并入队。
4. 队列为空后输出 `dist[B]`（不可达为 −1）。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

#define MAXN 205

int main(void)
{
    int N;
    while (scanf("%d", &N) == 1 && N != 0) {
        int A, B;
        int k[MAXN];
        scanf("%d%d", &A, &B);
        for (int i = 1; i <= N; ++i)
            scanf("%d", &k[i]);

        int dist[MAXN];
        int q[MAXN];
        memset(dist, -1, sizeof(dist));
        int head = 0, tail = 0;
        dist[A] = 0;
        q[tail++] = A;

        while (head < tail) {
            int u = q[head++];
            int v1 = u + k[u];
            int v2 = u - k[u];
            if (v1 >= 1 && v1 <= N && dist[v1] == -1) {
                dist[v1] = dist[u] + 1;
                q[tail++] = v1;
            }
            if (v2 >= 1 && v2 <= N && dist[v2] == -1) {
                dist[v2] = dist[u] + 1;
                q[tail++] = v2;
            }
        }
        printf("%d\n", dist[B]);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(N)` 每组。
- 空间复杂度：`O(N)`。

## 易错点

- 楼层范围是 `1..N`，下标从 1 开始；`i+k[i]` 或 `i−k[i]` 越界时不能入队。
- 每层只能按固定差值 `k[i]` 上或下，不能任意选择步长。
- `A==B` 时输出 0；不可达输出 `-1`。
- 每组数据读入 `N` 之后是 `A,B` 再是 `N` 个 `k` 值；以单个 0 结束，不是以 0 0 结束。
- 不要写成 DFS 求「最少步数」；DFS 不保证第一次到达就是最短，应使用 BFS。
