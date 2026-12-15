---
title: O-非常可乐
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集2 · O 题 · 倒水状态图上的 BFS
tags: [HUSTOJ, 搜索, 广度优先搜索]
order: 40
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集2 · O 题

### 题目描述

大家一定觉的运动以后喝可乐是一件很惬意的事情，但是seeyou却不这么认为。因为每次当seeyou买了可乐以后，阿牛就要求和seeyou一起分享这一瓶可乐，而且一定要喝的和seeyou一样多。但seeyou的手中只有两个杯子，它们的容量分别是N 毫升和M 毫升 可乐的体积为S （S<101）毫升 (正好装满一瓶) ，它们三个之间可以相互倒可乐 (都是没有刻度的，且 S==N+M，101＞S＞0，N＞0，M＞0) 。聪明的ACMER你们说他们能平分吗？如果能请输出倒可乐的最少的次数，如果不能输出"NO"。

### 输入

三个整数 : S 可乐的体积 , N 和 M是两个杯子的容量，以"0 0 0"结束。

### 输出

如果能平分的话请输出最少要倒的次数，否则输出"NO"。

### 样例输入

```text
7 4 3
4 1 3
0 0 0
```

### 样例输出

```text
NO
3
```

## 思路与数学原理

三个容器容量分别为 `S,N,M`，初始状态是 `(S,0,0)`（大瓶装满，两杯为空）。每次操作是「把容器 i 中的可乐倒入容器 j」，因为没有刻度，只能倒到「i 空了」或「j 满了」为止。倒完后总量不变，所以任意时刻第三个容器的量可由前两个唯一确定，状态数至多 `(S+1)(N+1) ≤ 101×101`。

目标是把可乐平分成两半：两个容器各装 `S/2`，第三个为 0。因为总量 `S=N+M`，如果 `S` 是奇数，显然不可能分成两个整数相等的部分，直接输出 `NO`。若 `S` 是偶数，从初态出发做 BFS。

把每个「容量三元组」看作图的一个顶点，一次倒水看作一条有向边。每一步的代价都是 1，所以 BFS 第一次到达目标状态时所经过的边数就是最少倒水次数：BFS 按距离层次扩展，若存在更短路径，路径上更靠近起点的状态会先出队并生成目标，矛盾。`visited[a][b]` 记录状态 `(a,b,S−a−b)` 是否出现过；同一个状态再次到达不会得到更优步数，不必重复入队。

一次倒水 `i→j` 的转移量是 `move = min(amount[i], cap[j]−amount[j])`；如果 `move=0` 则状态不变，跳过。枚举 3×2 个有向倒法即可覆盖所有合法操作。`vis[a][b]` 用二维数组即可，因为 `c` 由 `S−a−b` 决定。

## 算法步骤

1. 循环读入 `S,N,M`，全为 0 时结束。
2. 若 `S` 为奇数，输出 `NO`，进入下一组。
3. 设 `caps={S,N,M}`，队列压入 `(S,0,0,0)`，标记 `vis[S][0]=1`。
4. 出队状态 `(a,b,c)`；若其中至少两个等于 `S/2`，记录当前步数并结束 BFS。
5. 枚举 `i≠j`（3 个容器两两有序），倒出 `move=min(amt[i],cap[j]−amt[j])`，生成新状态，若未访问则入队。
6. 若找到目标输出步数，否则输出 `NO`。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

#define MAXS 105

typedef struct {
    int a, b, c, step;
} State;

static int vis[MAXS][MAXS];

int main(void)
{
    int S, N, M;
    while (scanf("%d%d%d", &S, &N, &M) == 3) {
        if (S == 0 && N == 0 && M == 0)
            break;
        if (S % 2 != 0) {
            printf("NO\n");
            continue;
        }
        int cap[3] = {S, N, M};
        int half = S / 2;
        State q[20005];
        int head = 0, tail = 0;
        memset(vis, 0, sizeof(vis));
        vis[S][0] = 1;
        q[tail++] = (State){S, 0, 0, 0};
        int answer = -1;

        while (head < tail) {
            State cur = q[head++];
            int amt[3] = {cur.a, cur.b, cur.c};
            int cnt = (amt[0] == half) + (amt[1] == half) + (amt[2] == half);
            if (cnt >= 2) {
                answer = cur.step;
                break;
            }
            for (int i = 0; i < 3; ++i) {
                for (int j = 0; j < 3; ++j) {
                    if (i == j)
                        continue;
                    int move = amt[i];
                    if (cap[j] - amt[j] < move)
                        move = cap[j] - amt[j];
                    if (move <= 0)
                        continue;
                    int next[3] = {amt[0], amt[1], amt[2]};
                    next[i] -= move;
                    next[j] += move;
                    if (!vis[next[0]][next[1]]) {
                        vis[next[0]][next[1]] = 1;
                        q[tail++] = (State){next[0], next[1], next[2], cur.step + 1};
                    }
                }
            }
        }

        if (answer == -1)
            printf("NO\n");
        else
            printf("%d\n", answer);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(S·N)` 个状态，每个状态 6 种倒法，`S<101`，约 6 万次以内。
- 空间复杂度：`O(S·N)`。

## 易错点

- 没有刻度，倒水必须倒到「源容器空」或「目标容器满」；不能随便倒一半。
- `S` 为奇数一定 `NO`；`S` 偶数也不一定有解，仍需 BFS。
- 状态总数用二维 `vis[a][b]` 即可（第三个量由总量唯一决定），不要漏掉 `a` 或 `b` 为 0 的边界。
- 目标判断是「两个容器都等于 `S/2`」；由于总量守恒，这等价于第三个为 0。
- 读完输入以 `0 0 0` 结束；不是处理该组。
