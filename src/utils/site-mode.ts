/** Beta mirrors these static pages, not the toolbox or arbitrary external routes. */
export function betaEquivalent(path: string): string {
	const normalized = path.endsWith("/") ? path : path + "/";
	return normalized === "/" ||
		/^\/(?:about|archive|notes|projects|skills)\/$/.test(normalized) ||
		/^\/posts\/.+\/$/.test(normalized)
		? `/beta${normalized}`
		: "/beta/";
}
