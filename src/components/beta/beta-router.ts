// Only Beta's own static HTML documents are eligible. The original Fuwari
// site's document and router stay untouched; no downloaded scripts are executed.
const styleSelector = 'link[rel="stylesheet"],style';
type Page = {
	shell: HTMLElement;
	applyHead: () => void;
	discard: () => void;
};

function styleKey(node: Element): string {
	return node instanceof HTMLLinkElement
		? `link:${node.href}:${node.media}`
		: `style:${node.textContent}`;
}

export async function prepareBetaPage(
	url: URL,
	signal: AbortSignal,
): Promise<Page> {
	const response = await fetch(url.href, {
		credentials: "same-origin",
		signal,
		headers: { Accept: "text/html" },
	});
	if (!response.ok) throw new Error("Beta document unavailable");
	const resolved = new URL(response.url);
	if (
		resolved.origin !== location.origin ||
		!resolved.pathname.startsWith("/beta/")
	)
		throw new Error("Unexpected Beta document");
	const next = new DOMParser().parseFromString(
		await response.text(),
		"text/html",
	);
	const source = next.querySelector<HTMLElement>(".shell");
	if (!next.documentElement.classList.contains("beta-root") || !source)
		throw new Error("Not a Beta document");
	const shell = document.importNode(source, true);
	for (const script of shell.querySelectorAll("script")) script.remove();
	// Expressive Code emits a stylesheet inside article markup. Preload it
	// with route styles rather than revealing the new page before it loads.
	for (const style of shell.querySelectorAll(styleSelector)) style.remove();

	const current = [...document.head.querySelectorAll(styleSelector)];
	const existing = new Map(current.map((node) => [styleKey(node), node]));
	const staged: Element[] = [];
	const desired: Element[] = [];
	const loads: Promise<void>[] = [];
	const discard = () => {
		for (const node of staged) node.remove();
	};
	try {
		for (const sourceStyle of [
			...next.head.querySelectorAll(styleSelector),
			...source.querySelectorAll(styleSelector),
		]) {
			const node = document.importNode(sourceStyle, true);
			if (node instanceof HTMLLinkElement)
				node.href = new URL(node.getAttribute("href") || "", resolved).href;
			const key = styleKey(node);
			const reuse = existing.get(key);
			if (reuse) {
				desired.push(reuse);
				continue;
			}
			desired.push(node);
			if (node instanceof HTMLLinkElement) {
				const media = node.media;
				node.media = "not all";
				staged.push(node);
				loads.push(
					new Promise<void>((resolve, reject) => {
						const abort = () => finish(false);
						const timer = setTimeout(() => finish(false), 7000);
						const finish = (ok: boolean) => {
							clearTimeout(timer);
							signal.removeEventListener("abort", abort);
							node.onload = null;
							node.onerror = null;
							if (ok) resolve();
							else reject(new Error("Beta stylesheet unavailable"));
						};
						node.onload = () => finish(true);
						node.onerror = () => finish(false);
						signal.addEventListener("abort", abort, { once: true });
						node.dataset.betaPendingMedia = media;
						document.head.append(node);
					}),
				);
			}
		}
		await Promise.all(loads);
		if (signal.aborted) throw new Error("Beta navigation cancelled");
	} catch (error) {
		discard();
		throw error;
	}
	return {
		shell,
		discard,
		applyHead() {
			for (const node of current) if (!desired.includes(node)) node.remove();
			for (const node of desired) {
				if (
					node instanceof HTMLLinkElement &&
					node.dataset.betaPendingMedia !== undefined
				) {
					node.media = node.dataset.betaPendingMedia;
					delete node.dataset.betaPendingMedia;
				}
				// Moving a live stylesheet relinks it and can re-fetch it. Keep
				// shared styles mounted; only newly parsed inline styles need insertion.
				if (!node.isConnected) document.head.append(node);
			}
			document.title = next.title;
			for (const name of ["description", "robots"]) {
				const target = document.head.querySelector(`meta[name="${name}"]`);
				const meta = next.head.querySelector(`meta[name="${name}"]`);
				if (target && meta)
					target.setAttribute("content", meta.getAttribute("content") || "");
			}
			const canonical = document.head.querySelector('link[rel="canonical"]');
			const newCanonical = next.head.querySelector('link[rel="canonical"]');
			if (canonical && newCanonical)
				canonical.setAttribute("href", newCanonical.getAttribute("href") || "");
		},
	};
}

export function reuseCharacterArt(
	oldShell: HTMLElement,
	newShell: HTMLElement,
) {
	const key = (el: HTMLElement) =>
		[el.dataset.src, el.dataset.cols, el.dataset.rows, el.dataset.kind].join(
			"|",
		);
	const ready = new Map<string, HTMLElement[]>();
	for (const art of oldShell.querySelectorAll<HTMLElement>(
		".ascii-art[data-ready=true]",
	)) {
		const items = ready.get(key(art)) || [];
		items.push(art);
		ready.set(key(art), items);
	}
	for (const art of newShell.querySelectorAll<HTMLElement>(
		".ascii-art[data-src]",
	)) {
		const existing = ready.get(key(art))?.shift();
		if (!existing) continue;
		art.replaceChildren(...Array.from(existing.childNodes));
		art.dataset.ready = "true";
		art.dataset.glyphs = existing.dataset.glyphs;
	}
}
