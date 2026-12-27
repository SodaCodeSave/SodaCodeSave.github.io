import { localeFromPath } from "@utils/locales";

const messages = {
	"zh-cn": [
		"命令已复制",
		"自动复制失败，命令已选中，请手动复制。",
		"自动复制失败，请手动选择并复制命令。",
	],
	"zh-tw": [
		"指令已複製",
		"自動複製失敗，已選取指令，請手動複製。",
		"自動複製失敗，請手動選取並複製指令。",
	],
	en: [
		"Command copied.",
		"Automatic copy failed. Command selected for manual copying.",
		"Automatic copy failed. Please copy the command manually.",
	],
	ja: [
		"コマンドをコピーしました。",
		"自動コピーに失敗しました。選択中のコマンドを手動でコピーしてください。",
		"自動コピーに失敗しました。コマンドを選択して手動でコピーしてください。",
	],
} as const;
// Both Swup and Beta PJAX replace page DOM. Bind to the persistent document
// once so copy works even when arriving at Skills from another page.
if (!document.documentElement.hasAttribute("data-skill-copy-bound")) {
	document.documentElement.setAttribute("data-skill-copy-bound", "");
	document.addEventListener("click", async (event) => {
		if (!(event.target instanceof Element)) return;
		const button = event.target.closest<HTMLButtonElement>(
			"button[data-skill-copy]",
		);
		const container = button?.closest<HTMLElement>("[data-skill-install]");
		const command = container?.querySelector<HTMLElement>(
			"[data-skill-command]",
		);
		const status = container?.querySelector<HTMLElement>("[data-skill-status]");
		if (!button || !command || !status || button.disabled) return;
		const value = command.textContent?.trim();
		if (!value) return;
		const text = messages[localeFromPath(location.pathname)];
		button.disabled = true;
		status.textContent = "";
		try {
			if (!navigator.clipboard?.writeText)
				throw new Error("Clipboard unavailable");
			await navigator.clipboard.writeText(value);
			if (button.isConnected) status.textContent = text[0];
		} catch {
			if (!button.isConnected) return;
			const selection = window.getSelection();
			if (selection) {
				const range = document.createRange();
				range.selectNodeContents(command);
				selection.removeAllRanges();
				selection.addRange(range);
				status.textContent = text[1];
			} else {
				status.textContent = text[2];
			}
		} finally {
			button.disabled = false;
		}
	});
}
