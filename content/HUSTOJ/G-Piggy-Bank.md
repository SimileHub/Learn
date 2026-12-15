---
title: G-Piggy-Bank
date: '2026-12-15'
summary: BUPT_ICPC 入门题目集2 · G 题 · 完全背包（恰好装满的最小价值）
tags: [HUSTOJ, 动态规划, 背包]
order: 32
---

## 题目

> 时间限制：1.000 sec · 内存限制：128 MB
> 竞赛：BUPT_ICPC 入门题目集2 · G 题

### 题目描述

Before ACM can do anything, a budget must be prepared and the necessary financial support obtained. The main income for this action comes from Irreversibly Bound Money (IBM). The idea behind is simple. Whenever some ACM member has any small money, he takes all the coins and throws them into a piggy-bank. You know that this process is irreversible, the coins cannot be removed without breaking the pig. After a sufficiently long time, there should be enough cash in the piggy-bank to pay everything that needs to be paid.

But there is a big problem with piggy-banks. It is not possible to determine how much money is inside. So we might break the pig into pieces only to find out that there is not enough money. Clearly, we want to avoid this unpleasant situation. The only possibility is to weigh the piggy-bank and try to guess how many coins are inside. Assume that we are able to determine the weight of the pig exactly and that we know the weights of all coins of a given currency. Then there is some minimum amount of money in the piggy-bank that we can guarantee. Your task is to find out this worst case and determine the minimum amount of cash inside the piggy-bank. We need your help. No more prematurely broken pigs!

### 输入

The input consists of T test cases. The number of them (T) is given on the first line of the input file. Each test case begins with a line containing two integers E and F. They indicate the weight of an empty pig and of the pig filled with coins. Both weights are given in grams. No pig will weigh more than 10 kg, that means 1 <= E <= F <= 10000. On the second line of each test case, there is an integer number N (1 <= N <= 500) that gives the number of various coins used in the given currency. Following this are exactly N lines, each specifying one coin type. These lines contain two integers each, Pand W (1 <= P <= 50000, 1 <= W <=10000). P is the value of the coin in monetary units, W is it's weight in grams.

### 输出

Print exactly one line of output for each test case. The line must contain the sentence "The minimum amount of money in the piggy-bank is X." where X is the minimum amount of money that can be achieved using coins with the given total weight. If the weight cannot be reached exactly, print a line "This is impossible.".

### 样例输入

```text
3
10 110
2
1 1
30 50
10 110
2
1 1
50 30
1 6
2
10 3
20 4
```

### 样例输出

```text
The minimum amount of money in the piggy-bank is 60.
The minimum amount of money in the piggy-bank is 100.
This is impossible.
```

## 思路与数学原理

已知空罐重量 `E`、装满后的重量 `F`，所以硬币的总重量必须**恰好**为 `W = F − E`。每种硬币有面值 `P` 和重量 `w`，且数量无限。要求用总重量恰好为 `W` 的硬币，使总面值最小——这是一个「完全背包 + 恰好装满 + 求最小值」的问题。

定义 `dp[j]` 为：凑出**恰好**重量 `j` 所需的最小面值。初始 `dp[0]=0`（重量 0 用 0 元），其余为 `+∞`（不可达）。考虑一枚重量为 `w`、面值为 `P` 的硬币：如果已经能凑出重量 `j−w`，再加上这枚硬币就可以凑出重量 `j`，花费 `dp[j−w]+P`。因此

`dp[j] = min(dp[j], dp[j−w] + P)`。

每种硬币可以使用任意多枚，所以对每种硬币要**正序**遍历 `j = w..W`。正序时，`dp[j−w]` 可能已经在本轮更新过，从而允许同一枚硬币被再次加入；同一行代码重复递推，就等价于枚举使用 `0,1,2,…` 枚该硬币。若倒序遍历，则每种硬币最多只能用一次，那是 0-1 背包。

从最短路的角度看，这相当于在节点 `0,1,…,W` 上连边 `j → j+w`，边权为 `P`，求从 0 到 `W` 的最短距离（边权为正）。按 `j` 递增的松弛就是 Bellman/DAG 形式的动态规划；循环结束后，`dp[j]` 就是所有硬币组合中凑出重量 `j` 的最小面值。若 `dp[W]` 仍为无穷大，说明没有任何组合能恰好凑出该重量，输出 `This is impossible.`。

数据规模：`W ≤ 10000`，`N ≤ 500`，`P ≤ 50000`。最坏总面值可达 `5×10⁸`，`int` 尚可，但用 `long long` 更稳妥；无穷大取 `4×10¹⁸`，判断 `dp[j−w]` 是否可达，避免溢出。

## 算法步骤

1. 读入测试组数 `T`。
2. 每组读入 `E,F`，令 `W=F−E`；读入硬币种数 `N` 及每种硬币的 `P,w`。
3. 初始化 `dp[0]=0`，`dp[1..W]=INF`。
4. 对每种硬币，令 `j` 从 `w` 到 `W` 递增，执行 `dp[j]=min(dp[j], dp[j−w]+P)`。
5. 若 `dp[W]` 为 `INF`，输出 `This is impossible.`；否则输出 `The minimum amount of money in the piggy-bank is X.`。

## C 语言代码

```c
#include <stdio.h>

#define MAXW 10005
#define INF (4LL * 1000000000LL * 1000000000LL)

static long long dp[MAXW];

int main(void)
{
    int T;
    if (scanf("%d", &T) != 1)
        return 0;
    while (T--) {
        int E, F, N;
        scanf("%d%d", &E, &F);
        int W = F - E;
        scanf("%d", &N);

        for (int j = 0; j <= W; ++j)
            dp[j] = INF;
        dp[0] = 0;

        for (int i = 0; i < N; ++i) {
            long long P;
            int w;
            scanf("%lld%d", &P, &w);
            for (int j = w; j <= W; ++j) {
                if (dp[j - w] != INF && dp[j - w] + P < dp[j])
                    dp[j] = dp[j - w] + P;
            }
        }

        if (dp[W] == INF)
            printf("This is impossible.\n");
        else
            printf("The minimum amount of money in the piggy-bank is %lld.\n", dp[W]);
    }
    return 0;
}
```

## 复杂度

- 时间复杂度：`O(NW)`，`N ≤ 500`、`W ≤ 10000`，最坏约 `5×10⁶` 次转移。
- 空间复杂度：`O(W)`。

## 易错点

- 要求的是「恰好装满」，不能把所有 `dp[j]` 初始化为 0；否则会把「有剩余空间」误当成可行。应只有 `dp[0]=0`，其余为无穷大。
- 是完全背包不是 0-1 背包：`j` 必须从小到大遍历。
- 重量要先用 `F−E` 得到；硬币重量不能超过 `W`。
- 输出格式的句子、大小写与句点必须和题目完全一致：`The minimum amount of money in the piggy-bank is X.` / `This is impossible.`。
- 不可达判断用 `dp[W] == INF`，转移时要防止 `INF + P` 溢出。
