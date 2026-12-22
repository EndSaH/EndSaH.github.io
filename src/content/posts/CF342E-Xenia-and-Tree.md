---
title: "[CF342E]Xenia and Tree"
published: 2019-09-14T10:02:33+08:00
updated: 2019-10-15T22:26:53+08:00
slug: "CF342E-Xenia-and-Tree"
tags: ["根号分治"]
category: solution
---

# Description

给定一棵 $n$ 个节点的树，初始时 1 号节点为红色，其余为蓝色。

要求支持如下操作：

1. 将一个节点变为红色。
2. 询问节点 $u$ 到最近红色节点的距离。

共 $q$ 次操作。

$$
1 \le n, q \le 10 ^5
$$

<!--more-->

# Solution

点分树可以做，参考[洛咕题解](<https://www.luogu.org/problemnew/solution/CF342E>)。不过有比这更简单的做法。

有两种形式的暴力：

1. 对每个询问点，都和在其之前所有的红色点求 LCA 并计算出距离，再取最小值。
2. 对每个被修改为红色点的点，都在树上 BFS 并更新所有点到红色点的最小值。

这两个暴力各有优劣，如何把它们的优劣点综合起来？

最常用的操作就是分块。

考虑对操作序列分块，设块大小为 $S$。

如何回答询问？

首先对于在这个询问所属块之前的那些整块而言，每块都把所有的修改丢到队列里多源 BFS 一遍，每块复杂度 $O(n)$；

与这个询问在同一个块内的修改点，直接暴力求 LCA 并更新答案即可，复杂度 $O(S ^2 \log n)$。

总复杂度为 $O(n \cdot \frac m S + S ^2 \log n \cdot \frac m S)$，易知 $S$ 取 $\sqrt {\frac n {\log n}}$ 最优，此时总复杂度为 $O(m \cdot \sqrt {n \log n})$。

看起来这个复杂度很悬，实际上还会带上大约 $\frac 1 4$ 的常数，并且树剖的 $\log$ 根本跑不满，所以能轻松的过掉。

类似的分块思想的题今年 APIO 也出了，[\[APIO2019\]桥梁](<https://www.luogu.org/problem/P5443>)，可以再拿这题练下手。

# Code

一遍过了hhh

```cpp
/**********************************************************
 * Author        : EndSaH
 * Email         : hjxhb1@gmail.com
 * Created Time  : 2019-09-14 09:00
 * FileName      : wib.cpp
 * Website       : https://endsah.cf
 * *******************************************************/

#include <cstdio>
#include <cmath>
#include <cctype>
#include <cstring>
#include <vector>
#include <queue>

#define debug(...) fprintf(stderr, __VA_ARGS__)
#define Debug(s) debug("The message in line %d, Function %s: %s\n", __LINE__, __FUNCTION__, s)
#define getchar() (ipos == iend and (iend = (ipos = _ibuf) + fread(_ibuf, 1, __bufsize, stdin), ipos == iend) ? EOF : *ipos++)
#define putchar(ch) (opos == oend ? fwrite(_obuf, 1, __bufsize, stdout), opos = _obuf : 0, *opos++ = (ch))
#define __bufsize (1 << 21 | 1)

char _ibuf[__bufsize], _obuf[__bufsize], _stk[50];
char *ipos = _ibuf, *iend = _ibuf, *opos = _obuf, *oend = _obuf + __bufsize, *stkpos = _stk;

struct END
{ ~END() { fwrite(_obuf, 1, opos - _obuf, stdout); } }
__;

inline int read()
{
    register int x = 0, flag = 1;
    register char ch;
    while (!isdigit(ch = getchar()))
        if (ch == '-')
            flag = -1;
    while (x = x * 10 + (ch & 15), isdigit(ch = getchar()));
    return x * flag;
}

template <typename _INT>
inline void write(_INT x)
{
    if (x < 0)
        putchar('-'), x = -x;
    while (*++stkpos = x % 10 ^ 48, x /= 10, x);
    while (stkpos != _stk)
        putchar(*stkpos--);
}

template <typename _Tp>
inline bool Chkmax(_Tp& x, const _Tp& y)
{ return x < y ? x = y, true : false; }

template <typename _Tp>
inline bool Chkmin(_Tp& x, const _Tp& y)
{ return x > y ? x = y, true : false; }

const int maxN = 1e5 + 5;
const int maxM = 1e5 + 5;

int n, m, len;
int dep[maxN], fa[maxN], top[maxN], son[maxN], size[maxN];
int mindis[maxN], dis[maxN];
int opt[maxM], node[maxM], id[maxM];
std::vector<int> G[maxN];
std::queue<int> q;

void DFS1(int u)
{
    size[u] = 1;
    for (int v : G[u])
    {
        if (fa[u] == v)
            continue;
        fa[v] = u, dep[v] = dep[u] + 1;
        DFS1(v);
        size[u] += size[v];
        if (size[son[u]] < size[v])
            son[u] = v;
    }
}

void DFS2(int u)
{
    if (son[u])
        top[son[u]] = top[u], DFS2(son[u]);
    for (int v : G[u]) if (!top[v])
        top[v] = v, DFS2(v);
}

int Dis(int u, int v)
{
    int res = dep[u] + dep[v];
    while (top[u] != top[v])
    {
        if (dep[top[u]] < dep[top[v]])
            std::swap(u, v);
        u = fa[top[u]];
    }
    if (dep[u] > dep[v])
        std::swap(u, v);
    return res - (dep[u] << 1);
}

int main()
{
#ifndef ONLINE_JUDGE
    freopen("wib.in", "r", stdin);
    freopen("wib.out", "w", stdout);
#endif
    n = read(), m = read();
    len = sqrt(n * log(n) / log(2));
    for (int i = 2; i <= n; ++i)
    {
        int u = read(), v = read();
        G[u].push_back(v), G[v].push_back(u);
    }
    DFS1(1), memcpy(mindis + 1, dep + 1, n * sizeof(int));
    top[1] = 1, DFS2(1);
    for (int i = 1; i <= m; ++i)
        opt[i] = read(), node[i] = read();
    id[0] = 1;
    for (int i = 1; i <= m; ++i)
        id[i] = (i - 1) / len + 1;
    for (int i = 1; i <= m; ++i)
    {
        if (id[i] != id[i - 1])
        {
            memset(dis + 1, 0x3F, n * sizeof(int));
            for (int j = i - len; j < i; ++j)
                if (opt[j] == 1)
                    q.push(node[j]), dis[node[j]] = 0;
            while (!q.empty())
            {
                int u = q.front();
                q.pop();
                for (int v : G[u]) if (Chkmin(dis[v], dis[u] + 1))
                    q.push(v);
            }
            for (int i = 1; i <= n; ++i)
                Chkmin(mindis[i], dis[i]);
        }
        if (opt[i] == 2)
        {
            int ans = mindis[node[i]];
            for (int j = i - 1; j and id[j] == id[i]; --j) if (opt[j] == 1)
                Chkmin(ans, Dis(node[j], node[i]));
            write(ans), putchar('\n');
        }
    }
    return 0;
}
```
