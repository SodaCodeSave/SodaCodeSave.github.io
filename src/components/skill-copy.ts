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
		button.disabled = true;
		status.textContent = "";
		try {
			if (!navigator.clipboard?.writeText)
				throw new Error("Clipboard unavailable");
			await navigator.clipboard.writeText(value);
			if (button.isConnected) status.textContent = "命令已复制";
		} catch {
			if (!button.isConnected) return;
			const selection = window.getSelection();
			if (selection) {
				const range = document.createRange();
				range.selectNodeContents(command);
				selection.removeAllRanges();
				selection.addRange(range);
				status.textContent = "自动复制失败，命令已选中，请手动复制。";
			} else {
				status.textContent = "自动复制失败，请手动选择并复制命令。";
			}
		} finally {
			button.disabled = false;
		}
	});
}
