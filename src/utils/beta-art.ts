export type BetaArtKind = "avatar" | "logo" | "cover";
export type TextCell = { char: string; color?: string };

const shades = " ░▒▓█";
const clamp = (value: number) => Math.max(0, Math.min(255, value));
const quantize = (value: number) => clamp(Math.round(clamp(value) / 12) * 12);
const luminance = (r: number, g: number, b: number) =>
	0.2126 * r + 0.7152 * g + 0.0722 * b;
const rgb = (r: number, g: number, b: number, mult: number) =>
	`rgb(${quantize(r * mult)},${quantize(g * mult)},${quantize(b * mult)})`;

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

/** Map a sampled pixel to terminal glyph and ANSI-like color, never HTML. */
export function betaTextCell(
	r: number,
	g: number,
	b: number,
	alpha: number,
	kind: BetaArtKind,
	light: boolean,
): TextCell {
	const a = alpha / 255;
	const hi = Math.max(r, g, b);
	const lo = Math.min(r, g, b);
	const chroma = hi - lo;
	const lum = luminance(r, g, b);
	if (kind === "avatar" && a > 0.08) {
		const mult = light
			? Math.min(1, 235 / Math.max(1, hi))
			: hi < 60
				? 60 / Math.max(1, hi)
				: 1;
		return { char: lum < 55 ? "▓" : "█", color: rgb(r, g, b, mult) };
	}
	if (a <= 0.08 || (lo >= 239 && chroma <= 14)) return { char: " " };
	const strength = Math.min(1, Math.max((255 - lum) / 255, chroma / 170) * a);
	let level = Math.max(1, Math.min(4, Math.round(strength * 4.7)));
	let color: string;
	if (chroma < 15) color = "var(--art-ink)";
	else {
		const mult = light
			? Math.min(1, 205 / Math.max(1, hi))
			: hi < 110
				? 110 / Math.max(1, hi)
				: 1;
		color = rgb(r, g, b, mult);
		if (strength > 0.32) level = Math.max(3, level);
		else if (strength > 0.08) level = Math.max(2, level);
	}
	return { char: shades[level], color };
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
