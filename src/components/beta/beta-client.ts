import { localeFromPath, localeInfo, localizedShell } from "@utils/locales";
import {
	type BetaArtKind,
	betaRevealClip,
	betaTextCell,
	findBetaArtBounds,
	renderBetaField,
	renderBubbleRing,
} from "@/utils/beta-art";
import { initBetaArticlePage } from "./beta-article-page";
import { prepareBetaPage, reuseCharacterArt } from "./beta-router";

const root = document.documentElement;
type Sample = {
	cols: number;
	rows: number;
	kind: BetaArtKind;
	pixels: Uint8ClampedArray;
};
function renderArt(element: HTMLElement, sample: Sample) {
	const { cols, rows, kind, pixels } = sample;
	const fragment = document.createDocumentFragment();
	let glyphs = 0;
	for (let y = 0; y < rows; y++) {
		for (let x = 0; x < cols; x++) {
			const upper = (y * 2 * cols + x) * 4;
			const cell = betaTextCell(pixels, upper, upper + cols * 4, kind);
			const span = document.createElement("span");
			span.className = "ascii-cell";
			if (cell.color) span.style.color = cell.color;
			if (cell.background) span.style.backgroundColor = cell.background;
			if (cell.char !== " ") glyphs++;
			span.textContent = cell.char;
			fragment.append(span);
		}
		if (y < rows - 1) fragment.append(document.createTextNode("\n"));
	}
	element.replaceChildren(fragment);
	element.dataset.ready = "true";
	element.dataset.glyphs = String(glyphs);
}

async function loadArt(
	element: HTMLElement,
	signal: AbortSignal,
	detached = false,
) {
	const source = element.dataset.src;
	if (!source || element.dataset.loading || element.dataset.ready) return;
	element.dataset.loading = "true";
	try {
		// Only same-origin images are allowed in character art. Remote artwork
		// falls back to the accessible description / original-page link.
		const url = new URL(source, location.href);
		if (url.origin !== location.origin) return;
		const img = new Image();
		img.src = url.href;
		await img.decode();
		if (signal.aborted || (!detached && !element.isConnected)) return;
		const cols = Math.min(112, Math.max(8, Number(element.dataset.cols) || 48));
		const rows = Math.min(56, Math.max(4, Number(element.dataset.rows) || 18));
		const kind = (element.dataset.kind || "cover") as BetaArtKind;
		const boundedScale = Math.min(
			1,
			512 / Math.max(img.naturalWidth, img.naturalHeight),
		);
		const full = document.createElement("canvas");
		full.width = Math.max(1, Math.round(img.naturalWidth * boundedScale));
		full.height = Math.max(1, Math.round(img.naturalHeight * boundedScale));
		const fullCtx = full.getContext("2d", { willReadFrequently: true });
		if (!fullCtx) throw new Error("No image decoding context");
		fullCtx.drawImage(img, 0, 0, full.width, full.height);
		const [sx, sy, sw, sh] = findBetaArtBounds(
			fullCtx.getImageData(0, 0, full.width, full.height).data,
			full.width,
			full.height,
			kind,
		);
		const canvas = document.createElement("canvas");
		canvas.width = cols;
		canvas.height = rows * 2;
		const ctx = canvas.getContext("2d");
		if (!ctx) throw new Error("No image sampling context");
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = "high";
		let dw = cols;
		let dh = rows * 2;
		if (kind !== "avatar") {
			const aspect = sw / sh;
			const cellRatio = 1;
			if (aspect > (cols * cellRatio) / (rows * 2))
				dh = Math.max(1, Math.round((cols * cellRatio) / aspect));
			else dw = Math.max(1, Math.round((rows * 2 * aspect) / cellRatio));
		}
		ctx.drawImage(
			full,
			sx,
			sy,
			sw,
			sh,
			Math.floor((cols - dw) / 2),
			Math.floor((rows * 2 - dh) / 2),
			dw,
			dh,
		);
		renderArt(element, {
			cols,
			rows,
			kind,
			pixels: ctx.getImageData(0, 0, cols, rows * 2).data,
		});
	} catch {
		if (!signal.aborted)
			element.textContent = {
				en: "[Character art unavailable]",
				ja: "[文字アートを表示できません]",
				"zh-tw": "[無法顯示字元畫]",
				"zh-cn": "[字符画不可用 · 原图见原站]",
			}[localeFromPath(location.pathname)];
	} finally {
		delete element.dataset.loading;
	}
}

function setTheme(light: boolean, save = true) {
	const themeButton = document.querySelector<HTMLButtonElement>("#theme");
	const themeLabel = themeButton?.querySelector(".theme-label");
	root.classList.toggle("light", light);
	root.classList.toggle("dark", !light);
	if (themeLabel)
		themeLabel.textContent = light
			? localizedShell[localeFromPath(location.pathname)].light
			: localizedShell[localeFromPath(location.pathname)].dark;
	if (themeButton) themeButton.setAttribute("aria-pressed", String(light));
	if (save) {
		try {
			localStorage.setItem("beta-theme", light ? "light" : "dark");
		} catch {
			/* storage disabled */
		}
	}
}
// Render a real vertical │ chain long enough for the current frame. Repeating
// only as many rows as are visible also works for long articles, without
// duplicating thousands of glyphs in every generated HTML file.
function updateFrame(frame: Element) {
	for (const side of frame.querySelectorAll<HTMLElement>(
		":scope > [data-beta-vertical]",
	)) {
		const lineHeight =
			Number.parseFloat(getComputedStyle(side).lineHeight) || 15;
		const count = Math.min(
			5000,
			Math.max(1, Math.ceil(side.clientHeight / lineHeight) + 1),
		);
		if (side.dataset.lines !== String(count)) {
			side.textContent = "│\n".repeat(count);
			side.dataset.lines = String(count);
		}
	}
}
// The sticky slot reserves the full header's space while its frame contracts.
// A rail that cannot fit in the viewport stays in normal document flow.
let syncSticky = () => {};
function initSticky(signal: AbortSignal) {
	const shell = document.querySelector<HTMLElement>(".shell");
	const slot = shell?.querySelector<HTMLElement>(":scope > .beta-header-slot");
	const header = slot?.querySelector<HTMLElement>(":scope > .top");
	const head = header?.querySelector<HTMLElement>(".head");
	if (!shell || !slot || !header || !head) return;
	const rail = shell.querySelector<HTMLElement>(".grid>.rail");
	const footer = shell.querySelector<HTMLElement>(":scope > .bottom");
	let frame = 0;
	let reserved = 0;
	let height = 0;
	const sync = () => {
		frame = 0;
		if (signal.aborted) return;
		const padding =
			Number.parseFloat(
				getComputedStyle(slot).getPropertyValue("--beta-normal-padding"),
			) || 50;
		const normalHeight = head.offsetHeight + padding;
		if (normalHeight !== reserved) {
			reserved = normalHeight;
			slot.style.setProperty("--beta-header-reserved", `${reserved}px`);
		}
		header.classList.toggle(
			"is-docked",
			shell.getBoundingClientRect().top <= 0,
		);
		const headerHeight = header.offsetHeight;
		if (headerHeight !== height) {
			height = headerHeight;
			root.style.setProperty("--beta-header-height", `${height}px`);
		}
		const footerSpace = footer
			? Math.ceil(
					footer.offsetHeight +
						Number.parseFloat(getComputedStyle(footer).marginTop) +
						Number.parseFloat(getComputedStyle(shell).marginBottom),
				)
			: 100;
		// At the document bottom, the rail must still fit below the header
		// without overlapping the footer. Otherwise use ordinary page scrolling.
		rail?.classList.toggle(
			"rail-fits",
			rail.offsetHeight > 0 &&
				rail.offsetHeight + normalHeight + footerSpace + 12 <= innerHeight,
		);
	};
	const queue = () => {
		if (!frame) frame = requestAnimationFrame(sync);
	};
	syncSticky = sync;
	sync();
	window.addEventListener("scroll", queue, { passive: true, signal });
	window.addEventListener("resize", queue, { passive: true, signal });
	const observer = new ResizeObserver(queue);
	observer.observe(header);
	observer.observe(head);
	if (rail) observer.observe(rail);
	if (footer) observer.observe(footer);
	signal.addEventListener(
		"abort",
		() => {
			cancelAnimationFrame(frame);
			observer.disconnect();
		},
		{ once: true },
	);
}
let pageScope: AbortController | undefined;
function initPage(fromNavigation = false) {
	pageScope?.abort();
	pageScope = new AbortController();
	const { signal } = pageScope;
	const options = { signal };
	initSticky(signal);
	setTheme(root.classList.contains("light"), false);
	const themeButton = document.querySelector<HTMLButtonElement>("#theme");
	themeButton?.addEventListener(
		"click",
		() => setTheme(!root.classList.contains("light")),
		options,
	);

	const images = document.querySelectorAll<HTMLElement>(
		".ascii-art[data-src]:not([data-ready]):not([data-loading])",
	);
	if ("IntersectionObserver" in window) {
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					observer.unobserve(entry.target);
					void loadArt(entry.target as HTMLElement, signal);
				}
			},
			{ rootMargin: "180px" },
		);
		for (const el of images) observer.observe(el);
		signal.addEventListener("abort", () => observer.disconnect(), {
			once: true,
		});
	} else
		images.forEach((el) => {
			void loadArt(el, signal);
		});

	const frames = document.querySelectorAll(".beta-frame");
	if ("ResizeObserver" in window) {
		const observer = new ResizeObserver((entries) => {
			for (const entry of entries) updateFrame(entry.target);
		});
		for (const frame of frames) observer.observe(frame);
		signal.addEventListener("abort", () => observer.disconnect(), {
			once: true,
		});
	}
	frames.forEach(updateFrame);

	const menuButton = document.querySelector<HTMLButtonElement>(".mobile-menu");
	const nav = document.getElementById("beta-nav");
	document.body.classList.remove("nav-open");
	const closeMenu = (restore = false) => {
		document.body.classList.remove("nav-open");
		menuButton?.setAttribute("aria-expanded", "false");
		if (restore) menuButton?.focus();
	};
	menuButton?.addEventListener(
		"click",
		() => {
			const open = document.body.classList.toggle("nav-open");
			menuButton.setAttribute("aria-expanded", String(open));
		},
		options,
	);
	document.addEventListener(
		"keydown",
		(event) => {
			if (
				event.key === "Escape" &&
				document.body.classList.contains("nav-open")
			)
				closeMenu(true);
		},
		options,
	);
	document.addEventListener(
		"click",
		(event) => {
			const target = event.target;
			if (
				target instanceof Node &&
				!nav?.contains(target) &&
				!menuButton?.contains(target)
			)
				closeMenu();
		},
		options,
	);

	const pre = document.getElementById("ascii");
	const motion = document.querySelector<HTMLButtonElement>("#motion");
	if (pre && motion) {
		const reduce = matchMedia("(prefers-reduced-motion: reduce)");
		let paused = false;
		let frame = 0;
		let timer: ReturnType<typeof setInterval> | undefined;
		const render = () => {
			pre.textContent = renderBubbleRing(frame);
			pre.dataset.frame = String(frame);
		};
		const stopTimer = () => {
			clearInterval(timer);
			timer = undefined;
		};
		const update = () => {
			stopTimer();
			const stop = reduce.matches || paused || document.hidden;
			if (!stop)
				timer = setInterval(() => {
					frame = (frame + 1) % 64;
					render();
				}, 125);
			motion.textContent = reduce.matches
				? "[已减少动效]"
				: stop
					? "[播放]"
					: "[暂停]";
			motion.disabled = reduce.matches;
			motion.setAttribute(
				"aria-label",
				stop ? "播放 ASCII 动画" : "暂停 ASCII 动画",
			);
			motion.setAttribute("aria-pressed", String(paused));
		};
		motion.addEventListener(
			"click",
			() => {
				paused = !paused;
				update();
			},
			options,
		);
		reduce.addEventListener(
			"change",
			() => {
				if (reduce.matches) {
					frame = 0;
					render();
				}
				update();
			},
			options,
		);
		document.addEventListener("visibilitychange", update, options);
		window.addEventListener("pagehide", stopTimer, options);
		window.addEventListener("pageshow", update, options);
		signal.addEventListener("abort", stopTimer, { once: true });
		render();
		update();
	}

	const article = document.querySelector<HTMLElement>(".beta-article");
	if (article) initBetaArticlePage(article, signal, fromNavigation);
	initArchive();
}
function initArchive() {
	const posts = document.querySelectorAll<HTMLElement>("[data-archive-post]");
	if (!posts.length) return;
	const params = new URLSearchParams(location.search);
	const category = params.get("category")?.trim();
	const tag = params.get("tag")?.trim();
	const uncategorized = params.get("uncategorized") === "true";
	let shown = 0;
	for (const post of posts) {
		const tags: string[] = JSON.parse(post.dataset.tags || "[]");
		post.hidden = !(
			(!category || post.dataset.category === category) &&
			(!uncategorized || !post.dataset.category) &&
			(!tag || tags.includes(tag))
		);
		if (!post.hidden) shown++;
	}
	for (const group of document.querySelectorAll<HTMLElement>(
		"[data-archive-year]",
	))
		group.hidden = !group.querySelector("[data-archive-post]:not([hidden])");
	const summary = document.querySelector("#beta-archive-summary");
	if (summary && (category || tag || uncategorized))
		summary.textContent = `筛选结果：${shown} / ${posts.length} 篇文章`;
	const empty = document.querySelector<HTMLElement>("#beta-archive-empty");
	if (empty) empty.hidden = shown === 0;
}
// Beta-only seamless navigation. The old page remains mounted until both the
// custom exit animation and the destination's static HTML/styles are ready.
const transition = document.querySelector<HTMLElement>(".beta-transition");
const glyphs = transition?.querySelector<HTMLElement>(
	".beta-transition-glyphs",
);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const duration = 280;
const easing = "cubic-bezier(.22,.72,.32,1)";
type Origin = { x: number; y: number; seed?: number };
type Scroll = { x: number; y: number };
const center: Origin = { x: 0.5, y: 0.5 };
let sweepAnimation: Animation | undefined;
let request: AbortController | undefined;
let renderedUrl = new URL(location.href);
let scrollTimer: ReturnType<typeof setTimeout> | undefined;
let transitioning = false;
function clearSweep() {
	sweepAnimation?.cancel();
	sweepAnimation = undefined;
	delete root.dataset.betaEntry;
	delete root.dataset.betaSweep;
	transition?.style.removeProperty("clip-path");
}
function sweep(
	enter: boolean,
	origin = center,
	reuseField = false,
): Promise<void> {
	sweepAnimation?.cancel();
	sweepAnimation = undefined;
	delete root.dataset.betaEntry;
	if (!transition || !glyphs || reduceMotion.matches || document.hidden) {
		clearSweep();
		return Promise.resolve();
	}
	const width = innerWidth;
	const height = innerHeight;
	const x = origin.x * width;
	const y = origin.y * height;
	const radius =
		Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 32;
	const cols = Math.min(400, Math.ceil(width / 9) + 2);
	const rows = Math.min(180, Math.ceil(height / 16) + 2);
	if (!reuseField)
		glyphs.textContent = renderBetaField(
			cols,
			rows,
			origin.seed ?? Math.floor(Math.random() * 0xffffffff),
		);
	root.dataset.betaSweep = enter ? "in" : "out";
	transition.style.setProperty("--x", `${origin.x * 100}%`);
	transition.style.setProperty("--y", `${origin.y * 100}%`);
	const at = `${origin.x * 100}% ${origin.y * 100}%`;
	const start = enter
		? betaRevealClip(width, height, x, y, 0)
		: `circle(0px at ${at})`;
	const end = enter
		? betaRevealClip(width, height, x, y, radius)
		: `circle(${radius}px at ${at})`;
	transition.style.clipPath = start;
	if (typeof transition.animate !== "function") {
		if (enter) clearSweep();
		else transition.style.clipPath = end;
		return Promise.resolve();
	}
	const animation = transition.animate(
		[{ clipPath: start }, { clipPath: end }],
		{ duration, easing, fill: "both" },
	);
	sweepAnimation = animation;
	return animation.finished
		.then(() => {
			if (sweepAnimation !== animation) return;
			if (enter) clearSweep();
			else {
				transition.style.clipPath = end;
				animation.cancel();
				sweepAnimation = undefined;
			}
		})
		.catch(() => {
			/* interrupted by newer navigation/reduced motion */
		});
}
function saveScroll() {
	if (
		transitioning ||
		location.pathname !== renderedUrl.pathname ||
		location.search !== renderedUrl.search
	)
		return;
	history.replaceState(
		{ ...history.state, betaScroll: { x: scrollX, y: scrollY } },
		"",
	);
}
function restoreScroll(url: URL, scroll?: Scroll) {
	if (scroll) {
		window.scrollTo({ left: scroll.x, top: scroll.y, behavior: "instant" });
		return;
	}
	if (url.hash) {
		let id = url.hash.slice(1);
		try {
			id = decodeURIComponent(id);
		} catch {
			/* malformed anchor */
		}
		const target = document.getElementById(id);
		if (target) {
			target.scrollIntoView({ behavior: "instant" });
			return;
		}
	}
	window.scrollTo({ left: 0, top: 0, behavior: "instant" });
}
async function navigateBeta(
	url: URL,
	origin = center,
	pop = false,
	scroll?: Scroll,
) {
	if (transitioning && !pop) return;
	if (!pop) saveScroll();
	request?.abort();
	const controller = new AbortController();
	request = controller;
	transitioning = true;
	let prepared: Awaited<ReturnType<typeof prepareBetaPage>> | undefined;
	let applied = false;
	const timeout = setTimeout(() => controller.abort(), 12000);
	try {
		// Start both at once; a fast page never waits for an avoidable network gap.
		const fetchPage = prepareBetaPage(url, controller.signal).then(
			async (result) => {
				prepared = result;
				if (controller.signal.aborted) {
					result.discard();
					throw new Error("Cancelled");
				}
				// Prepare the first editorial image while the old page is still covered.
				// Never wait more than a short budget for slow image hosts.
				const critical = [
					...result.shell.querySelectorAll<HTMLElement>(
						".beta-detail-art[data-src],.entry .cover-art[data-src]",
					),
				].slice(0, 2);
				if (critical.length) {
					const prewarm = new AbortController();
					const abort = () => prewarm.abort();
					controller.signal.addEventListener("abort", abort, { once: true });
					let timer: ReturnType<typeof setTimeout> | undefined;
					await Promise.race([
						Promise.all(
							critical.map((art) => loadArt(art, prewarm.signal, true)),
						),
						new Promise<void>((resolve) => {
							timer = setTimeout(() => {
								prewarm.abort();
								resolve();
							}, 350);
						}),
					]);
					clearTimeout(timer);
					controller.signal.removeEventListener("abort", abort);
					for (const art of critical) delete art.dataset.loading;
				}
				return result;
			},
		);
		const [next] = await Promise.all([fetchPage, sweep(false, origin)]);
		if (controller.signal.aborted || request !== controller) return;
		const previous = document.querySelector<HTMLElement>(".shell");
		if (!previous) throw new Error("Beta shell missing");
		pageScope?.abort();
		reuseCharacterArt(previous, next.shell);
		next.applyHead();
		applied = true;
		if (!pop) history.pushState({ betaScroll: { x: 0, y: 0 } }, "", url.href);
		renderedUrl = new URL(location.href);
		previous.replaceWith(next.shell);
		initPage(true);
		document.dispatchEvent(new Event("site:page:view"));
		restoreScroll(url, scroll);
		syncSticky();
		if (!pop) {
			const main = document.getElementById("beta-content");
			if (main) {
				main.tabIndex = -1;
				main.focus({ preventScroll: true });
			}
		}
		// Let the new layout paint under the still-complete character field.
		if (!document.hidden)
			await new Promise<void>((resolve) => {
				const fallback = setTimeout(resolve, 100);
				requestAnimationFrame(() => {
					clearTimeout(fallback);
					resolve();
				});
			});
		if (request !== controller) return;
		await sweep(true, origin, true);
	} catch {
		if (request !== controller) return;
		clearSweep();
		// Network/unexpected static document: normal browser navigation remains
		// available instead of trapping the visitor behind the character field.
		if (pop) location.reload();
		else location.assign(url.href);
	} finally {
		clearTimeout(timeout);
		if (!applied) prepared?.discard();
		if (request === controller) {
			request = undefined;
			transitioning = false;
			clearSweep();
			saveScroll();
		}
	}
}
history.scrollRestoration = "manual";
initPage();
if (root.dataset.betaEntry) void sweep(true);
window.addEventListener(
	"scroll",
	() => {
		if (transitioning) return;
		clearTimeout(scrollTimer);
		scrollTimer = setTimeout(saveScroll, 80);
	},
	{ passive: true },
);
window.addEventListener("popstate", (event) => {
	const url = new URL(location.href);
	if (
		!url.pathname.startsWith("/beta/") ||
		localeInfo[localeFromPath(url.pathname)].lang !== root.lang
	) {
		location.reload();
		return;
	}
	const scroll = event.state?.betaScroll;
	if (
		url.pathname === renderedUrl.pathname &&
		url.search === renderedUrl.search
	) {
		const pending = request;
		request = undefined;
		transitioning = false;
		pending?.abort();
		clearSweep();
		restoreScroll(url, scroll);
		syncSticky();
		renderedUrl = url;
		return;
	}
	void navigateBeta(url, center, true, scroll);
});
document.addEventListener("click", (event) => {
	if (
		event.defaultPrevented ||
		event.button !== 0 ||
		event.ctrlKey ||
		event.metaKey ||
		event.shiftKey ||
		event.altKey
	)
		return;
	const target = event.target;
	let anchor = target instanceof Element ? target.closest("a[href]") : null;
	const entry = target instanceof Element ? target.closest(".entry") : null;
	if (
		!anchor &&
		entry &&
		target instanceof Element &&
		!target.closest("button,input,select,textarea")
	) {
		if (!window.getSelection()?.isCollapsed) return;
		anchor = entry.querySelector(".entry-title-link");
	}
	if (
		!(anchor instanceof HTMLAnchorElement) ||
		anchor.hasAttribute("download") ||
		anchor.hasAttribute("data-locale-switch") ||
		(anchor.target && anchor.target !== "_self")
	)
		return;
	const url = new URL(anchor.href, location.href);
	if (
		url.origin !== location.origin ||
		!url.pathname.startsWith("/beta/") ||
		localeInfo[localeFromPath(url.pathname)].lang !== root.lang ||
		(url.pathname === location.pathname && url.search === location.search)
	)
		return;
	if (document.hidden) return;
	event.preventDefault();
	const rect = anchor.getBoundingClientRect();
	const origin = {
		seed: Math.floor(Math.random() * 0xffffffff),
		x: Math.max(
			0,
			Math.min(
				1,
				(event.detail === 0 ? rect.left + rect.width / 2 : event.clientX) /
					innerWidth,
			),
		),
		y: Math.max(
			0,
			Math.min(
				1,
				(event.detail === 0 ? rect.top + rect.height / 2 : event.clientY) /
					innerHeight,
			),
		),
	};
	void navigateBeta(url, origin);
});
document.addEventListener("visibilitychange", () => {
	if (document.hidden) clearSweep();
});
reduceMotion.addEventListener("change", () => {
	if (reduceMotion.matches) clearSweep();
});
window.addEventListener("pagehide", () => {
	saveScroll();
	const pending = request;
	request = undefined;
	pending?.abort();
	clearSweep();
});
window.addEventListener("pageshow", (event) => {
	if (event.persisted) {
		request = undefined;
		transitioning = false;
		clearSweep();
	}
});
