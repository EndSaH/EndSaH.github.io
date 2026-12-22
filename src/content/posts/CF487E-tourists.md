---
title: "[CF487E]tourists"
published: 2019-10-06T16:38:40+08:00
updated: 2019-10-19T14:12:03+08:00
slug: "CF487E-tourists"
tags: ["双连通分量", "圆方树"]
category: solution
---

# Description

给定一个 $n$ 点 $m$ 边的连通无向图，点有点权，无自环，无重边。$q$ 次操作：

1. 修改一个点的点权。
2. 询问从 $a$ 到 $b$ 的所有**简单路径**（不能经过重复的点）中，路径所经过点最小值最小的路径，输出这个最小值。

$$
1 \le n, m, q \le 10 ^5
$$

<!--more-->

# Solution

一道比较板子的题，大概说一下思路。

根据题目要求可以知道这题应该是要根据点双来做的。路径经过一个点双时，易知这个点双内的最小值一定能被走到。

不会缩点双，所以拿了个圆方树来搞。

然而网上找点双的代码多式多样，比如 [hk-cnyali](<https://hk-cnyali.com/2019/03/13/%E3%80%8CAlgorithm%E3%80%8D%E5%85%B3%E4%BA%8Etarjan-%E7%82%B9%E5%8F%8C-%E8%BE%B9%E5%8F%8C/>) 的，对 `low` 数组的定义是**经过最多一条非树边**所能追溯到的最早节点。而 [pinkrabbit](<https://www.cnblogs.com/PinkRabbit/p/10446473.html>) 的则是**经过最多一条边**所能追溯到的最早节点。

这里采用了第二种写法，减少了很多特判情况。

记得两种方式弹栈都只是弹到把 $v$ 弹掉为止。$u$ 到 $v$ 之间可能还有一段节点，但不属于这个点双管辖。

![](</uploads/pic/ext-1126418-20190711015718548-2063534813.png>)

看图会发现**在建圆方树的过程中，单边视作点双**。这是在点双定义是“不存在割点的图”的前提下的，正式定义貌似是任意两不同点之间都有至少两条点不重复的路径（忽略起点终点）。但是如果这样建并不方便做题，所以这里采用了前者定义建圆方树，这样每条边一定属于一个点双。

另外如果只是仙人掌，也可以一开始先建一棵搜索树，再枚举非树边，暴力跳 LCA 得到所有简单环。这应该是最直观的办法，好想好写。如果此时要用 Tarjan 算法并且还要访问环上的边，对每个点记父亲边，退栈时访问栈顶节点的所有出边找到那条连向 $u$ 的边。还要检查这个点双是不是一个单边，是则忽略这个点双。

建好了圆方树之后开始处理询问。首先先把每个方点的权值定义为与其相连的圆点的权值的最小值，这个可以用 `std::multiset` 来搞（因为圆点权值带修）。每个圆点修改时，修改所有与其相连的方点。

然而这在菊花图时会死。再考虑现在建出来的这棵圆方树的性质，圆方点内部互相之间都没有连边，所以以一个圆点为根的树应该是 圆——方——圆——方——圆 这样分层的。所以考虑让一个方点的 `std::multiset` 仅维护它的儿子圆点，而忽略它的父亲方点，也就是一个方点的权值表示为它的所有儿子圆点的权值的最小值。

这对询问的唯一影响就是，若 $u, v$ 的 LCA 是一个方点，那么还要算上这个方点的父亲圆点的值。

这样就可以树剖维护了。单点修改，路径查最小值，代码里用的是 zkw 线段树。

$O(n \log ^2 n)$。

# Code

```cpp
#include <iostream>
#include <vector>
#include <set>

using namespace std;

const int maxN = 1e5 + 5;
const int INF = 0x3F3F3F3F;

int n, m, q, cnt, dfst;
int val[maxN], low[maxN], dfn[maxN];
int ref[maxN << 1];
multiset<int> S[maxN];
vector<int> G[maxN];

template<typename _Tp>
inline bool Chkmin(_Tp& x, const _Tp& y)
{ return x > y ? x = y, true : false; }

template<typename _Tp>
inline bool Chkmax(_Tp& x, const _Tp& y)
{ return x < y ? x = y, true : false; }

namespace SEG
{
    const int maxN = 2e5 + 5;

    int k;
    int MIN[maxN << 2];

    inline void Pushup(int x)
    { Chkmin(MIN[x] = MIN[x << 1], MIN[x << 1 | 1]); }

    int Query(int l, int r)
    {
        int res = INF;
        for (l += k - 1, r += k + 1; l ^ r ^ 1; l >>= 1, r >>= 1)
        {
            if (~l & 1)
                Chkmin(res, MIN[l ^ 1]);
            if (r & 1)
                Chkmin(res, MIN[r ^ 1]);
        }
        return res;
    }

    void Modify(int u, int val)
    {
        MIN[u += k] = val;
        for (u >>= 1; u; u >>= 1)
            Pushup(u);
    }

    void Init()
    {
        for (k = 1; k <= cnt + 1; k <<= 1);
        for (int i = 1; i <= cnt; ++i)
        {
            int u = ref[i];
            if (u > n)
                MIN[i + k] = *S[u - n].begin();
            else
                MIN[i + k] = val[u];
        }
        for (int i = k - 1; i; --i)
            Pushup(i);
    }
}

namespace HLD
{
    const int maxN = 2e5 + 5;

    int dfst;
    int fa[maxN], size[maxN], dfn[maxN], dep[maxN], top[maxN], son[maxN];
    vector<int> G[maxN];

    inline void Link(int u, int v)
    {
        // cerr << u << ' ' << v << endl;
        G[u].push_back(v), G[v].push_back(u);
    }

    void DFS1(int u)
    {
        size[u] = 1;
        for (int v : G[u]) if (!size[v])
        {
            if (u > n)
                S[u - n].insert(val[v]);
            fa[v] = u, dep[v] = dep[u] + 1;
            DFS1(v);
            size[u] += size[v];
            if (size[v] > size[son[u]])
                son[u] = v;
        }
    }

    void DFS2(int u)
    {
        dfn[u] = ++dfst;
        ref[dfst] = u;
        if (son[u])
            top[son[u]] = top[u], DFS2(son[u]);
        for (int v : G[u]) if (!top[v])
            top[v] = v, DFS2(v);
    }

    int Query(int u, int v)
    {
        int res = INF;
        while (top[u] != top[v])
        {
            if (dep[top[u]] < dep[top[v]])
                swap(u, v);
            Chkmin(res, SEG::Query(dfn[top[u]], dfn[u]));
            u = fa[top[u]];
        }
        if (dep[u] > dep[v])
            swap(u, v);
        Chkmin(res, SEG::Query(dfn[u], dfn[v]));
        if (u > n)
            Chkmin(res, val[fa[u]]);
        return res;
    }

    void Modify(int u, int _val)
    {
        SEG::Modify(dfn[u], _val);
        if (u != 1)
        {
            S[fa[u] - n].erase(S[fa[u] - n].find(val[u]));
            S[fa[u] - n].insert(_val);
            SEG::Modify(dfn[fa[u]], *S[fa[u] - n].begin());
        }
        val[u] = _val;
    }

    void Init()
    {
        dep[1] = 1, DFS1(1);
        top[1] = 1, DFS2(1);
        // for (int i = 1; i <= cnt; ++i)
        //     cout << i << ' ' << top[i] << ' ' << size[i] << ' ' << son[i] << endl;
        SEG::Init();
    }
}

void Tarjan(int u)
{
    static vector<int> stk;

    dfn[u] = low[u] = ++dfst;
    stk.push_back(u);
    for (int v : G[u])
    {
        if (!dfn[v])
        {
            Tarjan(v), Chkmin(low[u], low[v]);
            if (low[v] == dfn[u])
            {
                ++cnt;
                while (stk.back() != v)
                {
                    HLD::Link(cnt, stk.back());
                    stk.pop_back();
                }
                HLD::Link(cnt, v);
                stk.pop_back();
                HLD::Link(cnt, u);
            }
        }
        else
            Chkmin(low[u], dfn[v]);
    }
}

int main()
{
    freopen("wib.in", "r", stdin);
    freopen("wib.out", "w", stdout);
    ios::sync_with_stdio(false);
    cin >> n >> m >> q;
    cnt = n;
    for (int i = 1; i <= n; ++i)
        cin >> val[i];
    for (int i = 1; i <= m; ++i)
    {
        int u, v;
        cin >> u >> v;
        G[u].push_back(v), G[v].push_back(u);
    }
    Tarjan(1);
    HLD::Init();
    while (q--)
    {
        string str;
        int a, b;
        cin >> str >> a >> b;
        if (str[0] == 'A')
            cout << HLD::Query(a, b) << endl;
        else
            HLD::Modify(a, b);
    }
    return 0;
}
```
