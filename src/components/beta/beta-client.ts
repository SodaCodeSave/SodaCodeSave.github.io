import {
	type BetaArtKind,
	betaTextCell,
	findBetaArtBounds,
	renderBetaField,
	renderBubbleRing,
} from "@/utils/beta-art";

const root = document.documentElement;
const themeButton = document.querySelector<HTMLButtonElement>("#theme");
const themeLabel = themeButton?.querySelector(".theme-label");
type Sample = {
	cols: number;
	rows: number;
	kind: BetaArtKind;
	pixels: Uint8ClampedArray;
};
const cached = new Map<HTMLElement, Sample>();

function renderArt(element: HTMLElement) {
	const sample = cached.get(element);
	if (!sample) return;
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

async function loadArt(element: HTMLElement) {
	const source = element.dataset.src;
	if (!source) return;
	try {
		// Only same-origin images are allowed in character art. Remote artwork
		// falls back to the accessible description / original-page link.
		const url = new URL(source, location.href);
		if (url.origin !== location.origin) return;
		const img = new Image();
		img.src = url.href;
		await img.decode();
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
		cached.set(element, {
			cols,
			rows,
			kind,
			pixels: ctx.getImageData(0, 0, cols, rows * 2).data,
		});
		renderArt(element);
	} catch {
		element.textContent = "[字符画不可用 · 原图见原站]";
	}
}

function setTheme(light: boolean, save = true) {
	root.classList.toggle("light", light);
	root.classList.toggle("dark", !light);
	if (themeLabel) themeLabel.textContent = light ? "浅色" : "深色";
	if (themeButton) themeButton.setAttribute("aria-pressed", String(light));
	if (save) {
		try {
			localStorage.setItem("beta-theme", light ? "light" : "dark");
		} catch {
			/* storage disabled */
		}
	}
}
setTheme(root.classList.contains("light"), false);
themeButton?.addEventListener("click", () =>
	setTheme(!root.classList.contains("light")),
);

const images = document.querySelectorAll<HTMLElement>(".ascii-art[data-src]");
if ("IntersectionObserver" in window) {
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				observer.unobserve(entry.target);
				void loadArt(entry.target as HTMLElement);
			}
		},
		{ rootMargin: "180px" },
	);
	images.forEach((el) => {
		observer.observe(el);
	});
} else
	images.forEach((el) => {
		void loadArt(el);
	});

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
const frames = document.querySelectorAll(".beta-frame");
if ("ResizeObserver" in window) {
	const observer = new ResizeObserver((entries) => {
		entries.forEach((entry) => {
			updateFrame(entry.target);
		});
	});
	frames.forEach((frame) => {
		observer.observe(frame);
	});
}
frames.forEach(updateFrame);

const menuButton = document.querySelector<HTMLButtonElement>(".mobile-menu");
const nav = document.getElementById("beta-nav");
function closeMenu(restore = false) {
	document.body.classList.remove("nav-open");
	menuButton?.setAttribute("aria-expanded", "false");
	if (restore) menuButton?.focus();
}
menuButton?.addEventListener("click", () => {
	const opened = document.body.classList.toggle("nav-open");
	menuButton.setAttribute("aria-expanded", String(opened));
});
document.addEventListener("keydown", (event) => {
	if (event.key === "Escape" && document.body.classList.contains("nav-open"))
		closeMenu(true);
});
document.addEventListener("click", (event) => {
	const target = event.target;
	if (
		target instanceof Node &&
		!nav?.contains(target) &&
		!menuButton?.contains(target)
	)
		closeMenu();
});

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
	motion.addEventListener("click", () => {
		paused = !paused;
		update();
	});
	reduce.addEventListener("change", () => {
		if (reduce.matches) {
			frame = 0;
			render();
		}
		update();
	});
	document.addEventListener("visibilitychange", update);
	window.addEventListener("pagehide", stopTimer);
	window.addEventListener("pageshow", update);
	render();
	update();
}

// Radial diffusion draws real random ASCII characters. Native route loading
// follows a quick expansion; the incoming page reveals from the same origin.
const transition = document.querySelector<HTMLElement>(".beta-transition");
const glyphs = transition?.querySelector<HTMLElement>(
	".beta-transition-glyphs",
);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const duration = 280;
const easing = "cubic-bezier(.22,.72,.32,1)";
type Origin = { x: number; y: number; seed?: number };
const center: Origin = { x: 0.5, y: 0.5 };
let sweepAnimation: Animation | undefined;
let leaving = false;
let destination: string | undefined;
let cleanupTimer: ReturnType<typeof setTimeout> | undefined;
function clearSweep() {
	sweepAnimation?.cancel();
	sweepAnimation = undefined;
	clearTimeout(cleanupTimer);
	delete root.dataset.betaEntry;
	delete root.dataset.betaSweep;
	transition?.style.removeProperty("clip-path");
}
function incomingOrigin(): Origin {
	try {
		const value = sessionStorage.getItem("beta-transition-origin");
		sessionStorage.removeItem("beta-transition-origin");
		if (value) {
			const data = JSON.parse(value);
			if (
				data.url === location.href &&
				Date.now() - data.time < 10000 &&
				Number.isFinite(data.x) &&
				Number.isFinite(data.y)
			)
				return {
					x: Math.max(0, Math.min(1, data.x)),
					y: Math.max(0, Math.min(1, data.y)),
					seed: Number.isFinite(data.seed) ? data.seed : undefined,
				};
		}
	} catch {
		/* browser storage disabled */
	}
	return center;
}
function sweep(enter: boolean, origin = center, done?: () => void) {
	clearSweep();
	if (!transition || !glyphs || reduceMotion.matches || document.hidden) {
		done?.();
		return;
	}
	const x = origin.x * innerWidth;
	const y = origin.y * innerHeight;
	const radius =
		Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 24;
	const cols = Math.min(400, Math.ceil(innerWidth / 9) + 2);
	const rows = Math.min(180, Math.ceil(innerHeight / 16) + 2);
	const seed = origin.seed ?? Math.floor(Math.random() * 0xffffffff);
	// Generate once per transition; only the clipping geometry animates.
	glyphs.textContent = renderBetaField(cols, rows, seed);
	root.dataset.betaSweep = enter ? "in" : "out";
	const at = `${origin.x * 100}% ${origin.y * 100}%`;
	const collapsed = `circle(0px at ${at})`;
	const expanded = `circle(${radius}px at ${at})`;
	transition.style.setProperty("--x", `${origin.x * 100}%`);
	transition.style.setProperty("--y", `${origin.y * 100}%`);
	const finish = () => {
		if (enter) clearSweep();
		else {
			transition.style.clipPath = expanded;
			cleanupTimer = setTimeout(clearSweep, 700);
		}
		done?.();
	};
	// Native WAAPI animates a single layer without layout or DOM writes per frame.
	if (typeof transition.animate !== "function") {
		finish();
		return;
	}
	const running = transition.animate(
		[
			{ clipPath: enter ? expanded : collapsed },
			{ clipPath: enter ? collapsed : expanded },
		],
		{ duration, easing, fill: "both" },
	);
	sweepAnimation = running;
	void running.finished
		.then(() => {
			if (sweepAnimation === running) finish();
		})
		.catch(() => {
			/* interrupted by pagehide/reduced motion */
		});
}
function navigate() {
	const url = destination;
	destination = undefined;
	if (url) location.assign(url);
}
if (root.dataset.betaEntry) sweep(true, incomingOrigin());
document.addEventListener("click", (event) => {
	if (
		event.defaultPrevented ||
		event.button !== 0 ||
		event.ctrlKey ||
		event.metaKey ||
		event.shiftKey ||
		event.altKey ||
		reduceMotion.matches
	)
		return;
	const target = event.target;
	let anchor = target instanceof Element ? target.closest("a[href]") : null;
	// Text and metadata remain selectable above the stretched title link. A
	// normal click on them still opens the article unless text was selected.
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
		(anchor.target && anchor.target !== "_self")
	)
		return;
	const url = new URL(anchor.href, location.href);
	if (
		url.origin !== location.origin ||
		!url.pathname.startsWith("/beta/") ||
		(url.pathname === location.pathname && url.search === location.search)
	)
		return;
	if (document.hidden) return;
	event.preventDefault();
	if (leaving) return;
	leaving = true;
	destination = url.href;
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
	try {
		sessionStorage.setItem(
			"beta-transition-origin",
			JSON.stringify({ ...origin, url: url.href, time: Date.now() }),
		);
	} catch {
		/* storage disabled */
	}
	sweep(false, origin, navigate);
});
document.addEventListener("visibilitychange", () => {
	if (document.hidden) {
		clearSweep();
		if (leaving) navigate();
	}
});
reduceMotion.addEventListener("change", () => {
	if (reduceMotion.matches) {
		clearSweep();
		if (leaving) navigate();
	}
});
window.addEventListener("pagehide", clearSweep);
window.addEventListener("pageshow", (event) => {
	leaving = false;
	destination = undefined;
	if (event.persisted) sweep(true);
});
