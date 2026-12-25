/**
 * Split a white-background graphic into a neutral-ink mask and a colored layer.
 * The original image stays untouched; only the ink layer is inverted in dark mode.
 */
export function splitAdaptiveCover(
	pixels: Uint8ClampedArray,
	width: number,
	height: number,
) {
	const length = width * height;
	if (!width || !height || pixels.length !== length * 4) return null;

	const isBackground = (index: number) => {
		const p = index * 4;
		return (
			pixels[p + 3] <= 8 ||
			Math.min(pixels[p], pixels[p + 1], pixels[p + 2]) >= 245
		);
	};

	// Only adapt light-backed/transparent artwork. A photo or unexpected image
	// must retain its original pixels rather than being recolored by accident.
	let edge = 0;
	let white = 0;
	for (let x = 0; x < width; x++) {
		edge += 2;
		white +=
			Number(isBackground(x)) + Number(isBackground((height - 1) * width + x));
	}
	for (let y = 0; y < height; y++) {
		edge += 2;
		white +=
			Number(isBackground(y * width)) +
			Number(isBackground(y * width + width - 1));
	}
	if (white / edge < 0.9) return null;

	const visited = new Uint8Array(length);
	const colored = new Uint8Array(length);
	const queue = new Int32Array(length);

	// Inspect connected ink strokes as a whole, so subpixel fringes on text are
	// not mistaken for brand colors. Keep both saturated and muted graphic marks.
	for (let start = 0; start < length; start++) {
		if (visited[start] || isBackground(start)) continue;
		let count = 1;
		let strong = 0;
		let muted = 0;
		let left = width;
		let right = 0;
		let top = height;
		let bottom = 0;
		queue[0] = start;
		visited[start] = 1;
		const add = (index: number) => {
			if (visited[index] || isBackground(index)) return;
			visited[index] = 1;
			queue[count++] = index;
		};
		for (let next = 0; next < count; next++) {
			const index = queue[next];
			const x = index % width;
			const y = Math.floor(index / width);
			left = Math.min(left, x);
			right = Math.max(right, x);
			top = Math.min(top, y);
			bottom = Math.max(bottom, y);
			const p = index * 4;
			const max = Math.max(pixels[p], pixels[p + 1], pixels[p + 2]);
			const min = Math.min(pixels[p], pixels[p + 1], pixels[p + 2]);
			const chroma = max - min;
			if (chroma >= 45 && chroma * 4 >= max) strong++;
			if (chroma >= 12) muted++;
			if (x) add(index - 1);
			if (x < width - 1) add(index + 1);
			if (y) add(index - width);
			if (y < height - 1) add(index + width);
		}

		const boxWidth = right - left + 1;
		const boxHeight = bottom - top + 1;
		const largeMark = Math.min(boxWidth, boxHeight) >= 24;
		if (strong / count < 0.5 && !(largeMark && muted / count >= 0.45)) continue;
		for (let i = 0; i < count; i++) colored[queue[i]] = 1;

		// Keep white details inside colored logos (including mascot eyes) rather
		// than turning them into dark holes. Very small glyphs don't need this.
		if (!largeMark) continue;
		const region = new Uint8Array(boxWidth * boxHeight);
		for (let i = 0; i < count; i++) {
			const index = queue[i];
			const x = (index % width) - left;
			const y = Math.floor(index / width) - top;
			region[y * boxWidth + x] = 1;
		}
		// A filled icon tile may have white details open to its edge, so also
		// bridge interior gaps across its rows.
		if (count / region.length >= 0.72) {
			for (let y = 0; y < boxHeight; y++) {
				const row = y * boxWidth;
				let first = 0;
				let last = boxWidth - 1;
				while (first < boxWidth && !region[row + first]) first++;
				while (last >= first && !region[row + last]) last--;
				for (let x = first; x <= last; x++) region[row + x] = 1;
			}
		}
		let tail = 0;
		const outside = new Int32Array(region.length);
		const markOutside = (index: number) => {
			if (region[index]) return;
			region[index] = 2;
			outside[tail++] = index;
		};
		for (let x = 0; x < boxWidth; x++) {
			markOutside(x);
			markOutside((boxHeight - 1) * boxWidth + x);
		}
		for (let y = 0; y < boxHeight; y++) {
			markOutside(y * boxWidth);
			markOutside(y * boxWidth + boxWidth - 1);
		}
		for (let next = 0; next < tail; next++) {
			const index = outside[next];
			const x = index % boxWidth;
			const y = Math.floor(index / boxWidth);
			if (x) markOutside(index - 1);
			if (x < boxWidth - 1) markOutside(index + 1);
			if (y) markOutside(index - boxWidth);
			if (y < boxHeight - 1) markOutside(index + boxWidth);
		}
		for (let y = 0; y < boxHeight; y++) {
			for (let x = 0; x < boxWidth; x++) {
				if (region[y * boxWidth + x] !== 2)
					colored[(top + y) * width + left + x] = 1;
			}
		}
	}

	const ink = new Uint8ClampedArray(pixels.length);
	const color = new Uint8ClampedArray(pixels.length);
	for (let index = 0; index < length; index++) {
		const p = index * 4;
		const [r, g, b, a] = [
			pixels[p],
			pixels[p + 1],
			pixels[p + 2],
			pixels[p + 3],
		];
		if (colored[index]) {
			// Remove white antialias fringe only at the outer edge of a mark.
			// Interior brand pixels and white details remain unchanged.
			const min = Math.min(r, g, b);
			const x = index % width;
			const y = Math.floor(index / width);
			const outer =
				!x ||
				x === width - 1 ||
				!y ||
				y === height - 1 ||
				!colored[index - 1] ||
				!colored[index + 1] ||
				!colored[index - width] ||
				!colored[index + width];
			const alpha = a === 255 && outer ? Math.min(1, (255 - min) / 45) : 1;
			if (alpha > 0) {
				color[p] = (r - 255 * (1 - alpha)) / alpha;
				color[p + 1] = (g - 255 * (1 - alpha)) / alpha;
				color[p + 2] = (b - 255 * (1 - alpha)) / alpha;
				color[p + 3] = a * alpha;
			}
		} else {
			const luminance = r * 0.2126 + g * 0.7152 + b * 0.0722;
			ink[p + 3] = (a * (255 - luminance)) / 255;
		}
	}
	return { ink, color };
}
