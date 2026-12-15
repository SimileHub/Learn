---
title: G-Girls and Boys
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集3 · G 题 · 二分图最大独立集与 König 定理
tags: [HUSTOJ, 图论, 二分图匹配]
order: 50
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集3 · G 题

### 题目描述

the second year of the university somebody started a study on the romantic relations between the students. The relation “romantically involved” is defined between one girl and one boy. For the study reasons it is necessary to find out the maximum set satisfying the condition: there are no two students in the set who have been “romantically involved”. The result of the program is the number of students in such a set.

### 输入

The input contains several data sets in text format. Each data set represents one set of subjects of the study, with the following description:

the number of students
the description of each student, in the following format
student_identifier:(number_of_romantic_relations) student_identifier1 student_identifier2 student_identifier3 ...
or
student_identifier:(0)

### 输出

The student_identifier is an integer number between 0 and n-1, for n subjects.
For each given data set, the program should write to standard output a line containing the result.

### 样例输入

```text
7
0: (3) 4 5 6
1: (2) 4 6
2: (0)
3: (0)
4: (2) 0 1
5: (1) 0
6: (2) 0 1
3
0: (2) 1 2
1: (1) 0
2: (1) 0
```

### 样例输出

```text
5
2
```

## 思路与数学原理

把学生看成顶点，把「曾经是恋人」看成无向边。要选尽可能多的学生，使其中任意两人都没有恋爱关系——即求这个图的**最大独立集**（maximum independent set）。

题目说明恋爱关系只发生在「一个女生和一个男生」之间，所以图是**二分图**：一部分顶点是女生，一部分是男生。二分图有一个关键定理（König 定理）：最大独立集大小 = 顶点数 − 最小点覆盖数 = 顶点数 − 最大匹配数。证明思路：任意一个点覆盖的补集一定是独立集，反之独立集的补集一定是点覆盖，所以「最大独立集」与「最小点覆盖」互补；而 König 定理说二分图的最小点覆盖等于最大匹配。因此只要求出最大匹配 `M`，答案就是 `n − M`。

输入的麻烦在于没有直接给出性别，也没有把左右部标出来，而是对每个人列出所有与他/她恋爱的人。样例中每条关系都对称出现（如 0 列出 4，4 也列出 0）。标准做法是：建一个 `n` 个左点、`n` 个右点的二分图，对每条列出的关系 `u→v` 连边。因为关系是双向对称的，每条原图的边会在拆点后的图中出现两个方向（`u_out→v_in` 与 `v_out→u_in`）。

设原二分图的最大匹配为 `M0`。拆点后的对称二分图最大匹配等于 `2·M0`：把原图每个匹配边在两个方向各取一次，得到 `2M0` 条互不冲突的匹配边；反过来，任意对称二分图匹配中，每个原顶点在「左部」至多有一条出边、在「右部」至多有一条入边，投影到原图后每个顶点度数不超过 2，把每条链/偶环隔一条取一条，取出的原图匹配至少有匹配边数的一半，因此匹配边数不超过 `2M0`。所以 `M0 = matching/2`，答案就是

`n − matching/2`。

算法用 Hungarian（Kuhn）求最大匹配：`matchR[v]` 记录右部 `v` 当前匹配的左部点；对每个左部 `u`，清空 `seen` 后 DFS 找增广路。若 `v` 未匹配，或与 `v` 匹配的左部点可以换到别的右部，就令 `matchR[v]=u`。每次增广使匹配数 +1，直到找不到增广路，得到最大匹配。

输入解析：每组以 `n` 开头，随后 `n` 行形如 `0: (3) 4 5 6`。用 `scanf("%d: (%d)", &u, &k)` 读出学生编号和关系数，再读 `k` 个整数 `v` 作为边。读到 EOF 为止，没有显式的 0 结束。

## 算法步骤

1. 循环读入 `n` 直到 EOF，清空邻接矩阵 `adj`。
2. 对 `i=0..n−1`：读入 `u`、`k`，再读入 `k` 个 `v`，置 `adj[u][v]=1`。
3. 初始化 `matchR[0..n−1]=−1`，对 `u=0..n−1` 清空 `seen` 并调用 `dfs(u)`，成功则 `matching++`。
4. 输出 `n − matching/2`。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

#define MAXN 505

static int adj[MAXN][MAXN];
static int matchR[MAXN];
static int seen[MAXN];
static int n;

int dfs(int u)
{
    for (int v = 0; v < n; ++v) {
        if (!adj[u][v] || seen[v])
            continue;
        seen[v] = 1;
        if (matchR[v] == -1 || dfs(matchR[v])) {
            matchR[v] = u;
            return 1;
        }
    }
    return 0;
}

int main(void)
{
    while (scanf("%d", &n) == 1) {
        memset(adj, 0, sizeof(adj));
        for (int i = 0; i < n; ++i) {
            int u, k;
            if (scanf("%d: (%d)", &u, &k) != 2)
                break;
            for (int j = 0; j < k; ++j) {
                int v;
                scanf("%d", &v);
                adj[u][v] = 1;
            }
        }
        for (int v = 0; v < n; ++v)
            matchR[v] = -1;
        int matching = 0;
        for (int u = 0; u < n; ++u) {
            memset(seen, 0, sizeof(seen));
            if (dfs(u))
                ++matching;
        }
        printf("%d\n", n - matching / 2);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(n · E)`（Kuhn 算法），`E` 为关系数；每组 `n` 较小，可以接受。
- 空间复杂度：`O(n²)`（邻接矩阵）。

## 易错点

- 答案是最大独立集，不是最大匹配；这里 `n` 是学生总数，不是两侧之和。
- 输入未给性别、关系对称；不能在左、右两侧各建 `n` 个点后直接输出 `n − matching`，要用 `n − matching/2`。
- `student_identifier` 可能与行号不一致，建图时要用读到的 `u` 作为左部编号。
- 输入没有以 0 结束的显式终止，按 EOF 读；如果读到某行解析失败注意不要死循环。
- 关系数可以为 0，形如 `2: (0)`；此时后面不读顶点。
