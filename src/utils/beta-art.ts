export type BetaArtKind = "avatar" | "logo" | "cover";
export type TextCell = { char: string; color?: string; background?: string };

const clamp = (value: number) => Math.max(0, Math.min(255, value));
const quantize = (value: number) => clamp(Math.round(clamp(value) / 4) * 4);
const rgb = (r: number, g: number, b: number) =>
	`rgb(${quantize(r)},${quantize(g)},${quantize(b)})`;

/** Find the actual marks in simple white/transparent-backed artwork. */
export function findBetaArtBounds(
	pixels: Uint8ClampedArray,
	width: number,
	height: number,
	kind: BetaArtKind,
): [number, number, number, number] {
	if (kind === "avatar") return [0, 0, width, height];
	let x1 = width;
	let y1 = height;
	let x2 = 0;
	let y2 = 0;
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const i = (y * width + x) * 4;
			const r = pixels[i];
			const g = pixels[i + 1];
			const b = pixels[i + 2];
			const a = pixels[i + 3];
			if (
				a < 40 ||
				(Math.min(r, g, b) > 240 && Math.max(r, g, b) - Math.min(r, g, b) < 18)
			)
				continue;
			x1 = Math.min(x1, x);
			y1 = Math.min(y1, y);
			x2 = Math.max(x2, x);
			y2 = Math.max(y2, y);
		}
	}
	if (x2 <= x1 || y2 <= y1) return [0, 0, width, height];
	const pad = Math.ceil(Math.max(x2 - x1, y2 - y1) * 0.035);
	x1 = Math.max(0, x1 - pad);
	y1 = Math.max(0, y1 - pad);
	x2 = Math.min(width - 1, x2 + pad);
	y2 = Math.min(height - 1, y2 + pad);
	return [x1, y1, x2 - x1 + 1, y2 - y1 + 1];
}

/** Map a source sample to terminal color. Transparent or white logo backgrounds
 * stay transparent; dark neutral artwork adapts to the site theme. */
function sampleColor(
	pixels: Uint8ClampedArray,
	i: number,
	kind: BetaArtKind,
): string | undefined {
	const [r, g, b, a] = [pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3]];
	const hi = Math.max(r, g, b);
	const lo = Math.min(r, g, b);
	if (a < 24) return undefined;
	if (kind !== "avatar" && lo >= 242 && hi - lo < 16) return undefined;
	if (kind !== "avatar" && hi - lo < 18 && hi < 180) return "var(--art-ink)";
	return rgb(r, g, b);
}

/** One Unicode half-block encodes two independent source samples. Foreground
 * is the upper sample, background the lower sample; no raster is displayed. */
export function betaTextCell(
	pixels: Uint8ClampedArray,
	upper: number,
	lower: number,
	kind: BetaArtKind,
): TextCell {
	const top = sampleColor(pixels, upper, kind);
	const bottom = sampleColor(pixels, lower, kind);
	if (top && bottom)
		return top === bottom
			? { char: "█", color: top, background: bottom }
			: { char: "▀", color: top, background: bottom };
	if (top) return { char: "▀", color: top };
	if (bottom) return { char: "▄", color: bottom };
	return { char: " " };
}

/** A rotating, depth-buffered ASCII bubble ring with three orbiting bubbles. */
export function renderBubbleRing(frame: number): string {
	const width = 34;
	const height = 16;
	const chars = new Array<string>(width * height).fill(" ");
	const depths = new Float32Array(chars.length).fill(-99);
	const tau = Math.PI * 2;
	const spin = ((((frame % 64) + 64) % 64) * tau) / 64;
	const { sin, cos } = Math;
	const tilt = 0.64 + 0.4 * sin(spin);
	const roll = spin;
	const gradient = ".,-~:;=!*#$@";
	const major = 1.22;
	const minor = 0.59;
	for (let u = 0; u < tau; u += 0.065) {
		for (let v = 0; v < tau; v += 0.11) {
			const radius = major + minor * cos(v);
			const x = radius * cos(u);
			const y = radius * sin(u);
			const z = minor * sin(v);
			const ox = x * cos(roll) - y * sin(roll);
			const oy = x * sin(roll) + y * cos(roll);
			const xx = ox;
			const yy = oy * cos(tilt) - z * sin(tilt);
			const zz = oy * sin(tilt) + z * cos(tilt);
			const nx = cos(v) * cos(u + roll);
			const ny0 = cos(v) * sin(u + roll);
			const nz0 = sin(v);
			const ny = ny0 * cos(tilt) - nz0 * sin(tilt);
			const nz = ny0 * sin(tilt) + nz0 * cos(tilt);
			const perspective = 1 / (1 - zz * 0.085);
			const col = Math.round((width - 1) / 2 + xx * 8.1 * perspective);
			const row = Math.round((height - 1) / 2 + yy * 3.95 * perspective);
			if (col < 0 || col >= width || row < 0 || row >= height) continue;
			const idx = row * width + col;
			if (zz <= depths[idx]) continue;
			depths[idx] = zz;
			const light = Math.max(
				0,
				Math.min(1, 0.32 + (-0.48 * nx - 0.62 * ny + 0.61 * nz) * 0.63),
			);
			chars[idx] = gradient[Math.floor(light * (gradient.length - 1))];
		}
	}
	for (let j = 0; j < 3; j++) {
		const angle = spin + (tau * j) / 3;
		const col = Math.round((width - 1) / 2 + 16 * cos(angle));
		const row = Math.round((height - 1) / 2 + 7.4 * sin(angle));
		const idx = row * width + col;
		if (
			row >= 0 &&
			row < height &&
			col >= 0 &&
			col < width &&
			chars[idx] === " "
		)
			chars[idx] = j === 0 ? "o" : ".";
	}
	return Array.from({ length: height }, (_, y) =>
		chars.slice(y * width, (y + 1) * width).join(""),
	).join("\n");
}

/** Stable, equal-weight terminal strokes: no dense blocks or thin punctuation
 * and no regenerated noise while a transition is moving. */
export const betaFieldPalette = "+=x~/\\<>-  ";
export function renderBetaField(
	cols: number,
	rows: number,
	seed: number,
): string {
	let state = seed >>> 0 || 1;
	const next = () => {
		state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
		return betaFieldPalette[(state >>> 16) % betaFieldPalette.length];
	};
	return Array.from({ length: rows }, () =>
		Array.from({ length: cols }, next).join(""),
	).join("\n");
}

/** A viewport-sized even-odd polygon with a circular transparent hole.
 * Matching point counts let native clip-path animation interpolate the hole. */
export function betaRevealClip(
	width: number,
	height: number,
	x: number,
	y: number,
	radius: number,
): string {
	const points = [
		"0px 0px",
		`${width}px 0px`,
		`${width}px ${height}px`,
		`0px ${height}px`,
		"0px 0px",
	];
	for (let i = 0; i <= 64; i++) {
		const angle = (i * Math.PI * 2) / 64;
		points.push(
			`${(x + Math.cos(angle) * radius).toFixed(2)}px ${(y + Math.sin(angle) * radius).toFixed(2)}px`,
		);
	}
	points.push("0px 0px");
	return `polygon(evenodd, ${points.join(", ")})`;
}
