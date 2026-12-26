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
	const light = root.classList.contains("light");
	const fragment = document.createDocumentFragment();
	let glyphs = 0;
	for (let y = 0; y < rows; y++) {
		let color: string | undefined;
		let run = "";
		const flush = () => {
			if (!run) return;
			if (color) {
				const span = document.createElement("span");
				span.style.color = color;
				span.textContent = run;
				fragment.append(span);
			} else fragment.append(document.createTextNode(run));
			run = "";
		};
		for (let x = 0; x < cols; x++) {
			const i = (y * cols + x) * 4;
			const cell = betaTextCell(
				pixels[i],
				pixels[i + 1],
				pixels[i + 2],
				pixels[i + 3],
				kind,
				light,
			);
			if (cell.char !== " ") glyphs++;
			if (cell.color !== color) {
				flush();
				color = cell.color;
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
		const cols = Math.min(64, Math.max(8, Number(element.dataset.cols) || 48));
		const rows = Math.min(32, Math.max(4, Number(element.dataset.rows) || 18));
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
		canvas.height = rows;
		const ctx = canvas.getContext("2d");
		if (!ctx) throw new Error("No image sampling context");
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = "high";
		let dw = cols;
		let dh = rows;
		if (kind !== "avatar") {
			const aspect = sw / sh;
			const cellRatio = 0.61;
			if (aspect > (cols * cellRatio) / rows)
				dh = Math.max(1, Math.round((cols * cellRatio) / aspect));
			else dw = Math.max(1, Math.round((rows * aspect) / cellRatio));
		}
		ctx.drawImage(
			full,
			sx,
			sy,
			sw,
			sh,
			Math.floor((cols - dw) / 2),
			Math.floor((rows - dh) / 2),
			dw,
			dh,
		);
		cached.set(element, {
			cols,
			rows,
			kind,
			pixels: ctx.getImageData(0, 0, cols, rows).data,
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
	for (const element of cached.keys()) renderArt(element);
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
