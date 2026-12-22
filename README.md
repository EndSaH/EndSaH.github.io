# K-D Space

[endsah.github.io](https://endsah.github.io) 的源码，用 [Astro](https://astro.build) 和 [Firefly](https://github.com/CuteLeaf/Firefly) 主题（v6.17.0，MIT）生成。

## 写文章

在 `src/content/posts/` 新建一个 `.md` 文件：

```markdown
---
title: "标题"
published: 2026-12-22T12:00:00+08:00
slug: "网址里的名字"
tags: ["DP"]
category: "solution"
---

正文。行内公式 $O(n^2)$，独立公式用 $$ 包起来。
```

推送到 `master` 后，GitHub Actions 会自动构建并发布。列表里的摘要取正文第一段，想自己写就加一行 `description`。

## 本地预览

需要 Node 22.23.4 以上和 pnpm：

```bash
pnpm install
pnpm dev
```

## 常改的地方

- 站名、主题色、功能开关：`src/config/siteConfig.ts`
- 横幅图：`src/assets/images/banner-sea.webp`；取景和导航栏配色：`src/styles/kd-banner.css`
- 导航栏、侧栏、友链、头像：`src/config/` 下的 `navBarConfig.ts`、`sidebarConfig.ts`、`friendsConfig.ts`、`profileConfig.ts`
- “关于”页：`src/content/spec/about.md`

## 和原主题的区别

- 文章网址是 `/blog/<slug>/`，和旧站一致；旧的标签、分类、归档网址会跳转。
- 正文里单个换行会换行，关闭了 `:指令` 和 `[[wiki]]` 语法，避免吃掉题解里的字符。
- 列表摘要在构建时从正文生成，公式会渲染（`src/plugins/remark-excerpt.js`）。
- 有旧 Gitalk 评论的文章，底部链接到对应的 GitHub issue。
- 删掉了没用到的页面和示例素材。升级主题时，把上面这些改动重新合进去。
