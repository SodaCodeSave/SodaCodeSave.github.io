import {
	findText,
	maxTextLength,
	replaceMatches,
	type TextMatch,
	textStatistics,
} from "@/utils/text-tools";
import { runtimeToolText as t } from "@/utils/toolbox-i18n";

async function createMarkdownRenderer() {
	const { default: MarkdownIt } = await import("markdown-it");
	const md = new MarkdownIt({ html: false, breaks: true, linkify: true });
	// A local text tool must not automatically contact image hosts from pasted text.
	md.renderer.rules.image = (tokens, index) =>
		`<span>${md.utils.escapeHtml(tokens[index].content || t("图片"))}${md.utils.escapeHtml(t("（图片未加载）"))}</span>`;
	md.renderer.rules.link_open = (tokens, index, options, _env, renderer) => {
		tokens[index].attrSet("target", "_blank");
		tokens[index].attrSet("rel", "noopener noreferrer");
		tokens[index].attrSet("data-no-swup", "");
		return renderer.renderToken(tokens, index, options);
	};
	return (source: string) => md.render(source);
}

class TextTool extends HTMLElement {
	private abort?: AbortController;
	private foundMatches: TextMatch[] = [];
	private current = -1;
	private renderMarkdown?: Awaited<ReturnType<typeof createMarkdownRenderer>>;
	private renderTimer?: number;

	connectedCallback() {
		if (this.abort || !this.querySelector("[data-text-source]")) return;
		const abort = new AbortController();
		this.abort = abort;
		const options = { signal: abort.signal };
		this.source.addEventListener("input", () => this.update(), options);
		this.addEventListener(
			"click",
			(event) => {
				if (!(event.target instanceof Element)) return;
				const button = event.target.closest<HTMLButtonElement>("button");
				if (!button || !this.contains(button)) return;
				if (button.dataset.view) this.setView(button.dataset.view);
				else if (button.hasAttribute("data-find-toggle"))
					this.toggleFind(this.findPanel.hidden);
				else if (button.hasAttribute("data-find-close")) this.toggleFind(false);
				else if (button.hasAttribute("data-previous")) this.navigate(-1);
				else if (button.hasAttribute("data-next")) this.navigate(1);
				else if (button.hasAttribute("data-replace")) this.replace(false);
				else if (button.hasAttribute("data-replace-all")) this.replace(true);
				else if (button.hasAttribute("data-copy-text")) void this.copy();
				else if (button.hasAttribute("data-clear-text")) {
					this.source.value = "";
					this.update();
					if (this.dataset.editor === "true") this.ensureSource();
					this.source.focus();
				} else if (button.hasAttribute("data-open-file"))
					this.querySelector<HTMLInputElement>("[data-import-file]")?.click();
				else if (button.dataset.download)
					this.download(button.dataset.download);
			},
			options,
		);
		if (this.dataset.editor === "true") {
			this.query.addEventListener(
				"input",
				() => this.refreshMatches(),
				options,
			);
			this.findPanel
				.querySelector("[data-match-case]")
				?.addEventListener("change", () => this.refreshMatches(), options);
			this.findPanel.addEventListener(
				"keydown",
				(event) => {
					if (event.key !== "Enter" || event.isComposing) return;
					if (event.target === this.query) {
						event.preventDefault();
						this.navigate(event.shiftKey ? -1 : 1);
					} else if (event.target === this.replacement) {
						event.preventDefault();
						this.replace(false);
					}
				},
				options,
			);
			window.addEventListener(
				"keydown",
				(event) => {
					if (
						(event.ctrlKey || event.metaKey) &&
						!event.altKey &&
						event.key.toLowerCase() === "f"
					) {
						event.preventDefault();
						event.stopPropagation();
						this.toggleFind(true);
					} else if (
						event.key === "Escape" &&
						!this.findPanel.hidden &&
						this.contains(document.activeElement)
					) {
						event.preventDefault();
						this.toggleFind(false);
					}
				},
				{ ...options, capture: true },
			);
			this.querySelector<HTMLInputElement>(
				"[data-import-file]",
			)?.addEventListener(
				"change",
				(event) => {
					const input = event.currentTarget as HTMLInputElement;
					const file = input.files?.[0];
					input.value = "";
					if (file) void this.openFile(file);
				},
				options,
			);
			void createMarkdownRenderer()
				.then((render) => {
					if (abort.signal.aborted) return;
					this.renderMarkdown = render;
					this.renderPreview();
				})
				.catch(() => {
					if (!abort.signal.aborted)
						this.setStatus(t("Markdown 预览加载失败，请刷新页面。"));
				});
		}
		this.update();
	}

	disconnectedCallback() {
		this.abort?.abort();
		this.abort = undefined;
		window.clearTimeout(this.renderTimer);
	}

	private required<T extends Element>(selector: string) {
		const element = this.querySelector<T>(selector);
		if (!element) throw new Error(t("文本工具控件不可用。"));
		return element;
	}
	private get source() {
		return this.required<HTMLTextAreaElement>("[data-text-source]");
	}
	private get findPanel() {
		return this.required<HTMLElement>("[data-find-panel]");
	}
	private get query() {
		return this.required<HTMLInputElement>("[data-query]");
	}
	private get replacement() {
		return this.required<HTMLInputElement>("[data-replacement]");
	}

	private setStatus(message: string) {
		const status = this.querySelector<HTMLElement>("[data-text-status]");
		if (!status) return;
		status.hidden = !message;
		status.textContent = message;
	}

	private update() {
		const counts = textStatistics(this.source.value);
		for (const [key, value] of Object.entries(counts)) {
			const target = this.querySelector(`[data-stat="${key}"]`);
			if (target)
				target.textContent = value.toLocaleString(
					document.documentElement.lang,
				);
		}
		const inline = this.querySelector("[data-inline-count]");
		if (inline)
			inline.textContent = t("{count} 字符", {
				count: counts.characters.toLocaleString(document.documentElement.lang),
			});
		if (this.dataset.editor === "true") {
			this.refreshMatches();
			window.clearTimeout(this.renderTimer);
			this.renderTimer = window.setTimeout(() => this.renderPreview(), 120);
		}
		this.setStatus("");
	}

	private renderPreview() {
		const preview = this.querySelector<HTMLElement>("[data-markdown-preview]");
		if (!preview || !this.renderMarkdown) return;
		if (this.source.value.trim())
			preview.innerHTML = this.renderMarkdown(this.source.value);
		else {
			const placeholder = document.createElement("p");
			placeholder.className = "text-50";
			placeholder.textContent = t("预览将显示在这里。");
			preview.replaceChildren(placeholder);
		}
	}

	private setView(view: string) {
		const grid = this.querySelector<HTMLElement>("[data-editor-grid]");
		if (!grid) return;
		grid.dataset.view = view;
		for (const button of this.querySelectorAll<HTMLButtonElement>(
			"button[data-view]",
		))
			button.setAttribute("aria-pressed", String(button.dataset.view === view));
	}

	private ensureSource() {
		if (
			this.querySelector<HTMLElement>("[data-editor-grid]")?.dataset.view ===
			"preview"
		)
			this.setView("source");
	}

	private toggleFind(open: boolean) {
		this.findPanel.hidden = !open;
		this.querySelector("[data-find-toggle]")?.setAttribute(
			"aria-expanded",
			String(open),
		);
		if (open) {
			this.ensureSource();
			const selection = this.source.value.slice(
				this.source.selectionStart,
				this.source.selectionEnd,
			);
			if (
				selection &&
				!selection.includes("\n") &&
				selection.length <= 10000 &&
				this.source === document.activeElement
			)
				this.query.value = selection;
			this.refreshMatches();
			this.query.focus();
			this.query.select();
		} else {
			this.ensureSource();
			this.source.focus();
		}
	}

	private refreshMatches(from = this.source.selectionStart) {
		if (this.findPanel.hidden) return;
		this.foundMatches = findText(
			this.source.value,
			this.query.value,
			this.findPanel.querySelector<HTMLInputElement>("[data-match-case]")
				?.checked ?? false,
		);
		this.current = this.foundMatches.findIndex((match) => match.start >= from);
		if (this.current < 0 && this.foundMatches.length) this.current = 0;
		this.updateMatchCount();
	}

	private updateMatchCount() {
		const count = this.querySelector("[data-match-count]");
		if (count)
			count.textContent = this.foundMatches.length
				? t("{current} / {count} 处匹配", {
						current: this.current + 1,
						count: this.foundMatches.length,
					})
				: t("0 处匹配");
		for (const button of this.findPanel.querySelectorAll<HTMLButtonElement>(
			"[data-previous],[data-next],[data-replace],[data-replace-all]",
		))
			button.disabled = this.foundMatches.length === 0;
	}

	private navigate(direction: number) {
		if (!this.foundMatches.length) return;
		const match = this.foundMatches[this.current];
		const isSelected =
			this.source.selectionStart === match.start &&
			this.source.selectionEnd === match.end;
		if (isSelected || direction < 0)
			this.current =
				(this.current + direction + this.foundMatches.length) %
				this.foundMatches.length;
		this.selectCurrent();
	}

	private selectCurrent() {
		const match = this.foundMatches[this.current];
		if (!match) return;
		this.ensureSource();
		this.source.focus({ preventScroll: true });
		this.source.setSelectionRange(match.start, match.end);
		this.updateMatchCount();
	}

	private replace(all: boolean) {
		if (!this.foundMatches.length) return;
		const replacement = this.replacement.value;
		const matches = all ? this.foundMatches : [this.foundMatches[this.current]];
		const predictedLength =
			this.source.value.length +
			matches.reduce(
				(total, match) =>
					total + replacement.length - (match.end - match.start),
				0,
			);
		if (predictedLength > maxTextLength) {
			this.setStatus(t("替换后的文本超过 100 万字符，请分段处理。"));
			return;
		}
		const start = matches[0].start;
		this.source.value = replaceMatches(this.source.value, matches, replacement);
		this.source.setSelectionRange(
			start + replacement.length,
			start + replacement.length,
		);
		this.update();
		if (!all && this.foundMatches.length) this.selectCurrent();
		this.setStatus(t("已替换 {count} 处。", { count: matches.length }));
	}

	private async copy() {
		try {
			await navigator.clipboard.writeText(this.source.value);
			if (this.isConnected) this.setStatus(t("已复制文本。"));
		} catch {
			if (!this.isConnected) return;
			if (this.dataset.editor === "true") this.ensureSource();
			this.source.focus();
			this.source.select();
			this.setStatus(t("请手动复制已选中的文本。"));
		}
	}

	private async openFile(file: File) {
		if (file.size > maxTextLength * 4) {
			this.setStatus(t("文件太大，请分段处理。"));
			return;
		}
		try {
			const text = await file.text();
			if (!this.isConnected) return;
			if (text.length > maxTextLength)
				throw new Error(t("文本超过 100 万字符。"));
			this.source.value = text;
			this.ensureSource();
			this.update();
			this.setStatus(t("已打开 {file}。", { file: file.name }));
		} catch (error) {
			if (this.isConnected)
				this.setStatus(
					error instanceof Error ? t(error.message) : t("无法读取文件。"),
				);
		}
	}

	private download(extension: string) {
		const blob = new Blob([this.source.value], {
			type:
				extension === "md"
					? "text/markdown;charset=utf-8"
					: "text/plain;charset=utf-8",
		});
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `text.${extension}`;
		link.click();
		window.setTimeout(() => URL.revokeObjectURL(url), 1000);
		this.setStatus(t("已生成下载文件。"));
	}
}

if (!customElements.get("text-tool"))
	customElements.define("text-tool", TextTool);
