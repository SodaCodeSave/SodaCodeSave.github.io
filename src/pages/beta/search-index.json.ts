import { getSortedPosts } from "@utils/content-utils";
import { url } from "@utils/url-utils";
import type { APIRoute } from "astro";
import { localTools } from "@/data/local-tools";
import { projects } from "@/data/projects";
import { skills } from "@/data/skills";
import { toolbox, toolboxConfig } from "@/data/toolbox";

export const prerender = true;

export type BetaSearchEntry = {
	kind: "文章" | "项目" | "工具" | "Skill" | "页面";
	title: string;
	href: string;
	description: string;
	keywords: string;
	body?: string;
};

function stripMarkdown(body: string): string {
	return body
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
		.replace(/<[^>]+>/g, " ")
		.replace(/[`#*~>|]/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}

export const GET: APIRoute = async () => {
	const posts = await getSortedPosts();
	const entries: BetaSearchEntry[] = [
		...posts.map(
			(post): BetaSearchEntry => ({
				kind: "文章",
				title: post.data.title,
				href: url(`/beta/posts/${post.slug}/`),
				description: post.data.description || "",
				keywords: [post.data.category, ...post.data.tags]
					.filter(Boolean)
					.join(" "),
				body: stripMarkdown(post.body || ""),
			}),
		),
		...projects.map(
			(project): BetaSearchEntry => ({
				kind: "项目",
				title: project.name,
				href: `${url("/beta/projects/")}#${project.id}`,
				description: project.description,
				keywords: [
					...project.tags,
					project.repo,
					project.id,
					project.status,
				].join(" "),
			}),
		),
		...skills.map(
			(skill): BetaSearchEntry => ({
				kind: "Skill",
				title: skill.name,
				href: `${url("/beta/skills/")}#${skill.id}`,
				description: skill.description,
				keywords: [...skill.tags, skill.id, ...skill.features].join(" "),
			}),
		),
		...(toolboxConfig.enabled
			? [
					...localTools.map(
						(tool): BetaSearchEntry => ({
							kind: "工具",
							title: tool.name,
							href: url(`/toolbox/${tool.id}/`),
							description: tool.description,
							keywords: [...tool.tags, tool.id].join(" "),
						}),
					),
					...toolbox.map(
						(tool): BetaSearchEntry => ({
							kind: "工具",
							title: tool.name,
							href: tool.href,
							description: tool.description,
							keywords: tool.tags.join(" "),
						}),
					),
				]
			: []),
		{
			kind: "工具",
			title: "国模价格速查",
			href: url("/llm-price-radar/"),
			description: "国内大模型 API 价格与套餐",
			keywords: "AI LLM API 比价",
		},
		{
			kind: "页面",
			title: "文章归档",
			href: url("/beta/archive/"),
			description: "浏览所有文章",
			keywords: "archive posts",
		},
		{
			kind: "页面",
			title: "碎碎念",
			href: url("/beta/notes/"),
			description: "日常动态与随笔",
			keywords: "notes",
		},
		{
			kind: "页面",
			title: "关于我",
			href: url("/beta/about/"),
			description: "个人介绍与联系方式",
			keywords: "about",
		},
	];
	return new Response(JSON.stringify(entries), {
		headers: { "Content-Type": "application/json; charset=utf-8" },
	});
};
