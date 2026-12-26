import { hydrateBetaGithubCards } from "./beta-article-github";

// Rendered Markdown is shared with the original site. Beta keeps that content
// while initializing its controls explicitly on both direct and routed visits.
export function initBetaArticlePage(
	article: HTMLElement,
	signal: AbortSignal,
	fromNavigation: boolean,
): void {
	if (signal.aborted) return;
	hydrateBetaGithubCards(article, signal, fromNavigation);

	for (const button of article.querySelectorAll<HTMLButtonElement>(
		".beta-prose .copy-btn",
	)) {
		button.type = "button";
		button.textContent = "[复制]";
		button.setAttribute("aria-label", "复制代码");
		let resetTimer: ReturnType<typeof setTimeout> | undefined;
		signal.addEventListener(
			"abort",
			() => {
				if (resetTimer !== undefined) clearTimeout(resetTimer);
			},
			{ once: true },
		);
		button.addEventListener(
			"click",
			async () => {
				const code = button.closest("pre")?.querySelector("code");
				if (!code) return;
				const lines = [...code.querySelectorAll(".code:not(summary *)")].map(
					(line) => (line.textContent === "\n" ? "" : (line.textContent ?? "")),
				);
				let result = "[已复制]";
				try {
					await navigator.clipboard.writeText(
						lines.length ? lines.join("\n") : (code.textContent ?? ""),
					);
				} catch {
					result = "[复制失败]";
				}
				if (signal.aborted) return;
				button.textContent = result;
				if (resetTimer !== undefined) clearTimeout(resetTimer);
				resetTimer = setTimeout(() => {
					button.textContent = "[复制]";
				}, 1200);
			},
			{ signal },
		);
	}
	for (const spoiler of article.querySelectorAll<HTMLElement>(
		".beta-prose spoiler",
	)) {
		spoiler.tabIndex = 0;
		spoiler.setAttribute("role", "button");
		spoiler.setAttribute("aria-expanded", "false");
		const reveal = () => {
			spoiler.classList.add("is-revealed");
			spoiler.setAttribute("aria-expanded", "true");
		};
		spoiler.addEventListener("click", reveal, { signal });
		spoiler.addEventListener(
			"keydown",
			(event) => {
				if (event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					reveal();
				}
			},
			{ signal },
		);
	}
	// Instructional screenshots remain readable and open at native size.
	// Provider/model icons are excluded from this image behavior.
	for (const image of article.querySelectorAll<HTMLImageElement>(
		".beta-prose img:not(.inline-icon)",
	)) {
		if (image.closest("a")) continue;
		const link = document.createElement("a");
		link.href = image.currentSrc || image.src;
		link.setAttribute("data-no-swup", "");
		link.setAttribute(
			"aria-label",
			image.alt ? `查看原图：${image.alt}` : "查看原图",
		);
		link.target = "_blank";
		link.rel = "noopener noreferrer";
		image.before(link);
		link.append(image);
	}
}
