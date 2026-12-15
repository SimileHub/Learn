---
title: P-Knight Moves
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集2 · P 题 · 棋盘上的 BFS 最短路
tags: [HUSTOJ, 搜索, 广度优先搜索]
order: 41
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集2 · P 题

### 题目描述

A friend of you is doing research on the Traveling Knight Problem (TKP) where you are to find the shortest closed tour of knight moves that visits each square of a given set of n squares on a chessboard exactly once. He thinks that the most difficult part of the problem is determining the smallest number of knight moves between two given squares and that, once you have accomplished this, finding the tour would be easy.
Of course you know that it is vice versa. So you offer him to write a program that solves the "difficult" part.

Your job is to write a program that takes two squares a and b as input and then determines the number of knight moves on a shortest route from a to b.

### 输入

The input file will contain one or more test cases. Each test case consists of one line containing two squares separated by one space. A square is a string consisting of a letter (a-h) representing the column and a digit (1-8) representing the row on the chessboard.

### 输出

For each test case, print one line saying "To get from xx to yy takes n knight moves.".

### 样例输入

```text
e2 e4
a1 b2
b2 c3
a1 h8
a1 h7
h8 a1
b1 c3
f6 f6
```

### 样例输出

```text
To get from e2 to e4 takes 2 knight moves.
To get from a1 to b2 takes 4 knight moves.
To get from b2 to c3 takes 2 knight moves.
To get from a1 to h8 takes 6 knight moves.
To get from a1 to h7 takes 5 knight moves.
To get from h8 to a1 takes 6 knight moves.
To get from b1 to c3 takes 1 knight moves.
To get from f6 to f6 takes 0 knight moves.
```

## 思路与数学原理

国际象棋棋盘是 8×8 的格子。马每步走「日」字：横向 1 格、纵向 2 格，或横向 2 格、纵向 1 格，共 8 种方向。把 64 个格子看成 64 个顶点，每种合法马步连一条无向边，就得到一个无权图。题目问两个格子之间的最少马步数，就是无权图最短路。

无权图最短路可以用 BFS：从起点开始，把距离起点 0 步的顶点入队；每次从队头取出一个顶点，把它所有未访问的相邻顶点设为距离 +1 并入队。由于队列按距离非递减排列，某个顶点第一次被访问时的距离一定是最短的：若存在更短路，那条路上的前驱会先被出队并更早发现它，矛盾。棋盘有限且马可以到达任意格子，所以每个终点都有解。

坐标转换：列用字符 `a..h` 表示，转成 0..7；行用字符 `1..8` 表示，转成 0..7。设当前位置 `(x,y)`、方向 `(dx,dy)`，马步方向取
`(1,2),(1,−2),(−1,2),(−1,−2),(2,1),(2,−1),(−2,1),(−2,−1)`。
入队前检查 `0≤nx<8, 0≤ny<8` 且 `dist[nx][ny]==−1`。

输出格式为 `To get from xx to yy takes n knight moves.`，其中 `xx`、`yy` 是输入原样字符串，`n` 是 `dist[目标]`；起点等于终点时为 0。每个输入行是一组测试，读到 EOF 结束。

## 算法步骤

1. 循环读入两个字符串 `s1,s2`，直到 EOF。
2. 把 `s1,s2` 转成 8×8 坐标作为起点和终点。
3. 初始化 `dist[8][8]=−1`，起点距离 0，入队。
4. BFS：每次尝试 8 个马步方向，合法且未访问的格子距离设为当前 +1 并入队。
5. 输出规定格式的句子，距离取 `dist[终点]`。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

typedef struct {
    int x, y;
} Node;

int main(void)
{
    const int dx[8] = {1, 1, -1, -1, 2, 2, -2, -2};
    const int dy[8] = {2, -2, 2, -2, 1, -1, 1, -1};
    char s1[5], s2[5];

    while (scanf("%s %s", s1, s2) == 2) {
        int sx = s1[0] - 'a', sy = s1[1] - '1';
        int tx = s2[0] - 'a', ty = s2[1] - '1';
        int dist[8][8];
        memset(dist, -1, sizeof(dist));
        Node q[70];
        int head = 0, tail = 0;
        dist[sx][sy] = 0;
        q[tail++] = (Node){sx, sy};

        while (head < tail) {
            Node cur = q[head++];
            if (cur.x == tx && cur.y == ty)
                break;
            for (int d = 0; d < 8; ++d) {
                int nx = cur.x + dx[d];
                int ny = cur.y + dy[d];
                if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8 && dist[nx][ny] == -1) {
                    dist[nx][ny] = dist[cur.x][cur.y] + 1;
                    q[tail++] = (Node){nx, ny};
                }
            }
        }

        printf("To get from %s to %s takes %d knight moves.\n",
               s1, s2, dist[tx][ty]);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：每组最多访问 64 个格子，每个格子尝试 8 个方向，`O(64×8)`，即常数级。
- 空间复杂度：`O(64)`。

## 易错点

- 马步是 8 种方向，不是 4 种，也不是斜走一格；方向数组别写漏。
- 列是字母、行是数字：列 `s[0]-'a'`，行 `s[1]-'1'`，不要都按字母或都按数字处理。
- 输出句子里 `from` 和 `to` 后面用输入的原字符串（如 `e2`），且 `moves` 拼写与句点要完全一致。
- 起点等于终点时距离是 0；BFS 仍然能正确输出。
- 一组输入可能有多行（读到 EOF），不是只读一行。
