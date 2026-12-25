import { splitAdaptiveCover } from "@/utils/adaptive-cover";

class AdaptiveCover extends HTMLElement {
	private abort?: AbortController;

	connectedCallback() {
		if (this.abort || this.hasAttribute("data-adaptive-ready")) return;
		const image = this.querySelector<HTMLImageElement>("img");
		const ink = this.querySelector<HTMLCanvasElement>("[data-adaptive-ink]");
		const color = this.querySelector<HTMLCanvasElement>(
			"[data-adaptive-color]",
		);
		if (!image || !ink || !color) return;
		const abort = new AbortController();
		this.abort = abort;

		const prepare = () => {
			if (abort.signal.aborted || !image.naturalWidth || !image.naturalHeight)
				return;
			// Bound memory for large custom uploads; the original remains available in
			// the article's image viewer and is still the social sharing image.
			const scale = Math.min(
				1,
				Math.sqrt(1_500_000 / (image.naturalWidth * image.naturalHeight)),
				2048 / Math.max(image.naturalWidth, image.naturalHeight),
			);
			const width = Math.max(1, Math.round(image.naturalWidth * scale));
			const height = Math.max(1, Math.round(image.naturalHeight * scale));
			try {
				ink.width = color.width = width;
				ink.height = color.height = height;
				const inkContext = ink.getContext("2d", { willReadFrequently: true });
				const colorContext = color.getContext("2d");
				if (!inkContext || !colorContext) return;
				inkContext.drawImage(image, 0, 0, width, height);
				const { data } = inkContext.getImageData(0, 0, width, height);
				const layers = splitAdaptiveCover(data, width, height);
				if (!layers) return; // Unexpected artwork: keep the original.
				inkContext.putImageData(new ImageData(layers.ink, width, height), 0, 0);
				colorContext.putImageData(
					new ImageData(layers.color, width, height),
					0,
					0,
				);
				this.setAttribute("data-adaptive-ready", "");
			} catch {
				// A cross-origin or unreadable image is still visible as its normal image.
			}
		};
		if (image.complete) prepare();
		else
			image.addEventListener("load", prepare, {
				once: true,
				signal: abort.signal,
			});
	}

	disconnectedCallback() {
		this.abort?.abort();
		this.abort = undefined;
	}
}

if (!customElements.get("adaptive-cover"))
	customElements.define("adaptive-cover", AdaptiveCover);
