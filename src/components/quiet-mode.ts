const storageKey = "soda-quiet-writings";
let enabled = false;
try {
	enabled = localStorage.getItem(storageKey) === "on";
} catch {
	/* optional persistence */
}

export function syncQuietMode() {
	document
		.querySelectorAll<HTMLButtonElement>("[data-quiet-toggle]")
		.forEach((button) => {
			button.setAttribute("aria-pressed", String(enabled));
		});
	document
		.querySelectorAll<HTMLElement>("[data-quiet-reveal]")
		.forEach((element) => {
			element.hidden = !enabled;
		});
	document
		.querySelectorAll<HTMLElement>("[data-quiet-disabled]")
		.forEach((element) => {
			element.hidden = enabled;
		});
}
document.addEventListener("click", (event) => {
	if (
		!(event.target instanceof Element) ||
		!event.target.closest("[data-quiet-toggle]")
	)
		return;
	enabled = !enabled;
	try {
		localStorage.setItem(storageKey, enabled ? "on" : "off");
	} catch {
		/* keep in-page state */
	}
	syncQuietMode();
});
window.addEventListener("storage", (event) => {
	if (event.key === storageKey || event.key === null) {
		enabled = event.newValue === "on";
		syncQuietMode();
	}
});
window.addEventListener("pageshow", () => {
	try {
		enabled = localStorage.getItem(storageKey) === "on";
	} catch {
		/* keep in-page state */
	}
	syncQuietMode();
});
document.addEventListener("swup:page:view", syncQuietMode);
document.addEventListener("site:page:view", syncQuietMode);
syncQuietMode();
