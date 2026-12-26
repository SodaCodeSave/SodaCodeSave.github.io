// Direct visits already execute the Markdown GitHub directive's inline fetch.
// Router visits parse HTML inertly, so only they need an explicit request.
const selector = "a.card-github";
const numberPattern = /^\d+(?:\.\d+)?(?:[KMBT])?$/i;
const repoPattern = /^[a-z\d_.-]+\/[a-z\d_.-]+$/i;
const formatNumber = new Intl.NumberFormat("en-US", {
	notation: "compact",
	maximumFractionDigits: 1,
});

function text(card: HTMLElement, selector: string): string {
	return card.querySelector(selector)?.textContent?.trim() ?? "";
}
function setText(card: HTMLElement, selector: string, value: string) {
	const node = card.querySelector<HTMLElement>(selector);
	if (node) node.textContent = value;
}
function stripDirectiveIds(card: HTMLAnchorElement) {
	// On a router revisit these IDs may be identical to the first visit.
	// Never let a late inline-script callback accidentally touch the new card.
	card.removeAttribute("id");
	for (const node of card.querySelectorAll("[id]")) node.removeAttribute("id");
	for (const script of card.querySelectorAll("script")) script.remove();
}
function decorateSuccess(card: HTMLAnchorElement): boolean {
	const stars = text(card, ".gc-stars");
	const forks = text(card, ".gc-forks");
	if (!numberPattern.test(stars) || !numberPattern.test(forks)) return false;

	const fields = [
		[".gc-stars", `★ ${stars}`],
		[".gc-forks", `Fork ${forks}`],
		[
			".gc-license",
			text(card, ".gc-license") === "no-license"
				? "未声明许可证"
				: text(card, ".gc-license"),
		],
		[".gc-language", text(card, ".gc-language")],
	];
	for (const [name, value] of fields) {
		const field = card.querySelector<HTMLElement>(name);
		if (!field) continue;
		field.textContent = value;
		field.hidden = !value || value === "null" || value === "Waiting...";
	}
	if (text(card, ".gc-description") === "Description not set") {
		setText(card, ".gc-description", "暂无仓库简介");
	}
	card.classList.remove("fetch-waiting", "fetch-error");
	card.dataset.betaGithubState = "loaded";
	return true;
}

function fallback(card: HTMLAnchorElement) {
	stripDirectiveIds(card);
	card.classList.remove("fetch-waiting");
	card.classList.add("fetch-error");
	card.dataset.betaGithubState = "fallback";
	setText(card, ".gc-description", "GitHub 数据暂时不可用，点击查看仓库。");
	const info = card.querySelector<HTMLElement>(".gc-infobar");
	if (info) {
		info.hidden = true;
		info.textContent = "";
	}
	card.querySelector<HTMLElement>(".gc-avatar")?.removeAttribute("style");
}

function loading(card: HTMLAnchorElement) {
	card.dataset.betaGithubState = "loading";
	setText(card, ".gc-description", "正在获取 GitHub 数据，点击查看仓库…");
}

function observeDirectCard(
	card: HTMLAnchorElement,
	signal: AbortSignal,
	timeoutMs: number,
) {
	let settled = false;
	let timer: ReturnType<typeof setTimeout> | undefined;
	const observer = new MutationObserver(() => settle());
	function cleanup() {
		settled = true;
		observer.disconnect();
		if (timer !== undefined) clearTimeout(timer);
		signal.removeEventListener("abort", abort);
	}
	function abort() {
		cleanup();
		stripDirectiveIds(card);
	}
	function finish(loaded: boolean) {
		if (settled || signal.aborted) return;
		cleanup();
		if (!loaded || !decorateSuccess(card)) fallback(card);
		else stripDirectiveIds(card);
	}
	function settle() {
		if (card.classList.contains("fetch-error")) finish(false);
		else if (!card.classList.contains("fetch-waiting")) finish(true);
	}
	signal.addEventListener("abort", abort, { once: true });
	observer.observe(card, { attributes: true, attributeFilter: ["class"] });
	// The inline script can finish before the Beta module is initialized.
	settle();
	if (settled) return;
	loading(card);
	timer = setTimeout(() => finish(false), timeoutMs);
}

function validCount(value: unknown): value is number {
	return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function applyResponse(
	card: HTMLAnchorElement,
	repo: string,
	response: unknown,
): boolean {
	if (!response || typeof response !== "object") return false;
	const data = response as Record<string, unknown>;
	if (
		typeof data.full_name !== "string" ||
		data.full_name.toLowerCase() !== repo.toLowerCase() ||
		data.private !== false ||
		!validCount(data.stargazers_count) ||
		!validCount(data.forks_count)
	)
		return false;
	const license = data.license as { spdx_id?: unknown } | null;
	setText(card, ".gc-stars", formatNumber.format(data.stargazers_count));
	setText(card, ".gc-forks", formatNumber.format(data.forks_count));
	setText(
		card,
		".gc-description",
		typeof data.description === "string" && data.description.trim()
			? data.description.replace(/:[a-zA-Z0-9_]+:/g, "")
			: "暂无仓库简介",
	);
	setText(
		card,
		".gc-language",
		typeof data.language === "string" ? data.language : "",
	);
	setText(
		card,
		".gc-license",
		typeof license?.spdx_id === "string" ? license.spdx_id : "no-license",
	);
	return decorateSuccess(card);
}

async function fetchNavigatedCard(
	card: HTMLAnchorElement,
	signal: AbortSignal,
	timeoutMs: number,
) {
	stripDirectiveIds(card);
	const repo = card.getAttribute("repo") ?? "";
	if (!repoPattern.test(repo)) {
		fallback(card);
		return;
	}
	loading(card);
	const controller = new AbortController();
	let timer: ReturnType<typeof setTimeout> | undefined;
	let settled = false;
	function cleanup() {
		if (timer !== undefined) clearTimeout(timer);
		signal.removeEventListener("abort", abort);
	}
	function abort() {
		settled = true;
		controller.abort();
		cleanup();
	}
	function fail() {
		if (settled || signal.aborted) return;
		settled = true;
		controller.abort();
		cleanup();
		fallback(card);
	}
	signal.addEventListener("abort", abort, { once: true });
	timer = setTimeout(fail, timeoutMs);
	try {
		const endpoint = repo.split("/").map(encodeURIComponent).join("/");
		const response = await fetch(`https://api.github.com/repos/${endpoint}`, {
			credentials: "omit",
			referrerPolicy: "no-referrer",
			headers: { Accept: "application/vnd.github+json" },
			signal: controller.signal,
		});
		if (!response.ok) throw new Error("GitHub unavailable");
		const data: unknown = await response.json();
		if (settled || signal.aborted) return;
		if (!applyResponse(card, repo, data)) {
			fail();
			return;
		}
		settled = true;
		cleanup();
	} catch {
		fail();
	}
}

export function hydrateBetaGithubCards(
	root: ParentNode,
	signal: AbortSignal,
	fromNavigation = false,
	timeoutMs = 6500,
): void {
	if (signal.aborted) return;
	for (const card of root.querySelectorAll<HTMLAnchorElement>(selector)) {
		if (card.dataset.betaGithubState) continue;
		card.rel = "noopener noreferrer";
		card.setAttribute("data-no-swup", "");
		if (fromNavigation) void fetchNavigatedCard(card, signal, timeoutMs);
		else observeDirectCard(card, signal, timeoutMs);
	}
}
