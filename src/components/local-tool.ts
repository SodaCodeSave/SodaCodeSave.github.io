import type { ConverterToolId } from "@/data/local-tools";
import { runLocalTool } from "@/utils/local-tools";
import { runtimeToolText as t } from "@/utils/toolbox-i18n";

class LocalTool extends HTMLElement {
	private abort?: AbortController;
	private mode = "encode";

	connectedCallback() {
		if (
			this.abort ||
			!this.querySelector("[data-input]") ||
			!this.querySelector("[data-result]")
		)
			return;
		this.abort = new AbortController();
		const options = { signal: this.abort.signal };
		this.addEventListener("input", () => this.invalidate(), options);
		this.addEventListener("change", () => this.invalidate(), options);
		this.addEventListener(
			"click",
			(event) => {
				if (!(event.target instanceof Element)) return;
				const button = event.target.closest<HTMLButtonElement>("button");
				if (!button || !this.contains(button)) return;
				if (button.dataset.mode) {
					this.mode = button.dataset.mode;
					this.updateMode();
					this.invalidate();
				} else if (button.hasAttribute("data-run")) this.run();
				else if (button.hasAttribute("data-clear")) {
					this.input.value = this.dataset.toolId === "uuid" ? "5" : "";
					this.invalidate();
					this.input.focus();
				} else if (button.hasAttribute("data-copy")) void this.copy();
				else if (button.hasAttribute("data-swap")) {
					this.input.value = this.result.value;
					this.mode = this.mode === "encode" ? "decode" : "encode";
					this.updateMode();
					this.run();
				}
			},
			options,
		);
		this.updateMode();
		this.invalidate();
	}

	disconnectedCallback() {
		this.abort?.abort();
		this.abort = undefined;
	}

	private get input() {
		const input = this.querySelector<HTMLInputElement | HTMLTextAreaElement>(
			"[data-input]",
		);
		if (!input) throw new Error(t("输入控件不可用。"));
		return input;
	}
	private get result() {
		const result = this.querySelector<HTMLTextAreaElement>("[data-result]");
		if (!result) throw new Error(t("结果控件不可用。"));
		return result;
	}
	private updateMode() {
		for (const button of this.querySelectorAll<HTMLButtonElement>(
			"[data-mode]",
		))
			button.setAttribute(
				"aria-pressed",
				String(button.dataset.mode === this.mode),
			);
		if (this.dataset.toolId === "timestamp")
			this.input.placeholder =
				this.mode === "decode"
					? t("例如 1798183800")
					: t("例如 2026-12-25 15:30:00");
	}
	private setStatus(message: string, error = false) {
		const status = this.querySelector<HTMLElement>("[data-status]");
		if (!status) return;
		status.hidden = !message;
		status.textContent = message;
		status.dataset.error = String(error);
	}
	private updateCounts(ready = false) {
		for (const [selector, value] of [
			["[data-input-count]", this.input.value],
			["[data-output-count]", this.result.value],
		]) {
			const count = this.querySelector(selector);
			if (count)
				count.textContent = t("{count} 字符", {
					count: Array.from(value).length,
				});
		}
		for (const button of this.querySelectorAll<HTMLButtonElement>(
			"[data-copy],[data-swap]",
		))
			button.disabled = !ready || !this.result.value;
	}
	private invalidate() {
		this.result.value = "";
		this.setStatus("");
		this.updateCounts();
	}
	private run() {
		try {
			const option =
				this.querySelector<HTMLInputElement | HTMLSelectElement>(
					"[data-option]",
				)?.value ?? "";
			const zone =
				this.querySelector<HTMLSelectElement>("[data-zone]")?.value ??
				"beijing";
			this.result.value = runLocalTool(
				this.dataset.toolId as ConverterToolId,
				this.input.value,
				this.mode,
				option,
				zone,
			);
			if (this.dataset.toolId === "timestamp")
				this.result.value = this.result.value.replace(
					/^(Unix 秒|Unix 毫秒|北京时间)：/gm,
					(_, label: string) =>
						(
							({
								"Unix 秒": t("Unix 秒"),
								"Unix 毫秒": t("Unix 毫秒"),
								北京时间: t("北京时间"),
							}) as Record<string, string>
						)[label] + "：",
				);
			this.setStatus(t("转换完成。"));
			this.updateCounts(true);
		} catch (error) {
			this.result.value = "";
			this.setStatus(
				error instanceof Error ? t(error.message) : t("转换失败，请检查输入。"),
				true,
			);
			this.updateCounts();
		}
	}
	private async copy() {
		try {
			await navigator.clipboard.writeText(this.result.value);
			if (this.isConnected) this.setStatus(t("已复制结果。"));
		} catch {
			if (!this.isConnected) return;
			this.result.focus();
			this.result.select();
			this.setStatus(t("请手动复制已选中的结果。"));
		}
	}
}
if (!customElements.get("local-tool"))
	customElements.define("local-tool", LocalTool);
