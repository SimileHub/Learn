---
title: R-胜利大逃亡
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集2 · R 题 · 三维网格 BFS
tags: [HUSTOJ, 搜索, 广度优先搜索]
order: 43
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集2 · R 题

### 题目描述

Ignatius被魔王抓走了,有一天魔王出差去了,这可是Ignatius逃亡的好机会.

魔王住在一个城堡里,城堡是一个A*B*C的立方体,可以被表示成A个B*C的矩阵,刚开始Ignatius被关在(0,0,0)的位置,离开城堡的门在(A-1,B-1,C-1)的位置,现在知道魔王将在T分钟后回到城堡,Ignatius每分钟能从一个坐标走到相邻的六个坐标中的其中一个.现在给你城堡的地图,请你计算出Ignatius能否在魔王回来前离开城堡(只要走到出口就算离开城堡,如果走到出口的时候魔王刚好回来也算逃亡成功),如果可以请输出需要多少分钟才能离开,如果不能则输出-1.

### 输入

输入数据的第一行是一个正整数K,表明测试数据的数量.每组测试数据的第一行是四个正整数A,B,C和T(1<=A,B,C<=50,1<=T<=1000),它们分别代表城堡的大小和魔王回来的时间.然后是A块输入数据(先是第0块,然后是第1块,第2块......),每块输入数据有B行,每行有C个正整数,代表迷宫的布局,其中0代表路,1代表墙.(如果对输入描述不清楚,可以参考Sample Input中的迷宫描述,它表示的就是上图中的迷宫)

特别注意:本题的测试数据非常大,请使用scanf输入,我不能保证使用cin能不超时.在本OJ上请使用Visual C++提交.

### 输出

对于每组测试数据,如果Ignatius能够在魔王回来前离开城堡,那么请输出他最少需要多少分钟,否则输出-1.

### 样例输入

```text
1
3 3 4 20
0 1 1 1
0 0 1 1
0 1 1 1
1 1 1 1
1 0 0 1
0 1 1 1
0 0 0 0
0 1 1 0
0 1 1 0
```

### 样例输出

```text
11
```

## 思路与数学原理

城堡是 `A×B×C` 的三维网格。每个坐标 `(x,y,z)` 是一个顶点；相邻六个方向（上下、前后、左右）之间连边，能走的格子（值为 0）之间边权为 1，墙（值为 1）不能进入。问从 `(0,0,0)` 到 `(A−1,B−1,C−1)` 的最少时间，并且时间不能超过 `T`。

由于每条边的耗时都是 1，这是无权图最短路，用 BFS。BFS 按距离从小到大扩展，第一次到达终点所花的步数就是最短时间；如果这个最短时间 `≤ T`，就能在魔王回来前（包括恰好回来时）逃出，否则输出 −1。BFS 也可以直接限制时间：只处理距离 `< T` 的节点，更早退出；但完整 BFS 后比较 `dist ≤ T` 更简单。

状态空间大小为 `A·B·C ≤ 125000`，每个状态访问一次、尝试 6 个方向，复杂度 `O(ABC)`，完全足够。用三维数组 `dist` 记录是否访问及步数。若起点或终点本身是墙，则直接 −1；起点等于终点时（`A=B=C=1`）答案为 0（只要 `0≤T`）。

实现时按输入顺序读入 `A` 块、每块 `B` 行、每行 `C` 个整数。队列用结构体保存坐标，空间 `O(ABC)`。

## 算法步骤

1. 读入测试组数 `K`。
2. 每组读入 `A,B,C,T`，再读入三维地图。
3. 若起点或终点是墙，输出 `-1`。
4. 初始化 `dist[0][0][0]=0`，起点入队；BFS 六方向扩展，墙或越界跳过，第一次访问时记录距离。
5. 令 `d=dist[A−1][B−1][C−1]`；若 `d!=-1` 且 `d≤T` 输出 `d`，否则输出 `-1`。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

#define MAXD 52

typedef struct {
    int x, y, z;
} Node;

static int maze[MAXD][MAXD][MAXD];
static int dist[MAXD][MAXD][MAXD];
static Node q[132000];

int main(void)
{
    int K;
    if (scanf("%d", &K) != 1)
        return 0;
    const int dx[6] = {1, -1, 0, 0, 0, 0};
    const int dy[6] = {0, 0, 1, -1, 0, 0};
    const int dz[6] = {0, 0, 0, 0, 1, -1};

    while (K--) {
        int A, B, C, T;
        scanf("%d%d%d%d", &A, &B, &C, &T);
        for (int x = 0; x < A; ++x)
            for (int y = 0; y < B; ++y)
                for (int z = 0; z < C; ++z)
                    scanf("%d", &maze[x][y][z]);

        int tx = A - 1, ty = B - 1, tz = C - 1;
        if (maze[0][0][0] == 1 || maze[tx][ty][tz] == 1) {
            printf("-1\n");
            continue;
        }
        memset(dist, -1, sizeof(dist));
        int head = 0, tail = 0;
        dist[0][0][0] = 0;
        q[tail++] = (Node){0, 0, 0};

        while (head < tail) {
            Node cur = q[head++];
            if (cur.x == tx && cur.y == ty && cur.z == tz)
                break;
            for (int d = 0; d < 6; ++d) {
                int nx = cur.x + dx[d];
                int ny = cur.y + dy[d];
                int nz = cur.z + dz[d];
                if (nx < 0 || nx >= A || ny < 0 || ny >= B || nz < 0 || nz >= C)
                    continue;
                if (maze[nx][ny][nz] == 1 || dist[nx][ny][nz] != -1)
                    continue;
                dist[nx][ny][nz] = dist[cur.x][cur.y][cur.z] + 1;
                q[tail++] = (Node){nx, ny, nz};
            }
        }

        int ans = dist[tx][ty][tz];
        if (ans == -1 || ans > T)
            printf("-1\n");
        else
            printf("%d\n", ans);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(A·B·C)` 每组，最多约 125000 个状态 × 6 个方向。
- 空间复杂度：`O(A·B·C)`。

## 易错点

- 是三维的 6 个方向，不是平面的 4 个方向。
- 到达时间必须 `≤T`（恰好 `T` 也成功），不是 `<T`。
- 起终点本身若是墙，应输出 −1；起点等于终点时距离为 0（通常测试数据不出现这种边界，但代码要健壮）。
- 数据量大，必须用 `scanf`，不要用 `cin`；数组大小按 50 的上界开。
- 多组测试数据，`dist` 与队列要每组重新初始化。
