---
title: "[CF804F]Fake Bullions"
published: 2019-09-01T21:28:55+08:00
slug: "CF804F-Fake-Bullions"
tags: ["计数", "强连通分量", "思维"]
category: solution
---

# Description

![](</uploads/pic/2019-08-0817-23-14屏幕截图.png>)

<!--more-->

# Solution

2019-8-4

这题很明显的有两问。第一问是处理出每个点取值的区间，第二问是计数。

首先处理这个边的条件。

$$
T \bmod S _u = T \bmod S _v \Leftrightarrow i \equiv j (\bmod \gcd(S _u, S _v)) \\
i = T \bmod S _u, j = T \bmod S _v
$$

这很好证。把 $T$ 分别写成 $aS _u + i$ 和 $bS _v + j$，对 $\gcd$ 取模后 $S _u, S _v$ 那两块都没了。

而 $i, j$ 就是 $u, v$ 两个联通块里的某个人。

考虑扩展这个结论，对于一条路径 $u \to v$，设其经过所有点的 $S$ 值的 $\gcd$ 为 $k$，对于 $u$ 中有金条的某个人 $i$ ，满足 $i \equiv j (\bmod k)$ 的 $j$ 都会被传一个假金条。

这也侧面证明，走一条边到 $v$ 比走路径到 $v$ 产生的贡献更优一些。

而且如果我们将一个强连通分量视为一个大点，其人数为里面小点人数的 $\gcd$，那么里面的所有点对外面的贡献等价于这个强连通分量对外面点的贡献。

于是缩点，一个强连通分量的金块分布情况用那个同余的式子算（把里面所有小点都对它算一遍），就可以在竞赛图的哈密顿路上转移（竞赛图缩完点还是竞赛图）。

为什么要在哈密顿路上转移？

这样可以前缀累计贡献，即第一个点的贡献累加到第二个点，第二个点带着第一个点的贡献累加到第三个点，等等。于是此时就只要考虑 $i, i + 1$ 这两个点之间的边（这里 $i$ 是指哈密顿路上的编号），用同余的式子转移即可。

转移完后每个小点的金块数就是 $x * \frac {S _u} k$，$x$ 为其所在强连通分量的金条数。

第一问就做完了。每个点下界就是一开始有的金条，上界就是算完之后的金条数。

第二问：

考虑枚举一个点 $u$，强制其为 $B$ 集合中最小的点（有多个取编号最大，避免算重）。

由于对于一个确定的 $A$ 集合，里面的点取最大值并不会影响其与其他点的大小关系，所以对 $A$ 集合直接讨论上界 $r$。

然后算出 $l _i > r _u$ 的点数 $a$，$r _i \ge r _u \ge l _i$ 的点数 $b$，枚举在 $b$ 里选了多少个算组合数就行。由于 $A$ 限制了 $x$ 的上界，所以不能范德蒙德卷积，得一个个老实算。

注意枚举边界。直接在组合数里防边界也可以。

# Code

```cpp
#include <iostream>
#include <vector>
#include <stack>

typedef long long LL;

using namespace std;

const int maxN = 5e3 + 2;
const int mod = 1e9 + 7;

int n, a, b, dfst, colcnt, ans;
int dfn[maxN], low[maxN], col[maxN], minn[maxN], maxx[maxN]; // point
int gcd[maxN], cnt[maxN]; // SCC
int fac[maxN]; // math
stack<int> stk;
vector<int> G[maxN]; // graph, not g
vector<bool> tmp, F[maxN];
string S[maxN];

inline bool Chkmin(int& x, int y)
{ return x > y ? x = y, true : false; }

inline void Mod(int& x)
{ x >= mod ? x -= mod : 0; }

inline int GCD(int x, int y)
{
    while (y)
        std::swap(x, y), y %= x;
    return x;
}

inline int Qpow(int a, int n)
{
    if (a == 1)
        return 1;
    if (n == -1)
        return Qpow(a, mod - 2);
    int res = 1;
    while (n)
    {
        if (n & 1)
            res = (LL)res * a % mod;
        a = (LL)a * a % mod;
        n >>= 1;
    }
    return res;
}

void Tarjan(int u)
{
    dfn[u] = low[u] = ++dfst;
    stk.push(u);
    for (int v : G[u])
    {
        if (!dfn[v])
            Tarjan(v), Chkmin(low[u], low[v]);
        else if (!col[v])
            Chkmin(low[u], dfn[v]);
    }
    if (low[u] == dfn[u])
    {
        ++colcnt;
        col[u] = colcnt, gcd[colcnt] = S[u].size();
        while (stk.top() != u)
        {
            int v = stk.top();
            stk.pop();
            col[v] = colcnt, gcd[colcnt] = GCD(gcd[colcnt], S[v].size());
        }
        stk.pop();
    }
}

inline int C(int n, int m) // C _n ^m
{ return (LL)fac[n] * Qpow(fac[m], -1) % mod * Qpow(fac[n - m], -1) % mod; }

int main()
{
#ifndef ONLINE_JUDGE
    freopen("wib.in", "r", stdin);
    freopen("wib.out", "w", stdout);
#endif
    ios::sync_with_stdio(false);
    cin.tie(nullptr), cout.tie(nullptr);
    cin >> n >> a >> b;
    for (int i = 1; i <= n; ++i)
    {
        cin >> S[1];
        for (int j = 1; j <= n; ++j)
            if (S[1][j - 1] == '1')
                G[i].push_back(j);
    }
    for (int i = 1; i <= n; ++i)
    {
        int sth; // something... whatever - -
        cin >> sth >> S[i];
    }
    for (int i = 1; i <= n; ++i)
        if (!dfn[i])
            Tarjan(i);
    for (int i = 1; i <= colcnt; ++i)
        F[i].resize(gcd[i]);
    for (int i = 1; i <= n; ++i)
        for (int j = 0; j < S[i].size(); ++j)
            if (S[i][j] == '1')
                ++minn[i], F[col[i]][j % gcd[col[i]]] = true;
    for (int i = colcnt; i > 1; --i)
    {
        int curr = GCD(gcd[i], gcd[i - 1]);
        tmp.clear(), tmp.resize(curr);
        for (int j = 0; j < gcd[i]; ++j)
            if (F[i][j])
                tmp[j % curr] = true;
        for (int j = 0; j < gcd[i - 1]; ++j)
            if (tmp[j % curr])
                F[i - 1][j] = true;
    }
    for (int i = 1; i <= colcnt; ++i)
        for (int j = 0; j < gcd[i]; ++j)
            cnt[i] += F[i][j];
    for (int i = 1; i <= n; ++i)
        maxx[i] = S[i].size() / gcd[col[i]] * cnt[col[i]];
    // for (int i = 1; i <= n; ++i)
        // cout << minn[i] << ' ' << maxx[i] << endl;
    // subtask1 end
    fac[0] = 1;
    for (int i = 1; i <= n; ++i)
        fac[i] = (LL)fac[i - 1] * i % mod;
    for (int i = 1; i <= n; ++i)
    {
        int cnt1 = 0, cnt2 = 0;
        for (int j = 1; j <= n; ++j)
        {
            if (i == j)
                continue;
            if (minn[j] > maxx[i])
                ++cnt1;
            else if (maxx[j] > maxx[i] or (maxx[j] == maxx[i] and j < i))
                ++cnt2;
        }
        if (cnt1 >= a)
            continue;
        for (int x = min(b - 1, min(cnt2, a - 1 - cnt1)); x + cnt1 + 1 >= b and x >= 0; --x)
            Mod(ans += (LL)C(cnt1, b - x - 1) * C(cnt2, x) % mod);
    }
    cout << ans << endl;
    return 0;
}
```
