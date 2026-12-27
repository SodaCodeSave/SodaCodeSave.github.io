import type { BetaSearchEntry } from "../../pages/beta/search-index.json";

const selector = "[data-beta-search-dialog]";
let indexPromise: Promise<BetaSearchEntry[]> | undefined;
let version = 0;
let active = -1;
let opener: HTMLElement | null = null;

const getDialog = () => document.querySelector<HTMLDialogElement>(selector);
const getInput = (dialog: HTMLDialogElement) =>
	dialog.querySelector<HTMLInputElement>("[data-beta-search-input]");
const links = (dialog: HTMLDialogElement) =>
	Array.from(dialog.querySelectorAll<HTMLAnchorElement>(".beta-search-result"));

const normalize = (text: string) => text.toLowerCase().normalize("NFKC");
function score(item: BetaSearchEntry, terms: string[]) {
	const title = normalize(item.title);
	const description = normalize(item.description);
	const keywords = normalize(item.keywords);
	const body = normalize(item.body || "");
	let value = 0;
	for (const term of terms) {
		const rank =
			title === term
				? 48
				: title.includes(term)
					? 28
					: keywords.includes(term)
						? 16
						: description.includes(term)
							? 9
							: body.includes(term)
								? 3
								: 0;
		if (!rank) return 0;
		value += rank;
	}
	return value;
}

function safeHref(href: string) {
	const parsed = new URL(href, location.origin);
	return parsed.protocol === "https:" || parsed.protocol === "http:"
		? parsed.href
		: null;
}

function select(dialog: HTMLDialogElement, position: number) {
	const items = links(dialog);
	if (!items.length) {
		active = -1;
		return;
	}
	active = (position + items.length) % items.length;
	items.forEach((link, i) => {
		if (i === active) link.setAttribute("aria-current", "true");
		else link.removeAttribute("aria-current");
	});
	items[active]?.scrollIntoView({ block: "nearest" });
}

function snippet(item: BetaSearchEntry, terms: string[]) {
	const body = item.body || "";
	const hit = terms
		.map((term) => normalize(body).indexOf(term))
		.filter((i) => i >= 0)
		.sort((a, b) => a - b)[0];
	if (
		hit === undefined ||
		terms.some((term) => normalize(item.description).includes(term))
	)
		return item.description;
	const start = Math.max(0, hit - 36);
	const end = Math.min(body.length, hit + 100);
	return (
		(start ? "…" : "") + body.slice(start, end) + (end < body.length ? "…" : "")
	);
}

async function search(dialog: HTMLDialogElement) {
	const current = ++version;
	const input = getInput(dialog);
	const status = dialog.querySelector<HTMLElement>("[data-beta-search-status]");
	const results = dialog.querySelector<HTMLElement>(
		"[data-beta-search-results]",
	);
	if (!input || !status || !results) return;
	const terms = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
	active = -1;
	results.replaceChildren();
	if (!terms.length) {
		status.textContent = "输入关键词查找全站内容";
		return;
	}
	status.textContent = "正在搜索...";
	try {
		const path = dialog.dataset.index;
		if (!path) throw new Error("No search index path");
		indexPromise ??= fetch(path)
			.then((response) => {
				if (!response.ok) throw new Error("Search index unavailable");
				return response.json() as Promise<BetaSearchEntry[]>;
			})
			.catch((error) => {
				indexPromise = undefined;
				throw error;
			});
		const entries = await indexPromise;
		if (current !== version || !dialog.isConnected || !dialog.open) return;
		const matched = entries
			.map((item) => ({ item, rank: score(item, terms) }))
			.filter(({ rank }) => rank > 0)
			.sort((a, b) => b.rank - a.rank);
		let visible = 0;
		for (const { item } of matched.slice(0, 40)) {
			const href = safeHref(item.href);
			if (!href) continue;
			const li = document.createElement("li");
			const a = document.createElement("a");
			a.className = "beta-search-result";
			a.href = href;
			const title = document.createElement("span");
			title.className = "beta-search-result-title";
			const kind = document.createElement("span");
			kind.className = "beta-search-result-kind";
			kind.textContent = `[${item.kind}]`;
			title.append(kind, document.createTextNode(item.title));
			const desc = document.createElement("span");
			desc.className = "beta-search-result-desc";
			desc.textContent = snippet(item, terms);
			a.append(title, desc);
			li.append(a);
			results.append(li);
			visible++;
		}
		status.textContent = matched.length
			? `找到 ${matched.length} 项${visible < matched.length ? `（显示前 ${visible} 项）` : ""}`
			: "没有找到匹配结果";
		if (visible) select(dialog, 0);
	} catch {
		if (current === version && dialog.isConnected && dialog.open)
			status.textContent = "搜索索引暂不可用，请稍后重试。";
	}
}

function open(trigger?: HTMLElement) {
	const dialog = getDialog();
	if (!dialog || dialog.open) return;
	opener =
		trigger ??
		(document.activeElement instanceof HTMLElement
			? document.activeElement
			: null);
	dialog.showModal();
	getInput(dialog)?.focus();
	void search(dialog);
}

function close(dialog: HTMLDialogElement, restore: boolean) {
	version++;
	dialog.close();
	if (restore)
		(opener?.isConnected
			? opener
			: document.querySelector<HTMLElement>("[data-beta-search-trigger]")
		)?.focus();
	opener = null;
}

document.addEventListener(
	"click",
	(event) => {
		if (!(event.target instanceof Element)) return;
		const target = event.target;
		const trigger = target.closest<HTMLElement>("[data-beta-search-trigger]");
		if (trigger) {
			open(trigger);
			return;
		}
		const dialog = getDialog();
		if (!dialog?.open) return;
		if (target.closest("[data-beta-search-close]") || target === dialog)
			close(dialog, true);
		else if (target.closest(".beta-search-result")) close(dialog, false);
	},
	true,
);

document.addEventListener("input", (event) => {
	if (
		!(event.target instanceof HTMLInputElement) ||
		!event.target.matches("[data-beta-search-input]")
	)
		return;
	const dialog = getDialog();
	if (dialog?.open) void search(dialog);
});

document.addEventListener(
	"cancel",
	(event) => {
		const dialog = getDialog();
		if (dialog && event.target === dialog) {
			event.preventDefault();
			close(dialog, true);
		}
	},
	true,
);

document.addEventListener("keydown", (event) => {
	const dialog = getDialog();
	if (
		(event.ctrlKey || event.metaKey) &&
		event.key.toLowerCase() === "k" &&
		!event.altKey &&
		!event.shiftKey
	) {
		event.preventDefault();
		if (dialog?.open) getInput(dialog)?.focus();
		else open();
		return;
	}
	if (!dialog?.open || event.isComposing || event.target !== getInput(dialog))
		return;
	if (event.key === "ArrowDown" || event.key === "ArrowUp") {
		event.preventDefault();
		select(dialog, active + (event.key === "ArrowDown" ? 1 : -1));
	} else if (event.key === "Enter" && active >= 0) {
		event.preventDefault();
		const result = links(dialog)[active];
		result?.click();
	}
});
