/**
 * Fetch only public GitHub data, using the author's list for personal
 * projects and official repositories for the two maintained organization
 * projects. A failed endpoint doesn't invalidate successful results.
 */
type StarMap = Map<string, number>;
const OWNER = "SodaCodeSave";
const ENDPOINT =
	"https://api.github.com/users/SodaCodeSave/repos?type=owner&per_page=100";
const ORG_REPOS = ["WinPlayer-dev/WinPlayer", "MaaStellaSora/MaaStellaSora"];
const CACHE_TTL_MS = 5 * 60 * 1000;
const FAILURE_TTL_MS = 60 * 1000;
const CACHE_KEY = "soda-project-stars-v2";
type ProjectStarCache = { data: StarMap; expiresAt: number };
function restoreCache(): ProjectStarCache | undefined {
	try {
		const saved = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
		if (
			!saved ||
			!Number.isSafeInteger(saved.expiresAt) ||
			saved.expiresAt <= Date.now() ||
			saved.expiresAt > Date.now() + CACHE_TTL_MS ||
			!Array.isArray(saved.data) ||
			saved.data.length > 102
		)
			return undefined;
		const data = new Map<string, number>();
		for (const entry of saved.data) {
			if (
				!Array.isArray(entry) ||
				typeof entry[0] !== "string" ||
				!(entry[0].startsWith(`${OWNER}/`) || ORG_REPOS.includes(entry[0])) ||
				!Number.isSafeInteger(entry[1]) ||
				entry[1] < 0
			)
				continue;
			data.set(entry[0], entry[1]);
		}
		return { data, expiresAt: saved.expiresAt };
	} catch {
		return undefined;
	}
}
function saveCache(value: ProjectStarCache) {
	// A short per-tab cache prevents duplicate requests during full reloads,
	// while the site still obtains all numbers from the live GitHub API.
	try {
		sessionStorage.setItem(
			CACHE_KEY,
			JSON.stringify({ data: [...value.data], expiresAt: value.expiresAt }),
		);
	} catch {
		/* Storage may be disabled. */
	}
}
let cache: ProjectStarCache | undefined = restoreCache();
let pending: Promise<StarMap> | undefined;

function isPublicRepo(value: unknown): value is {
	name: string;
	private: false;
	stargazers_count: number;
} {
	if (typeof value !== "object" || value === null) return false;
	const repo = value as Record<string, unknown>;
	return (
		typeof repo.name === "string" &&
		repo.private === false &&
		typeof repo.stargazers_count === "number" &&
		Number.isSafeInteger(repo.stargazers_count) &&
		repo.stargazers_count >= 0
	);
}
async function readGithub(
	endpoint: string,
	signal: AbortSignal,
): Promise<unknown> {
	const response = await fetch(endpoint, {
		credentials: "omit",
		referrerPolicy: "no-referrer",
		headers: { Accept: "application/vnd.github+json" },
		signal,
	});
	if (!response.ok) throw new Error("GitHub unavailable");
	return response.json();
}

function getStars(): Promise<StarMap> {
	if (cache && cache.expiresAt > Date.now()) return Promise.resolve(cache.data);
	if (pending) return pending;
	pending = (async () => {
		const controller = new AbortController();
		const timeoutId = window.setTimeout(() => controller.abort(), 6500);
		const data = new Map<string, number>();
		let ttl = CACHE_TTL_MS;
		try {
			const results = await Promise.allSettled([
				readGithub(ENDPOINT, controller.signal).then((result) => {
					if (!Array.isArray(result))
						throw new Error("Invalid repository list");
					for (const repo of result) {
						if (isPublicRepo(repo))
							data.set(`${OWNER}/${repo.name}`, repo.stargazers_count);
					}
				}),
				...ORG_REPOS.map((name) =>
					readGithub(
						`https://api.github.com/repos/${name}`,
						controller.signal,
					).then((result) => {
						if (
							!isPublicRepo(result) ||
							(result as { full_name?: string }).full_name?.toLowerCase() !==
								name.toLowerCase()
						) {
							throw new Error("Invalid public repository");
						}
						data.set(name, result.stargazers_count);
					}),
				),
			]);
			if (results.some((r) => r.status === "rejected")) ttl = FAILURE_TTL_MS;
		} finally {
			window.clearTimeout(timeoutId);
		}
		cache = { data, expiresAt: Date.now() + ttl };
		saveCache(cache);
		return data;
	})().finally(() => {
		pending = undefined;
	});
	return pending;
}

const selector = "[data-project-stars]";
async function hydrateStars() {
	if (!document.querySelector(selector)) return;
	const stars = await getStars();
	for (const node of document.querySelectorAll<HTMLElement>(selector)) {
		const value = stars.get(node.dataset.projectStars || "");
		node.textContent =
			value === undefined
				? "查看 Star"
				: `${new Intl.NumberFormat("zh-CN").format(value)} Star`;
		if (value === undefined) node.removeAttribute("title");
		else node.title = "GitHub 当前返回的 Star 数";
	}
}
void hydrateStars();
document.addEventListener("swup:page:view", () => void hydrateStars());
document.addEventListener("astro:page-load", () => void hydrateStars());
