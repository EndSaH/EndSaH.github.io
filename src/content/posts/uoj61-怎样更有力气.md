---
title: "[uoj61]怎样更有力气"
published: 2019-08-29T14:02:40+08:00
updated: 2019-09-02T20:33:54+08:00
slug: "uoj61-怎样更有力气"
tags: ["MST"]
category: solution
---

# Description

[link](<http://uoj.ac/problem/61>)

给定一棵 $n$ 个节点的树，有 $m$ 天修路。每一天修一条路的花费固定，为 $w _i(1 \le i \le m)$。第 $i$ 天会指定两个点 $u, v$，在第 $i$ 天时只可以在树中 $u$ 到 $v$ 的链上的任意两点之间修路。同时还有 $p$ 条限制 $(t, a, b)$，表示第 $t$ 天不能在 $a, b$ 之间修路。问最小生成树的总花费。保证无自环重边，$a, b$ 在 $u _t, v _t$ 的路径上，且一定有一个合法生成树。

$$
1 \le n, m, p \le 3 \times 10 ^5 \\
 1 \le w _i \le 10 ^9
$$

<!--more-->

# Solution

采用 Kruskal。把天数按 $w _i$ 从小到大排序，那么每天都是让**能连的边尽量连**。

暴力连略，考虑怎么优化这个连边的过程。

有一个小 trick: 设 $k$ 为当天限制的个数，如果 $k < dis(u, v)$，那么 $u$ 到 $v$ 的这条链上的点一定会被并到一个联通块里去。

可以尝试感性理解，如果要理性证明大概是这样：

容易得到 $u, v$ 之间的距离 $d$。

如果 $k < d$ 且最终 $u$ 到 $v$ 的这条链分成了两个联通块，那么枚举联通块大小 $x$ 可以得到连的边数不超过 $ \binom{x}{2} + \binom{d - x + 1}{2}$。展开得到对于 $\forall x \in [1, d)$，其与 ${d + 1}\choose 2$ 的差值大于 $d$，也就是说限制数超过了 $d$。这与 $k < d$ 矛盾。

所以当 $k < d$ 时可以直接链并，总复杂度 $O(n \log n)$。具体是用并查集，每次找到当前点与其联通的最深的父亲 $fa$，若 $fa$ 深度大于 lca 深度，则尝试将 $fa$ 与 $fa$ 的父亲合并。由于固定连边方向，并查集复杂度为 $O(\log n)$ 而非 $O(\alpha(n))$。

可能你会问：如果 $fa$ 与其父亲有限制边怎么办？

注意前面说了**链上的点一定会被合并到一个联通块里**。所以这个合并是代表联通块的合并，实际上是连哪两个点并不需要知道。

考虑当 $k \ge d$ 时怎么办。这时可以把 $u$ 到 $v$ 链上的点全部扒下来考虑，因为 $d \le k$ 且 $\sum k = p$，所以扒下来的总点数不超过 $p$，没有问题。

这时把限制抽象成图，可以得到一张 $d + 1$ 个点 $k$ 条边的无向图。这是可连边的图的补图。

注意是对于每一天都有一个限制图，在下文中请将连边与连限制边区分开。

有一个经典结论，一个无向图中最小的点的度数是 $O(\sqrt m)$ 的。

证明也很简单：设其最小度数为 $d$，那么有 $d \le \frac {2m} n, d < n$。$\therefore d ^2 < dn \le 2m$。

于是把这个限制图上的最小度数的点 $x$ 拿出来，与它连限制边的那些点记为集合 $T$，$T$ 的补集记为 $S$。

$S$ 包含了 $x$ 以及没有与 $x$ 有限制边相连的点，那些点直接与 $x$ 并成一个联通块就行了。（相当于考虑了 $S \to S$ 的边）

现在考虑 $T$。显然只有两种连边方式：$T \to T, S \to T$。

$T \to T$：对于 $x$ 暴力枚举与其有限制边相连的两个点，并判断这两点是否有限制边。无则合并。实现上的问题等下说。

$S \to T$：对于 $T$ 中的每一个点枚举与其有限制边相连的点并打上标记。这样很容易得到与其连限制边的且是 $S$ 集合中的点有多少个。如果个数与 $S$ 集合大小相等，也就是 $S$ 集合中的点全部与其有限制边相连，无法连边；否则其一定能与 $S$ 中某个点合并，且因为 $S$ 中所有点都与 $x$ 合并，故直接无视限制边与 $x$ 合并。

时间复杂度分别是 $O(\sum deg _y)$ 和 $O(deg _x ^2)$，易知这两部分均是 $O(k)$ 的。合并需要用到并查集，再带上求 lca，所以总复杂度大概是 $O(n\log n + m \log m + p\alpha(n))$。

实现上的几个问题：

1. 对于一个 $T$ 中的点，枚举其限制边打完标记后再枚举 $T$ 中的另一个点判有无标记即可。不需要用 `std::map` 记边。
2. 开两个并查集，分别对应链并和总体（代码中有体现）。链并的只管链并，实际的才是真正的整体并查集。当链并跳链时，将其与其父亲在实际并查集中**尝试**合并（也就是说可能在实际并查集中已经连起来了）。

# Code

```cpp
#include <iostream>
#include <vector>
#include <bitset>
#include <algorithm>

#define fir first
#define sec second

using namespace std;
using pii = pair<int, int>;
using LL = long long;

const int maxN = 3e5 + 2;

int n, m, p;
LL ans;
int dep[maxN], deg[maxN];
int fa[2][maxN]; // used for union. 0 for chain, 1 for all
int size[maxN]; // for all union
int F[20][maxN];
vector<int> G[maxN];
bitset<maxN> T, vis;

struct Day
{
    int u, v, w;
    vector<pii> lim;
} day[maxN];

int LCA(int u, int v)
{
    if (u == v)
        return u;
    if (dep[u] < dep[v])
        swap(u, v);
    for (int i = 19; ~i; --i)
        if (dep[F[i][u]] >= dep[v])
            u = F[i][u];
    if (u == v)
        return u;
    for (int i = 19; ~i; --i)
        if (F[i][u] != F[i][v])
            u = F[i][u], v = F[i][v];
    return F[0][u];
}

void DFS(int u)
{
    for (int v : G[u])
        dep[v] = dep[u] + 1, DFS(v);
}

int Find(int i, int x)
{ return fa[i][x] == x ? x : fa[i][x] = Find(i, fa[i][x]); }

inline void Union(int u, int v, int w)
{
    int fu = Find(1, u), fv = Find(1, v);
    if (fu == fv)
        return;
    ans += w;
    if (size[fu] > size[fv])
        swap(fu, fv);
    fa[1][fu] = fv;
}

inline bool Chkmin(int& x, int y)
{ return x > y ? x = y, true : false; }

void Union_for_chain(int u, int lim, int w) // lim <=> lca
{
    for (u = Find(0, u); dep[u] > dep[lim]; u = Find(0, F[0][u]))
    {
        int fu = F[0][u];
        Union(u, fu, w);
        fa[0][u] = Find(0, fu);
    }
}

// 0 for chain, 1 for all

void Input()
{
    cin >> n >> m >> p;
    for (int i = 2; i <= n; ++i)
    {
        cin >> F[0][i];
        G[F[0][i]].push_back(i);
    }
    for (int i = 1; i <= m; ++i)
    {
        Day& o = day[i];
        cin >> o.u >> o.v >> o.w;
    }
    for (int i = 1; i <= p; ++i)
    {
        int t, u, v;
        cin >> t >> u >> v;
        day[t].lim.emplace_back(u, v);
    }
}

void Init()
{
    for (int i = 1; i <= n; ++i)
        fa[0][i] = fa[1][i] = i, size[i] = 1;
    dep[1] = 1, DFS(1);
    for (int i = 1; i < 20; ++i)
        for (int j = 1; j <= n; ++j)
            F[i][j] = F[i - 1][F[i - 1][j]];
    sort(day + 1, day + m + 1, [](const Day& a, const Day& b) { return a.w < b.w; });
    for (int i = 1; i <= n; ++i)
        G[i].clear();
    // now G means limit graph
    // G[0] is to put the point in (u, v)
}

int main()
{
#ifndef ONLINE_JUDGE
    freopen("wib.in", "r", stdin);
    freopen("wib.out", "w", stdout);
#endif
    ios::sync_with_stdio(false);
    cin.tie(nullptr), cout.tie(nullptr);
    Input(), Init();
    for (int i = 1; i <= m; ++i)
    {
        Day& o = day[i];
        int lca = LCA(o.u, o.v), k = o.lim.size();
        if (dep[o.u] + dep[o.v] - dep[lca] * 2 > k)
            Union_for_chain(o.u, lca, o.w), Union_for_chain(o.v, lca, o.w);
        else
        {
            int x = 0, mindeg = 1e9;
            G[0].push_back(lca);
            while (o.u != lca)
                G[0].push_back(o.u), o.u = F[0][o.u];
            while (o.v != lca)
                G[0].push_back(o.v), o.v = F[0][o.v];
            for (auto j : o.lim)
            {
                G[j.fir].push_back(j.sec), G[j.sec].push_back(j.fir);
                ++deg[j.fir], ++deg[j.sec];
            }
            for (int j : G[0])
                if (Chkmin(mindeg, deg[j]))
                    x = j;
            for (int j : G[x])
                T.set(j);
            for (int j : G[0])
                if (!T[j])
                    Union(j, x, o.w);
            for (int j : G[x])
            {
                int cnt = 0;
                for (int l : G[j])
                {
                    vis.set(l);
                    if (!T[l])
                        ++cnt;
                }
                if (cnt < int(G[0].size() - G[x].size()))
                    Union(j, x, o.w);
                for (int l : G[x])
                    if (!vis[l])
                        Union(l, j, o.w);
                for (int l : G[j])
                    vis.reset(l);
            }
            for (int j : G[x])
                T.reset(j);
            for (auto j : o.lim)
            {
                G[j.fir].clear(), G[j.sec].clear();
                --deg[j.fir], --deg[j.sec];
            }
            G[0].clear();
        }
    }
    cout << ans << endl;
    return 0;
}
```
