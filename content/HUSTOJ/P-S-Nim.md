---
title: P-S-Nim
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集3 · P 题 · SG 函数与 Sprague–Grundy 定理
tags: [HUSTOJ, 博弈论, SG 函数]
order: 59
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集3 · P 题

### 题目描述

Arthur and his sister Caroll have been playing a game called Nim for some time now. Nim is played as follows:

- The starting position has a number of heaps, all containing some, not necessarily equal, number of beads.
- The players take turns chosing a heap and removing a positive number of beads from it.
- The first player not able to make a move, loses.

Arthur and Caroll really enjoyed playing this simple game until they recently learned an easy way to always be able to find the best move:

- Xor the number of beads in the heaps in the current position (i.e. if we have 2, 4 and 7 the xor-sum will be 1 as 2 xor 4 xor 7 = 1).
- If the xor-sum is 0, too bad, you will lose.
- Otherwise, move such that the xor-sum becomes 0. This is always possible.

It is quite easy to convince oneself that this works. Consider these facts:

- The player that takes the last bead wins.
- After the winning player's last move the xor-sum will be 0.
- The xor-sum will change after every move.

Which means that if you make sure that the xor-sum always is 0 when you have made your move, your opponent will never be able to win, and, thus, you will win.

Understandibly it is no fun to play a game when both players know how to play perfectly (ignorance is bliss). Fourtunately, Arthur and Caroll soon came up with a similar game, S-Nim, that seemed to solve this problem. Each player is now only allowed to remove a number of beads in some predefined set S, e.g. if we have S =(2, 5) each player is only allowed to remove 2 or 5 beads. Now it is not always possible to make the xor-sum 0 and, thus, the strategy above is useless. Or is it?

your job is to write a program that determines if a position of S-Nim is a losing or a winning position. A position is a winning position if there is at least one move to a losing position. A position is a losing position if there are no moves to a losing position. This means, as expected, that a position with no legal moves is a losing position.

### 输入

Input consists of a number of test cases. For each test case: The first line contains a number k (0 < k ≤ 100) describing the size of S, followed by k numbers si (0 < si ≤ 10000) describing S. The second line contains a number m (0 < m ≤ 100) describing the number of positions to evaluate. The next m lines each contain a number l (0 < l ≤ 100) describing the number of heaps and l numbers hi (0 ≤ hi ≤ 10000) describing the number of beads in the heaps. The last test case is followed by a 0 on a line of its own.

### 输出

For each position: If the described position is a winning position print a 'W'. If the described position is a losing position print an 'L'. Print a newline after each test case.

### 样例输入

```text
2 2 5
3
2 5 12
3 2 4 7
4 2 3 7 12
5 1 2 3 4 5
3
2 5 12
3 2 4 7
4 2 3 7 12
0
```

### 样例输出

```text
LWW
WWL
```

## 思路与数学原理

S-Nim 把普通 Nim 中「每堆可以取走任意正数颗」改成「每堆只能取走预定义集合 `S` 中的数量」。普通 Nim 里一堆 `h` 颗石子的 SG 值恰好等于 `h`，所以整个局面的异或和就是各堆石子数的异或；S-Nim 里这个性质不再成立，需要重新计算每堆的 SG 值。

**SG 函数（Grundy 数）**：对一个有限、无平局、双方可选操作相同的组合游戏，设局面 `x` 的所有后继局面组成集合 `opt(x)`，定义

`g(x) = mex { g(y) : y ∈ opt(x) }`，

其中 `mex(A)` 表示最小的不属于集合 `A` 的非负整数。没有合法操作时 `opt(x)` 为空，`mex(∅) = 0`，这正对应「无路可走者输」。本题中单独看一堆 `h` 颗石子，一步之后它只能变成 `h - s`（要求 `s ∈ S` 且 `s ≤ h`），所以

`g(0) = 0`，`g(h) = mex { g(h - s) : s ∈ S, s ≤ h }`。

`g(h)` 只依赖比 `h` 小的状态，按 `h` 从小到大递推即可。

**Sprague–Grundy 定理**：由若干互不影响的子游戏组成的和游戏，其 SG 值等于各子游戏 SG 值的按位异或。本题每一堆牌就是一个子游戏，一次操作只改变一堆，所以整个局面的 SG 值为

`G = g(h_1) xor g(h_2) xor … xor g(h_l)`。

当 `G = 0` 时局面为必败态（输出 `L`），当 `G ≠ 0` 时为必胜态（输出 `W`）。证明要点如下：

1. 若 `G = 0`，走一步只能把某一堆的 SG 值由 `g` 变为它的某个后继值 `g'`。由 mex 的定义，`g` 本身不在该堆后继 SG 值集合中，故 `g' ≠ g`，新异或和为 `G xor g xor g' = g xor g' ≠ 0`。所以从 `G = 0` 不可能一步走到 `G = 0`。
2. 若 `G ≠ 0`，设 `G` 的最高位 1 在第 `b` 位，取某一堆其 SG 值 `g` 的第 `b` 位也为 1（这样的堆必定存在，否则 `G` 的第 `b` 位为 0），令 `g' = g xor G`。在最高的不同位 `b` 上，`g` 为 1 而 `g'` 为 0，所以 `g' < g`。因为 `g = mex{…}`，所有小于 `g` 的非负整数都在该堆的后继 SG 值中出现（否则 mex 会取更小的值），所以存在一步合法操作使该堆变成 SG 值恰为 `g'` 的后继，走完后总异或和变为 `G xor g xor g' = 0`。故 `G ≠ 0` 总能走到 `G = 0`。
3. 终局中各堆都无合法操作（例如全为 0），此时各堆 SG 值都是 0，`G = 0`。由前两条对总石子数归纳：`G = 0` 只能走到非零，非零总能走到 0，因此 `G = 0` 恰好是必败态，`G ≠ 0` 恰好是必胜态。

注意第 2 点只保证「存在」这样的后继，并不需要求出具体该取走多少颗；题目只要求判定胜负，因此算出各堆的 SG 值再异或即可。这也解释了为什么不能直接对石子数异或：例如 `S = {2, 5}` 时 `g(1) = 0`，一颗石子的堆实际上毫无作用；`g(5) = 2` 也不同于 `5`。普通 Nim 的「异或和」只是 `g(h) = h` 时的特例。

**样例演算**：取 `S = {2, 5}`，按递推得到

`g(0..12) = 0, 0, 1, 1, 0, 2, 1, 0, 0, 1, 1, 0, 2`。

（例如 `g(1) = mex(∅) = 0`，`g(2) = mex{g(0)} = 1`，`g(5) = mex{g(3), g(0)} = mex{1, 0} = 2`。）四个局面分别是：

- `2 5 12`：`g(5) xor g(12) = 2 xor 2 = 0` → `L`；
- `3 2 4 7`：`g(2) xor g(4) xor g(7) = 1 xor 0 xor 0 = 1` → `W`；
- `4 2 3 7 12`：`1 xor 1 xor 0 xor 2 = 2` → `W`；
- `5 1 2 3 4 5`：`g(1) xor g(2) xor g(3) xor g(4) xor g(5) = 0 xor 1 xor 1 xor 0 xor 2 = 2` → `W`。

所以第一组输出 `LWW`，与样例一致。第二个测试用例 `S = {1, 2, 3, 4, 5}` 的 SG 值以 6 为周期：`g(h) = h mod 6`，算得三个局面依次为 `W`、`W`、`L`，即 `WWL`，同样与样例一致。

**计算细节**：一个测试用例中最大堆大小 `H = max h_i ≤ 10000`。对每个 `h = 1..H`，把 `g(h - s)`（`s ∈ S, s ≤ h`）在标记数组中打标记，再从 0 开始找第一个未标记的数即为 `g(h)`。由于每个 `h` 的后继 SG 值至多有 `k ≤ 100` 个，`g(h)` 是至多 100 个数的 mex，所以 `0 ≤ g(h) ≤ k ≤ 100`，标记数组大小取 `k + 2` 以上即可（代码中固定为 128）。先读入本组所有局面并求出 `H`，再只递推到 `H`，避免每组都算到 10000。

## 算法步骤

1. 读入 `k`；若 `k = 0` 则结束程序；否则读入集合 `S` 的 `k` 个数。
2. 读入 `m`。对每个局面 `i = 1..m`：读入堆数 `l[i]` 和这 `l[i]` 个堆的大小 `h`，保存下来并记录最大堆大小 `H`。
3. 初始化 `sg[0] = 0`。对 `h = 1..H`：清空标记数组；对每个 `s ∈ S`，若 `s ≤ h` 则标记 `sg[h - s]`；令 `g` 为从 0 起第一个未标记的非负整数，置 `sg[h] = g`。
4. 对每个局面，把各堆的 `sg[h]` 全部异或起来：非 0 输出 `W`，为 0 输出 `L`，`l[i]` 个字符连续输出。
5. 一个测试用例的 `m` 个局面全部输出后，输出一个换行；回到第 1 步处理下一组。

## C 语言代码

```c
#include <stdio.h>
#include <string.h>

#define MAXS 105
#define MAXL 105
#define MAXH 10005
#define MAXSG 128

int main(void)
{
    int k;
    while (scanf("%d", &k) == 1 && k != 0) {
        int s[MAXS];
        for (int i = 0; i < k; ++i)
            scanf("%d", &s[i]);

        int m;
        scanf("%d", &m);
        static int heaps[MAXL][MAXL];
        int len[MAXL];
        int maxh = 0;
        for (int i = 0; i < m; ++i) {
            scanf("%d", &len[i]);
            for (int j = 0; j < len[i]; ++j) {
                scanf("%d", &heaps[i][j]);
                if (heaps[i][j] > maxh)
                    maxh = heaps[i][j];
            }
        }

        static int sg[MAXH];
        sg[0] = 0;
        for (int h = 1; h <= maxh; ++h) {
            unsigned char seen[MAXSG];
            memset(seen, 0, sizeof(seen));
            for (int j = 0; j < k; ++j) {
                if (s[j] <= h)
                    seen[sg[h - s[j]]] = 1;
            }
            int g = 0;
            while (seen[g])
                ++g;
            sg[h] = g;
        }

        for (int i = 0; i < m; ++i) {
            int total = 0;
            for (int j = 0; j < len[i]; ++j)
                total ^= sg[heaps[i][j]];
            putchar(total ? 'W' : 'L');
        }
        putchar('\n');
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：每个测试用例 `O(k + Σl_i + H·k)`，其中 `H = max h_i ≤ 10000`，`k ≤ 100`；即最坏约 `10^6` 次标记操作。总时间 `O(Σ(H·k))`。
- 空间复杂度：`O(k + Σl_i + H)`，`H ≤ 10000`、`Σl_i ≤ m·l ≤ 10000`。

## 易错点

- 不能用石子数直接异或：S-Nim 中一堆的 Grundy 值不等于它的石子数。例如 `S = {2, 5}` 时 `g(1) = 0`、`g(5) = 2`，必须按定义计算 `g(h)`。
- `mex` 从 0 开始找第一个未出现的非负整数；没有合法取法时（如 `h = 0` 或 `h` 小于 `S` 中所有数）`g(h) = 0`，不要误写成 1 或其他值。
- SG 值最大可达 `k ≤ 100`，标记数组大小至少 `k + 2`；代码里用 `MAXSG = 128`。取 `seen[sg[h - s]]` 前要保证 `s ≤ h`，否则 `h - s` 为负会越界。
- 输出格式：每个局面输出一个字符 `W` 或 `L`，同一测试用例内**连续输出、不加空格**，所有局面输出完后才换行。样例为两行 `LWW` 和 `WWL`，不要每输出一个字符就换行。
- 输入以单独一行的 `0` 结束（即 `k = 0`），不是 `m = 0`；读到 `k = 0` 后应立即停止，不能再去读 `m` 或集合。
- 每个测试用例的集合 `S` 不同，SG 表必须针对当前 `S` 重新计算；`S` 不需要排序，重复的 `s` 也只是重复打同一个标记，不影响 mex 结果。
- `h_i` 可以为 0，此时 `sg[0] = 0`，该堆对异或和没有贡献；`H` 可能为 0，此时不进入递推循环即可。
- 题目只要求判断 W/L，不需要输出具体的取法；并且 SG 值为 0 的堆直接异或 0 即可，不能把它当作「必败堆」单独判断。
