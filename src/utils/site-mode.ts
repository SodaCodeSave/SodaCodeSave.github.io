/** Beta mirrors these static pages, not the toolbox or arbitrary external routes. */
export function betaEquivalent(path: string): string {
	const normalized = path.endsWith("/") ? path : path + "/";
	if (normalized === "/blog/") return "/beta/";
	return normalized === "/" ||
		/^\/(?:en|zh-tw|ja)\/$/.test(normalized) ||
		/^\/(?:en|zh-tw|ja)\/(?:projects|skills|about)\/$/.test(normalized) ||
		/^\/(?:en|zh-tw|ja)\/posts\/.+\/$/.test(normalized) ||
		/^\/(?:about|archive|notes|projects|skills)\/$/.test(normalized) ||
		/^\/posts\/.+\/$/.test(normalized)
		? `/beta${normalized}`
		: "/beta/";
}
