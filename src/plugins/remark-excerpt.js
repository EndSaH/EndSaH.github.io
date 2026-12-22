import katex from "katex";
// biome-ignore lint/suspicious/noShadowRestrictedNames: <toString from mdast-util-to-string>
import { toString } from "mdast-util-to-string";
import { katexOptions } from "../katex-options.mjs";

const escapeHtml = (s) =>
	s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const renderMath = (tex) =>
	katex.renderToString(tex, { ...katexOptions, throwOnError: false });

/* 摘要的 HTML：公式渲染，其余只留文字 */
function toHtml(node) {
	switch (node.type) {
		case "inlineMath":
		case "math":
			return renderMath(node.value);
		case "inlineCode":
			return `<code>${escapeHtml(node.value)}</code>`;
		case "break":
			return " ";
		case "image":
		case "html":
			return "";
		default:
			return node.children
				? node.children.map(toHtml).join("")
				: escapeHtml(node.value ?? "");
	}
}

/* 纯文本摘要，给 meta 描述和订阅源用 */
function toText(node) {
	if (node.type === "break") return " ";
	if (node.type === "image" || node.type === "html") return "";
	if (node.type === "inlineMath" || node.type === "math")
		return node.value.replace(/\s*([\^_{}])\s*/g, "$1").trim();
	return node.children
		? node.children.map(toText).join("")
		: toString(node);
}

/* 只有图片、链接（如“link”）或日期（如“2019-8-4”）的段落不适合当摘要 */
const isUseful = (node) =>
	!/^\s*\d{4}-\d{1,2}-\d{1,2}\s*$/.test(toText(node)) &&
	node.children.some(
		(c) =>
			!["image", "link", "html", "break"].includes(c.type) &&
			toText(c).trim() !== "",
	);

/* 取正文第一个有内容的段落当摘要 */
export function remarkExcerpt() {
	return (tree, { data }) => {
		const i = tree.children.findIndex(
			(n) => n.type === "paragraph" && isUseful(n),
		);
		let excerpt = "";
		let excerptHtml = "";
		if (i !== -1) {
			const nodes = [tree.children[i]];
			// “给出 n，求”后面紧跟独立公式时，把公式一起带上
			const next = tree.children[i + 1];
			if (next?.type === "math" && !/[。！？.!?]\s*$/.test(toText(nodes[0])))
				nodes.push(next);
			excerpt = nodes.map(toText).join(" ").trim();
			excerptHtml = nodes.map(toHtml).join(" ").trim();
		}
		data.astro.frontmatter.excerpt = excerpt;
		data.astro.frontmatter.excerptHtml = excerptHtml;
	};
}
