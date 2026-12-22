import type { CollectionEntry } from "astro:content";

/** 文章的纯文本摘要：优先用手写的 description，否则取构建时从正文生成的 */
export function getPostExcerpt(post: CollectionEntry<"posts">): string {
	const generated = post.rendered?.metadata?.frontmatter?.excerpt;
	return (
		post.data.description || (typeof generated === "string" ? generated : "")
	);
}
