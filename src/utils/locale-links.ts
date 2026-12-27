import { getTranslatedPosts } from "@utils/content-utils";
import { localTools } from "@/data/local-tools";
import { toolboxConfig } from "@/data/toolbox";
import {
	type Locale,
	localeIds,
	localePath,
	originalLocalePath,
} from "./locales";
export async function translationPaths(): Promise<Record<Locale, string[]>> {
	const common = [
		"/",
		"/projects/",
		"/skills/",
		"/about/",
		"/archive/",
		...(toolboxConfig.enabled
			? ["/toolbox/", ...localTools.map((tool) => `/toolbox/${tool.id}/`)]
			: []),
	];
	const entries = await Promise.all(
		(["en", "zh-tw", "ja"] as const).map(
			async (locale) =>
				[
					locale,
					[
						...common,
						...(await getTranslatedPosts(locale)).map(
							(post) => `/posts/${post.slug}/`,
						),
					],
				] as const,
		),
	);
	const paths: Record<Locale, string[]> = {
		"zh-cn": [],
		en: [],
		"zh-tw": [],
		ja: [],
	};
	for (const [locale, available] of entries) paths[locale] = [...available];
	return paths;
}
export function languageLinks(
	paths: Record<Locale, string[]>,
	path: string,
	beta: boolean,
) {
	const original = originalLocalePath(path);
	return localeIds.map((locale) => {
		const translated =
			locale === "zh-cn" ||
			(paths[locale].includes(original) && !(beta && original === "/archive/"));
		return {
			locale,
			translated,
			href: localePath(translated ? original : "/", locale, beta),
		};
	});
}
