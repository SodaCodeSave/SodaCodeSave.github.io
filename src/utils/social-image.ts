import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import { url } from "./url-utils";

export interface SocialImage {
	src: string;
	alt: string;
	width?: number;
	height?: number;
	type?: string;
}

export const defaultSocialImage: SocialImage = {
	src: url("/social-card.jpg"),
	width: 1200,
	height: 630,
	type: "image/jpeg",
	alt: "苏打苏打水 · 个人博客与开源项目",
};

export function canonicalUrl(page: URL, site?: URL): URL {
	// Tag filters and tracking parameters are alternate views of the same
	// static page. The pathname also retains the correct pagination route.
	return new URL(page.pathname, site || page.origin);
}

const covers = import.meta.glob<ImageMetadata>(
	"/src/content/posts/**/*.{png,jpg,jpeg,webp,avif,gif}",
	{ import: "default" },
);

export async function getPostSocialImage(
	cover: string,
	postId: string,
	title: string,
): Promise<SocialImage> {
	if (!cover) return defaultSocialImage;
	const alt = `《${title}》的封面`;
	if (/^https?:\/\//i.test(cover)) return { src: cover, alt };
	if (cover.startsWith("/")) return { src: url(cover), alt };
	// Resolve the same local cover path as the article's visible image.
	const relative = new URL(
		cover,
		`https://covers.invalid/src/content/posts/${postId}`,
	);
	const key = decodeURIComponent(relative.pathname);
	const load = covers[key];
	if (!load) return defaultSocialImage;
	const image = await load();
	const width = Math.min(image.width, 1200);
	const height = Math.round((image.height * width) / image.width);
	// Keep the actual artwork's proportions, without cropping text in covers.
	const og = await getImage({
		src: image,
		width,
		height,
		format: "jpeg",
		quality: 85,
		background: "#fff8fa",
	});
	return { src: og.src, alt, width, height, type: "image/jpeg" };
}
