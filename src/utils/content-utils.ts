import { type CollectionEntry, getCollection } from "astro:content";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { isQuietPost } from "@utils/quiet-post.mjs";
import { getCategoryUrl } from "@utils/url-utils.ts";

type Post = CollectionEntry<"posts">;
function isTranslation(post: Post): boolean {
	return (
		Boolean(post.data.translationOf) ||
		/\.(?:en|zh-tw|ja)\.mdx?$/i.test(post.id)
	);
}
function isOriginal(post: Post): boolean {
	return (
		!isTranslation(post) && (import.meta.env.PROD ? !post.data.draft : true)
	);
}
function isListedOriginal(post: Post): boolean {
	return isOriginal(post) && !isQuietPost(post.data);
}
export async function getQuietPosts(): Promise<Post[]> {
	return (
		await getCollection(
			"posts",
			(post) => isOriginal(post) && isQuietPost(post.data),
		)
	).sort((a, b) => b.data.published.getTime() - a.data.published.getTime());
}
export type TranslationLocale = "en" | "zh-tw" | "ja";
const translationLanguage: Record<TranslationLocale, string> = {
	en: "en",
	"zh-tw": "zh-TW",
	ja: "ja",
};
export type TranslatedPost = {
	locale: TranslationLocale;
	entry: Post;
	original: Post;
	slug: string;
	stale: boolean;
};

// Join on the source file ID, not the translated filename/slug. This preserves
// exact existing route slugs and avoids counting translations in Chinese feeds.
export async function getTranslatedPosts(
	locale: TranslationLocale = "en",
): Promise<TranslatedPost[]> {
	const all = await getCollection("posts");
	const originals = new Map(
		all.filter(isListedOriginal).map((post) => [post.id, post]),
	);
	const seen = new Set<string>();
	const translated: TranslatedPost[] = [];
	for (const entry of all) {
		if (
			entry.data.lang !== translationLanguage[locale] ||
			(entry.data.translationLocale &&
				entry.data.translationLocale !== locale) ||
			!entry.data.translationOf ||
			!entry.data.translationSourceSha ||
			(import.meta.env.PROD && entry.data.draft)
		)
			continue;
		const original = originals.get(entry.data.translationOf);
		if (!original || seen.has(original.id)) continue;
		// A translation is valid only when it is the source's sibling.
		if (entry.id !== original.id.replace(/\.mdx?$/i, `.${locale}.md`)) continue;
		seen.add(original.id);
		const source = await readFile(
			path.resolve(process.cwd(), "src/content/posts", original.id),
		);
		const sha = createHash("sha256").update(source).digest("hex");
		translated.push({
			locale,
			entry,
			original,
			slug: original.slug,
			stale: sha !== entry.data.translationSourceSha.toLowerCase(),
		});
	}
	return translated.sort(
		(a, b) =>
			b.original.data.published.getTime() - a.original.data.published.getTime(),
	);
}

// Retrieve the Chinese originals and sort them by publication date.
async function getRawSortedPosts() {
	const allBlogPosts = await getCollection("posts", isListedOriginal);

	const sorted = allBlogPosts.sort((a, b) => {
		const dateA = new Date(a.data.published);
		const dateB = new Date(b.data.published);
		return dateA > dateB ? -1 : 1;
	});
	return sorted;
}

export async function getSortedPosts() {
	const sorted = await getRawSortedPosts();

	for (let i = 1; i < sorted.length; i++) {
		sorted[i].data.nextSlug = sorted[i - 1].slug;
		sorted[i].data.nextTitle = sorted[i - 1].data.title;
	}
	for (let i = 0; i < sorted.length - 1; i++) {
		sorted[i].data.prevSlug = sorted[i + 1].slug;
		sorted[i].data.prevTitle = sorted[i + 1].data.title;
	}

	return sorted;
}
export type PostForList = {
	slug: string;
	data: CollectionEntry<"posts">["data"];
};
export async function getSortedPostsList(): Promise<PostForList[]> {
	const sortedFullPosts = await getRawSortedPosts();

	// delete post.body
	const sortedPostsList = sortedFullPosts.map((post) => ({
		slug: post.slug,
		data: post.data,
	}));

	return sortedPostsList;
}
export type Tag = {
	name: string;
	count: number;
};

export async function getTagList(): Promise<Tag[]> {
	const allBlogPosts = await getCollection("posts", isListedOriginal);

	const countMap: { [key: string]: number } = {};
	allBlogPosts.forEach((post: { data: { tags: string[] } }) => {
		post.data.tags.forEach((tag: string) => {
			if (!countMap[tag]) countMap[tag] = 0;
			countMap[tag]++;
		});
	});

	// sort tags
	const keys: string[] = Object.keys(countMap).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	return keys.map((key) => ({ name: key, count: countMap[key] }));
}

export type Category = {
	name: string;
	count: number;
	url: string;
};

export async function getCategoryList(): Promise<Category[]> {
	const allBlogPosts = await getCollection("posts", isListedOriginal);
	const count: { [key: string]: number } = {};
	allBlogPosts.forEach((post: { data: { category: string | null } }) => {
		if (!post.data.category) {
			const ucKey = i18n(I18nKey.uncategorized);
			count[ucKey] = count[ucKey] ? count[ucKey] + 1 : 1;
			return;
		}

		const categoryName =
			typeof post.data.category === "string"
				? post.data.category.trim()
				: String(post.data.category).trim();

		count[categoryName] = count[categoryName] ? count[categoryName] + 1 : 1;
	});

	const lst = Object.keys(count).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	const ret: Category[] = [];
	for (const c of lst) {
		ret.push({
			name: c,
			count: count[c],
			url: getCategoryUrl(c),
		});
	}
	return ret;
}
