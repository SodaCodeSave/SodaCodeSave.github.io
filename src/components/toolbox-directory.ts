import { runtimeToolText as t } from "@/utils/toolbox-i18n";

// Custom elements reconnect on Swup DOM swaps without global handler duplication.
class ToolboxDirectory extends HTMLElement {
	private abort?: AbortController;
	private category = "all";
	connectedCallback() {
		if (this.abort) return;
		this.abort = new AbortController();
		const options = { signal: this.abort.signal };
		this.addEventListener(
			"click",
			(event) => {
				if (!(event.target instanceof Element)) return;
				const button =
					event.target.closest<HTMLButtonElement>("[data-tool-filter]");
				if (!button || !this.contains(button)) return;
				this.category = button.dataset.toolFilter ?? "all";
				this.update();
			},
			options,
		);
		this.addEventListener("input", () => this.update(), options);
		this.addEventListener(
			"error",
			(event) => {
				if (
					event.target instanceof HTMLImageElement &&
					event.target.hasAttribute("data-tool-lobe")
				)
					event.target.hidden = true;
			},
			{ ...options, capture: true },
		);
		for (const img of this.querySelectorAll<HTMLImageElement>(
			"img[data-tool-lobe]",
		)) {
			if (img.complete && img.naturalWidth === 0) img.hidden = true;
		}
		this.category = "all";
		this.update();
	}
	disconnectedCallback() {
		this.abort?.abort();
		this.abort = undefined;
	}
	private update() {
		const query =
			this.querySelector<HTMLInputElement>("[data-tool-search]")
				?.value.trim()
				.toLowerCase() ?? "";
		let count = 0;
		for (const card of this.querySelectorAll<HTMLElement>("[data-tool-card]")) {
			card.hidden =
				(this.category !== "all" && card.dataset.group !== this.category) ||
				!query
					.split(/\s+/)
					.every((word) => (card.dataset.search ?? "").includes(word));
			if (!card.hidden) count++;
		}
		for (const group of this.querySelectorAll<HTMLElement>(
			"[data-tool-group]",
		)) {
			group.hidden = !group.querySelector("[data-tool-card]:not([hidden])");
		}
		for (const button of this.querySelectorAll<HTMLButtonElement>(
			"[data-tool-filter]",
		)) {
			button.setAttribute(
				"aria-pressed",
				String(button.dataset.toolFilter === this.category),
			);
		}
		const counter = this.querySelector("[data-tool-count]");
		if (counter) counter.textContent = t("显示 {count} 个工具", { count });
		const empty = this.querySelector<HTMLElement>("[data-tool-empty]");
		if (empty) empty.hidden = count > 0;
	}
}
if (!customElements.get("toolbox-directory"))
	customElements.define("toolbox-directory", ToolboxDirectory);
