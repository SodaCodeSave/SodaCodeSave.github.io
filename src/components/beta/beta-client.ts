import {
	type BetaArtKind,
	betaTextCell,
	findBetaArtBounds,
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
		let color: string | undefined;
		let background: string | undefined;
		let run = "";
		const flush = () => {
			if (!run) return;
			if (color || background) {
				const span = document.createElement("span");
				if (color) span.style.color = color;
				if (background) span.style.backgroundColor = background;
				span.textContent = run;
				fragment.append(span);
			} else fragment.append(document.createTextNode(run));
			run = "";
		};
		for (let x = 0; x < cols; x++) {
			const upper = (y * 2 * cols + x) * 4;
			const cell = betaTextCell(pixels, upper, upper + cols * 4, kind);
			if (cell.char !== " ") glyphs++;
			if (cell.color !== color || cell.background !== background) {
				flush();
				color = cell.color;
				background = cell.background;
			}
			run += cell.char;
		}
		flush();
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

// Character sweep uses actual glyph rows, not a fade or fake loading log.
// Only unmodified internal route changes get an exit sweep; ordinary links,
// same-document anchors, browser history, and external links stay native.
const transition = document.querySelector<HTMLElement>(".beta-transition");
const glyphs = transition?.querySelector<HTMLElement>(
	".beta-transition-glyphs",
);
const edge = transition?.querySelector<HTMLElement>(".beta-transition-edge");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const duration = 210;
let animation: number | undefined;
let leaving = false;
let destination: string | undefined;
function clearSweep() {
	if (animation !== undefined) cancelAnimationFrame(animation);
	animation = undefined;
	delete root.dataset.betaEntry;
	delete root.dataset.betaSweep;
	transition?.style.removeProperty("--sweep");
}
function sweep(enter: boolean, done?: () => void) {
	clearSweep();
	if (
		!transition ||
		!glyphs ||
		!edge ||
		reduceMotion.matches ||
		document.hidden
	) {
		done?.();
		return;
	}
	const cols = Math.ceil(innerWidth / 9) + 2;
	const rows = Math.ceil(innerHeight / 15) + 2;
	const pattern = "·  ░  ·  ▒  ·  ░  ·  ";
	glyphs.textContent = Array.from({ length: rows }, (_, y) =>
		pattern
			.repeat(Math.ceil((cols + (y % 7)) / pattern.length) + 1)
			.slice(y % 7, cols + (y % 7)),
	).join("\n");
	edge.textContent = "═".repeat(cols);
	root.dataset.betaSweep = enter ? "in" : "out";
	transition.style.setProperty("--sweep", enter ? "100%" : "0%");
	const start = performance.now();
	const render = (now: number) => {
		const progress = Math.min(1, (now - start) / duration);
		const step = Math.floor(progress * rows) / rows;
		transition.style.setProperty(
			"--sweep",
			`${(enter ? 1 - step : step) * 100}%`,
		);
		if (progress < 1) animation = requestAnimationFrame(render);
		else {
			if (enter) clearSweep();
			else {
				transition.style.setProperty("--sweep", "100%");
				setTimeout(clearSweep, 700);
			}
			done?.();
		}
	};
	animation = requestAnimationFrame(render);
}
function navigate() {
	const url = destination;
	destination = undefined;
	if (url) location.assign(url);
}
if (root.dataset.betaEntry) sweep(true);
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
	const anchor = target instanceof Element ? target.closest("a[href]") : null;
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
	sweep(false, navigate);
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
