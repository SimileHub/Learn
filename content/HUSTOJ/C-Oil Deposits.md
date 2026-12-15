---
title: C-Oil Deposits
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集3 · C 题 · 连通块 DFS
tags: [HUSTOJ, 图论, DFS, 连通块]
order: 46
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集3 · C 题

### 题目描述

The GeoSurvComp geologic survey company is responsible for detecting underground oil deposits. GeoSurvComp works with one large rectangular region of land at a time, and creates a grid that divides the land into numerous square plots. It then analyzes each plot separately, using sensing equipment to determine whether or not the plot contains oil. A plot containing oil is called a pocket. If two pockets are adjacent, then they are part of the same oil deposit. Oil deposits can be quite large and may contain numerous pockets. Your job is to determine how many different oil deposits are contained in a grid.

### 输入

The input file contains one or more grids. Each grid begins with a line containing m and n, the number of rows and columns in the grid, separated by a single space. If m = 0 it signals the end of the input; otherwise 1 <= m <= 100 and 1 <= n <= 100. Following this are m lines of n characters each (not counting the end-of-line characters). Each character corresponds to one plot, and is either `*`, representing the absence of oil, or `@`, representing an oil pocket.

### 输出

For each grid, output the number of distinct oil deposits. Two different pockets are part of the same oil deposit if they are adjacent horizontally, vertically, or diagonally. An oil deposit will not contain more than 100 pockets.

### 样例输入

```text
1 1
*
3 5
*@*@*
**@**
*@*@*
1 8
@@****@*
5 5
****@
*@@*@
*@**@
@@@*@
@@**@
0 0
```

### 样例输出

```text
0
1
2
2
```

## 思路与数学原理

**一、把地图抽象成图。** 把每一个格子 `(r, c)` 看成一个顶点；若两个格子都含油（字符为 `@`），且它们在水平、竖直或斜向共 8 个方向上相邻，就在这两个顶点之间连一条无向边。题目说“相邻的油格属于同一个油田”，而“相邻”可以传递：若 A 与 B 相邻、B 与 C 相邻，则 A、B、C 属于同一油田。也就是说，一个油田恰好是这张无向图的一个**连通分量**（只由 `@` 格诱导出的子图，`*` 格不参与）。最终答案就是含油格诱导子图的连通分量个数，而不是 `@` 的总数。

**二、DFS 恰好遍历一个连通分量。** 从某个未访问的 `@` 格出发做深度优先搜索。设起点为 `s`，DFS 访问到的顶点集合为 `R`。一方面，DFS 只会沿着“相邻且为 `@`”的边前进，因此 `R` 中每个点都存在一条到 `s` 的路径，即 `R` 包含在 `s` 所在的连通分量 `C(s)` 中；另一方面，对 `C(s)` 中任意顶点 `u`，取 `s` 到 `u` 的一条最短路径，沿路径做归纳：路径上 `u` 的前驱被访问后，DFS 会检查它的全部 8 个邻居，其中 `u` 若尚未访问就会被递归访问。因此 `C(s) ⊆ R`。两边合起来得 `R = C(s)`，即一次 DFS 不多不少地访问完一个连通分量。

**三、只从“未访问的 `@`”起搜，保证不重不漏。** 按行优先扫描整个棋盘。当扫描到 `grid[i][j] == '@'` 且 `visited[i][j] == false` 时，说明这个含油格还没有被之前的任何 DFS 访问过，它必然属于一个尚未被统计的连通分量（否则它所在分量的起点早已把它访问），于是答案加一，并从它开始 DFS，把这个分量里的所有格子全部标记为已访问。此后同一分量中的其他 `@` 扫描到时都已有标记，不会重复计数；而每个含油格最终都会被它所在分量的第一次 DFS 访问，因此所有分量都恰好被统计一次。于是计数器的值就是连通分量数，算法正确。

**四、边界与数据规模。** 以 `m = 0`（实现中判断 `m == 0 || n == 0`）结束输入，不作为一组数据；样例中最后的 `0 0` 只表示输入结束。地图最多 `100 × 100` 个格子，单个油田保证不超过 100 个油格，所以递归深度至多 100 层，递归实现不会有栈溢出风险。即使去掉该保证，`100 × 100` 的连通块递归深度也远小于通常的栈空间上限。方向数组必须包含 8 个偏移：上下左右之外，还要有左上、右上、左下、右下四个对角方向。

**五、复杂度。** 每个格子至多被访问一次；访问一个格子时固定检查 8 个邻居，是常数时间。因此每组数据的时间复杂度为 `O(mn)`，空间复杂度为 `O(mn)`（棋盘、访问标记以及递归栈）。

## 算法步骤

1. 循环读入 `m` 和 `n`；若 `m == 0`（或 `n == 0`）则结束程序。
2. 用 `scanf("%s", grid[i])` 逐行读入 `m` 行长度为 `n` 的字符网格，并把 `visited` 数组清零。
3. 按 `i` 从 `0` 到 `m-1`、`j` 从 `0` 到 `n-1` 扫描每个格子。
4. 若 `grid[i][j] == '@'` 且尚未被访问，则 `deposits++`，并调用 `dfs(i, j)`。
5. `dfs(r, c)`：标记 `visited[r][c] = 1`；枚举 8 个方向，对越界、不是 `@` 或已经访问过的邻居直接跳过，否则递归访问。
6. 整张图扫描完后，输出 `deposits`，然后回到第 1 步处理下一组数据。

## C 语言代码

```c
#include <stdio.h>

#define MAXN 105

static char grid[MAXN][MAXN];
static int visited[MAXN][MAXN];
static int m, n;

static const int dr[8] = {-1, -1, -1, 0, 0, 1, 1, 1};
static const int dc[8] = {-1, 0, 1, -1, 1, -1, 0, 1};

static void dfs(int r, int c)
{
    visited[r][c] = 1;
    for (int d = 0; d < 8; ++d) {
        int nr = r + dr[d];
        int nc = c + dc[d];
        if (nr < 0 || nr >= m || nc < 0 || nc >= n)
            continue;
        if (!visited[nr][nc] && grid[nr][nc] == '@')
            dfs(nr, nc);
    }
}

int main(void)
{
    while (scanf("%d %d", &m, &n) == 2 && (m != 0 || n != 0)) {
        for (int i = 0; i < m; ++i)
            scanf("%s", grid[i]);
        for (int i = 0; i < m; ++i)
            for (int j = 0; j < n; ++j)
                visited[i][j] = 0;

        int deposits = 0;
        for (int i = 0; i < m; ++i) {
            for (int j = 0; j < n; ++j) {
                if (grid[i][j] == '@' && !visited[i][j]) {
                    ++deposits;
                    dfs(i, j);
                }
            }
        }
        printf("%d\n", deposits);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(mn)` 每组数据，其中 `m, n <= 100`。
- 空间复杂度：`O(mn)`，用于存储网格、访问标记和 DFS 递归栈。

## 易错点

- 题目数的是**连通块个数**，不是 `@` 的个数；每次从一个未访问的 `@` 起搜才让计数器加一。
- 相邻包括 8 个方向，四个斜向都要算；只写上下左右会得到错误答案。
- 输入以 `m = 0` 结束，样例最后是 `0 0`；判 `m == 0 || n == 0` 更稳妥。
- 输入行末可能带空格，用 `scanf("%s", ...)` 读字符串即可自动跳过空白，不要用容易读错行的方式。
- 多组数据，每组输出一行，组之间不要额外输出空行。
- 不要把 `*` 格也递归进去；递归前必须同时检查“在界内、是 `@`、未访问”三个条件。
