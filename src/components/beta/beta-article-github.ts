// The Markdown GitHub directive already fetches each repository. Observe that
// request's DOM result instead of sending a second request against the public API.
// Beta supplies its own bounded loading/error state and never shows fake stats.
const selector = "a.card-github";
const numberPattern = /^\d+(?:\.\d+)?(?:[KMBT])?$/i;

function text(card: HTMLElement, selector: string): string {
	return card.querySelector(selector)?.textContent?.trim() ?? "";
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

	const description = card.querySelector<HTMLElement>(".gc-description");
	if (description?.textContent?.trim() === "Description not set") {
		description.textContent = "暂无仓库简介";
	}
	card.dataset.betaGithubState = "loaded";
	return true;
}

function replaceWithFallback(card: HTMLAnchorElement) {
	// The original fetch may eventually resolve after our deadline. Remove its
	// directive-specific IDs and script node so it cannot overwrite the fallback.
	const fallback = card.cloneNode(true) as HTMLAnchorElement;
	fallback.removeAttribute("id");
	for (const node of fallback.querySelectorAll("[id]")) {
		node.removeAttribute("id");
	}
	for (const script of fallback.querySelectorAll("script")) script.remove();
	fallback.classList.remove("fetch-waiting");
	fallback.classList.add("fetch-error");
	fallback.dataset.betaGithubState = "fallback";

	const description = fallback.querySelector<HTMLElement>(".gc-description");
	if (description)
		description.textContent = "GitHub 数据暂时不可用，点击查看仓库。";
	const info = fallback.querySelector<HTMLElement>(".gc-infobar");
	if (info) {
		info.hidden = true;
		info.textContent = "";
	}
	const avatar = fallback.querySelector<HTMLElement>(".gc-avatar");
	avatar?.removeAttribute("style");
	card.replaceWith(fallback);
}

export function hydrateBetaGithubCards(
	root: ParentNode,
	timeoutMs = 6500,
): void {
	for (const card of root.querySelectorAll<HTMLAnchorElement>(selector)) {
		if (card.dataset.betaGithubState) continue;
		card.rel = "noopener noreferrer";
		card.setAttribute("data-no-swup", "");
		let settled = false;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const observer = new MutationObserver(() => settle());

		function finish(loaded: boolean) {
			if (settled) return;
			settled = true;
			observer.disconnect();
			if (timer !== undefined) clearTimeout(timer);
			if (!loaded || !decorateSuccess(card)) replaceWithFallback(card);
		}

		function settle() {
			if (card.classList.contains("fetch-error")) finish(false);
			else if (!card.classList.contains("fetch-waiting")) finish(true);
		}

		observer.observe(card, { attributes: true, attributeFilter: ["class"] });
		// The inline script can finish before the Beta module is loaded.
		settle();
		if (settled) continue;

		card.dataset.betaGithubState = "loading";
		const description = card.querySelector<HTMLElement>(".gc-description");
		if (description)
			description.textContent = "正在获取 GitHub 数据，点击查看仓库…";
		timer = setTimeout(() => finish(false), timeoutMs);
	}
}
