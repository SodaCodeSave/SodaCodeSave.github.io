// The iframe URL/config and session callback protocol follow the public Giscus
// widget integration (https://github.com/giscus/giscus-component). No API write occurs here.
const ORIGIN = "https://giscus.app";
const SESSION_KEY = "giscus-session";

class ArticleComments extends HTMLElement {
	private abort?: AbortController;
	private near?: IntersectionObserver;
	private themeObserver?: MutationObserver;
	private iframe?: HTMLIFrameElement;
	private timer?: number;
	private loading = false;
	private triedAnonymous = false;
	connectedCallback() {
		if (this.abort || this.dataset.enabled !== "true") return;
		this.abort = new AbortController();
		const options = { signal: this.abort.signal };
		this.querySelector("[data-comment-load]")?.addEventListener(
			"click",
			() => this.load(),
			options,
		);
		window.addEventListener("message", this.onMessage, options);
		this.themeObserver = new MutationObserver(() => this.sendTheme());
		this.themeObserver.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class"],
		});
		this.acceptSession();
		if ("IntersectionObserver" in window) {
			this.near = new IntersectionObserver(
				(entries) => {
					if (entries.some((entry) => entry.isIntersecting)) this.load();
				},
				{ rootMargin: "160px" },
			);
			this.near.observe(this);
		}
	}
	disconnectedCallback() {
		this.abort?.abort();
		this.abort = undefined;
		this.near?.disconnect();
		this.themeObserver?.disconnect();
		this.clearFrame();
	}
	private get theme() {
		return document.documentElement.classList.contains("dark")
			? "dark"
			: "light";
	}
	private acceptSession() {
		const current = new URL(location.href);
		const token = current.searchParams.get("giscus");
		if (!token) return;
		try {
			localStorage.setItem(SESSION_KEY, JSON.stringify(token));
		} catch {
			/* storage may be unavailable */
		}
		current.searchParams.delete("giscus");
		history.replaceState(history.state, "", current.toString());
	}
	private get session(): string {
		try {
			const value: unknown = JSON.parse(
				localStorage.getItem(SESSION_KEY) ?? '""',
			);
			return typeof value === "string" ? value : "";
		} catch {
			return "";
		}
	}
	private clearSession() {
		try {
			localStorage.removeItem(SESSION_KEY);
		} catch {
			/* private mode */
		}
	}
	private setStatus(message: string, button: string, visibleButton = true) {
		const status = this.querySelector<HTMLElement>("[data-comment-status]");
		const text = this.querySelector<HTMLElement>("[data-comment-message]");
		const load = this.querySelector<HTMLButtonElement>("[data-comment-load]");
		if (status) status.hidden = false;
		if (text) text.textContent = message;
		if (load) {
			load.textContent = button;
			load.hidden = !visibleButton;
		}
	}
	private clearFrame() {
		if (this.timer !== undefined) window.clearTimeout(this.timer);
		this.timer = undefined;
		this.iframe?.remove();
		this.iframe = undefined;
		this.loading = false;
	}
	private fail() {
		this.clearFrame();
		this.setStatus(
			"评论暂时无法加载，稍后重试或前往 GitHub Discussions。",
			"重新加载",
		);
	}
	private load() {
		if (
			!this.isConnected ||
			this.iframe ||
			this.loading ||
			!this.dataset.repoId ||
			!this.dataset.categoryId
		)
			return;
		const slot = this.querySelector("[data-comment-frame]");
		if (!slot) return;
		this.near?.disconnect();
		this.loading = true;
		this.setStatus("正在加载评论…", "加载中", false);
		// Stable server-rendered pathname (the same mapping Giscus uses), even if
		// Swup has not updated location yet. Never reuse a previous post's iframe.
		const path = this.dataset.path || "/";
		const permalink = new URL(path, location.origin).toString();
		const params = new URLSearchParams({
			origin: `${permalink}#comments`,
			session: this.session,
			repo: this.dataset.repo ?? "",
			repoId: this.dataset.repoId,
			category: this.dataset.category ?? "",
			categoryId: this.dataset.categoryId,
			term: path.length < 2 ? "index" : path.substring(1).replace(/\.\w+$/, ""),
			number: "",
			strict: "1",
			reactionsEnabled: "1",
			emitMetadata: "0",
			inputPosition: "top",
			theme: this.theme,
			description: "",
			backLink: permalink,
		});
		const frame = document.createElement("iframe");
		frame.title = "GitHub Giscus 评论";
		frame.loading = "lazy";
		frame.allow = "clipboard-write";
		frame.src = `${ORIGIN}/zh-CN/widget?${params}`;
		frame.addEventListener("error", () => {
			if (this.iframe === frame) this.fail();
		});
		frame.addEventListener("load", () => {
			if (this.iframe === frame) this.sendTheme();
		});
		this.iframe = frame;
		slot.append(frame);
		this.timer = window.setTimeout(() => this.fail(), 15000);
	}
	private sendTheme() {
		this.iframe?.contentWindow?.postMessage(
			{ giscus: { setConfig: { theme: this.theme } } },
			ORIGIN,
		);
	}
	private onMessage = (event: MessageEvent) => {
		if (
			!this.iframe ||
			event.origin !== ORIGIN ||
			event.source !== this.iframe.contentWindow
		)
			return;
		const data = event.data?.giscus;
		if (!data || typeof data !== "object") return;
		if (data.signOut === true) {
			this.clearSession();
			this.clearFrame();
			this.load();
			return;
		}
		if (typeof data.error === "string") {
			if (
				/bad credentials|invalid state|state has expired/i.test(data.error) &&
				this.session &&
				!this.triedAnonymous
			) {
				this.triedAnonymous = true;
				this.clearSession();
				this.clearFrame();
				this.load();
				return;
			}
			// New discussions are intentionally created only when a visitor posts.
			if (!/Discussion not found/i.test(data.error)) {
				this.fail();
				return;
			}
		}
		if (
			typeof data.resizeHeight === "number" &&
			Number.isFinite(data.resizeHeight) &&
			data.resizeHeight > 0 &&
			data.resizeHeight < 200000
		) {
			this.iframe.style.height = `${Math.max(150, Math.ceil(data.resizeHeight))}px`;
			if (this.timer !== undefined) window.clearTimeout(this.timer);
			this.timer = undefined;
			this.loading = false;
			const status = this.querySelector<HTMLElement>("[data-comment-status]");
			if (status) status.hidden = true;
		}
	};
}
if (!customElements.get("article-comments"))
	customElements.define("article-comments", ArticleComments);
