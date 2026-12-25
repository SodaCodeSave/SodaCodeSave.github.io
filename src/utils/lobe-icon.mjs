const LOBE_ICON_CDN =
	"https://unpkg.com/@lobehub/icons-static-svg@latest/icons";

/** @param {unknown} value @returns {string | null} */
export function getLobeIconUrl(value) {
	const slug = typeof value === "string" ? value.trim().toLowerCase() : "";
	return /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(slug)
		? `${LOBE_ICON_CDN}/${slug}.svg`
		: null;
}
