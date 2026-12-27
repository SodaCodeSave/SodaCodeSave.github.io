import { localeFromPath, localeInfo } from "@/utils/locales";
import { heatCopy } from "@/utils/site-widget-copy";

const copy = () => heatCopy[localeFromPath(location.pathname)];
type Day = { date: string; count: number; level: number };
type Snapshot = { days: Day[]; fetchedAt: number };
const endpoint =
	"https://github-contributions-api.jogruber.de/v4/SodaCodeSave?y=last";
const cacheKey = "soda-contribution-calendar-v1";
const ttl = 60 * 60 * 1000;
const msDay = 86_400_000;
let pending: Promise<Snapshot> | undefined;
let memory: Snapshot | undefined;

function dates(value: unknown): Day[] {
	if (!Array.isArray(value) || value.length < 300 || value.length > 380)
		throw new Error("Invalid calendar");
	const seen = new Set<string>();
	const result: Day[] = [];
	for (const row of value) {
		if (typeof row !== "object" || row === null)
			throw new Error("Invalid date");
		const { date, count, level } = row as Record<string, unknown>;
		if (
			typeof date !== "string" ||
			!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
			typeof count !== "number" ||
			!Number.isSafeInteger(count) ||
			count < 0 ||
			typeof level !== "number" ||
			!Number.isInteger(level) ||
			level < 0 ||
			level > 4 ||
			seen.has(date)
		)
			throw new Error("Invalid date");
		const timestamp = Date.parse(`${date}T00:00:00Z`);
		if (
			!Number.isFinite(timestamp) ||
			new Date(timestamp).toISOString().slice(0, 10) !== date
		)
			throw new Error("Invalid date");
		seen.add(date);
		result.push({ date, count, level });
	}
	result.sort((a, b) => a.date.localeCompare(b.date));
	const range =
		(Date.parse(result[result.length - 1].date) - Date.parse(result[0].date)) /
		msDay;
	if (range > 380) throw new Error("Invalid range");
	return result;
}
function readCache(): Snapshot | undefined {
	if (memory) return memory;
	// Retain the last successful read beyond a tab/session lifetime.
	// Read the old session cache too, so an existing installation can migrate.
	for (const storageName of ["localStorage", "sessionStorage"] as const) {
		try {
			const data = JSON.parse(window[storageName].getItem(cacheKey) || "null");
			if (
				typeof data?.fetchedAt !== "number" ||
				!Number.isFinite(data.fetchedAt) ||
				data.fetchedAt <= 0 ||
				data.fetchedAt > Date.now()
			)
				continue;
			const candidate: Snapshot = {
				fetchedAt: data.fetchedAt,
				days: dates(data.days),
			};
			if (!memory || candidate.fetchedAt > memory.fetchedAt) memory = candidate;
		} catch {
			/* Storage disabled or invalid cache: continue without it. */
		}
	}
	if (memory) {
		try {
			localStorage.setItem(cacheKey, JSON.stringify(memory));
		} catch {
			/* No storage permission. */
		}
	}
	return memory;
}
function isFresh(snapshot: Snapshot) {
	return Date.now() - snapshot.fetchedAt < ttl;
}
function readContributions(): Promise<Snapshot> {
	const cached = readCache();
	if (cached && isFresh(cached)) return Promise.resolve(cached);
	if (pending) return pending;
	pending = (async () => {
		const res = await fetch(endpoint, {
			credentials: "omit",
			referrerPolicy: "no-referrer",
			signal: AbortSignal.timeout(9000),
			headers: { Accept: "application/json" },
		});
		if (!res.ok) throw new Error("GitHub contributions unavailable");
		const data: unknown = await res.json();
		const list = dates((data as { contributions?: unknown })?.contributions);
		const result = { days: list, fetchedAt: Date.now() };
		memory = result;
		try {
			localStorage.setItem(cacheKey, JSON.stringify(result));
		} catch {
			/* No storage permission. */
		}
		return result;
	})().finally(() => {
		pending = undefined;
	});
	return pending;
}

class ContributionCalendar extends HTMLElement {
	#timer?: number;
	#controller?: AbortController;
	#busy = false;
	#shown?: Snapshot;
	#buttons: HTMLButtonElement[] = [];
	connectedCallback() {
		this.#controller?.abort();
		this.#controller = new AbortController();
		const { signal } = this.#controller;
		const refresh = () => {
			if (!document.hidden) void this.#load();
		};
		document.addEventListener("visibilitychange", refresh, { signal });
		this.addEventListener(
			"click",
			(event) => {
				if (
					event.target instanceof HTMLButtonElement &&
					event.target.dataset.heatDate
				)
					this.#select(event.target);
			},
			{ signal },
		);
		this.addEventListener(
			"focusin",
			(event) => {
				if (
					event.target instanceof HTMLButtonElement &&
					event.target.dataset.heatDate
				)
					this.#select(event.target);
			},
			{ signal },
		);
		this.addEventListener(
			"keydown",
			(event) => {
				if (
					!(event instanceof KeyboardEvent) ||
					!(event.target instanceof HTMLButtonElement)
				)
					return;
				const index = this.#buttons.indexOf(event.target);
				if (index < 0) return;
				const offsets: Record<string, number> = {
					ArrowUp: -1,
					ArrowDown: 1,
					ArrowLeft: -7,
					ArrowRight: 7,
				};
				let next: number;
				if (event.key === "Home") next = 0;
				else if (event.key === "End") next = this.#buttons.length - 1;
				else if (Object.hasOwn(offsets, event.key))
					next = index + offsets[event.key];
				else return;
				event.preventDefault();
				this.#buttons[
					Math.max(0, Math.min(this.#buttons.length - 1, next))
				]?.focus();
			},
			{ signal },
		);
		window.clearInterval(this.#timer);
		this.#timer = window.setInterval(refresh, ttl);
		void this.#load();
	}
	disconnectedCallback() {
		this.#controller?.abort();
		window.clearInterval(this.#timer);
	}
	#select(button: HTMLButtonElement) {
		for (const current of this.#buttons) {
			current.tabIndex = current === button ? 0 : -1;
			current.setAttribute("aria-pressed", String(current === button));
		}
		this.#text(
			"[data-heat-detail]",
			`${button.dataset.heatDate} · ${button.dataset.heatCount} ${copy().contributions}`,
		);
	}
	#text(selector: string, text: string) {
		const node = this.querySelector(selector);
		if (node) node.textContent = text;
	}
	#hidden(selector: string, hidden: boolean) {
		const node = this.querySelector<HTMLElement>(selector);
		if (node) node.hidden = hidden;
	}
	async #load() {
		if (this.#busy || !this.isConnected) return;
		this.#busy = true;
		try {
			const cached = readCache();
			if (cached && !isFresh(cached)) {
				this.#show(cached);
				this.#status(cached, copy().refresh);
			}
			const result = await readContributions();
			if (!this.isConnected) return;
			this.#show(result);
			this.#status(result, copy().success);
		} catch {
			if (!this.isConnected) return;
			const fallback = this.#shown ?? readCache();
			if (fallback) {
				this.#show(fallback);
				this.#status(fallback, copy().stale);
			} else {
				this.#text("[data-heat-status]", copy().unavailable);
				this.#hidden("[data-heat-result]", true);
				this.#hidden("[data-heat-fallback]", false);
			}
		} finally {
			this.#busy = false;
		}
	}
	#show(snapshot: Snapshot) {
		if (this.#shown === snapshot) return;
		this.#shown = snapshot;
		this.#render(snapshot);
	}
	#status(snapshot: Snapshot, label: string) {
		const fetched = new Intl.DateTimeFormat(
			localeInfo[localeFromPath(location.pathname)].lang,
			{
				year: "numeric",
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit",
				timeZone: "Asia/Shanghai",
				hourCycle: "h23",
			},
		).format(snapshot.fetchedAt);
		this.#text(
			"[data-heat-status]",
			`${snapshot.days[0].date} – ${snapshot.days[snapshot.days.length - 1].date} · ${label} ${fetched}`,
		);
	}
	#render(snapshot: Snapshot) {
		const grid = this.querySelector<HTMLElement>("[data-heat-grid]");
		const months = this.querySelector<HTMLElement>("[data-heat-months]");
		const calendar = this.querySelector<HTMLElement>("[data-heat-calendar]");
		if (!grid || !months || !calendar) return;
		const days = snapshot.days;
		const byDate = new Map(days.map((day) => [day.date, day]));
		const start = Date.parse(days[0].date);
		const end = Date.parse(days[days.length - 1].date);
		const sunday = start - new Date(start).getUTCDay() * msDay;
		const weeks = Math.ceil(((end - sunday) / msDay + 1) / 7);
		calendar.style.setProperty("--heat-weeks", String(weeks));
		const fragment = document.createDocumentFragment();
		const monthFragment = document.createDocumentFragment();
		const monthLabels: { column: number; text: string }[] = [];
		let lastMonth = "";
		this.#buttons = [];
		for (let i = 0; i < weeks * 7; i++) {
			const date = new Date(sunday + i * msDay).toISOString().slice(0, 10);
			const day = byDate.get(date);
			if (!day) {
				const blank = document.createElement("span");
				blank.className = "heat-box heat-placeholder";
				blank.setAttribute("aria-hidden", "true");
				fragment.append(blank);
				continue;
			}
			const month = date.slice(0, 7);
			if (month !== lastMonth) {
				monthLabels.push({
					column: Math.floor(i / 7) + 1,
					text: new Intl.DateTimeFormat(
						localeInfo[localeFromPath(location.pathname)].lang,
						{ month: "short", timeZone: "UTC" },
					).format(new Date(date)),
				});
				lastMonth = month;
			}
			const cell = document.createElement("button");
			cell.type = "button";
			cell.className = `heat-box level-${day.level}`;
			cell.dataset.heatDate = day.date;
			cell.dataset.heatCount = String(day.count);
			cell.title = `${day.date} · ${day.count} ${copy().contributions}`;
			cell.setAttribute("aria-label", cell.title);
			cell.setAttribute("aria-pressed", "false");
			cell.tabIndex = -1;
			fragment.append(cell);
			this.#buttons.push(cell);
		}
		// The leading partial month can be adjacent to January. Skip that
		// label rather than allowing two month captions to overlap.
		for (let i = 0; i < monthLabels.length; i++) {
			const month = monthLabels[i];
			const next = monthLabels[i + 1];
			if (next && next.column - month.column < 3) continue;
			const label = document.createElement("span");
			label.style.gridColumn = String(month.column);
			label.style.gridRow = "1";
			label.textContent = month.text;
			monthFragment.append(label);
		}
		grid.replaceChildren(fragment);
		months.replaceChildren(monthFragment);
		const total = days.reduce((sum, day) => sum + day.count, 0);
		const active = days.filter((day) => day.count > 0).length;
		this.#text(
			"[data-heat-total]",
			new Intl.NumberFormat("zh-CN").format(total),
		);
		this.#text("[data-heat-active]", String(active));
		this.#hidden("[data-heat-fallback]", true);
		this.#hidden("[data-heat-result]", false);
		const latest = this.#buttons.at(-1);
		if (latest) this.#select(latest);
		const scroller = this.querySelector<HTMLElement>("[data-heat-scroll]");
		if (scroller)
			requestAnimationFrame(() => {
				scroller.scrollLeft = scroller.scrollWidth;
			});
	}
}
if (!customElements.get("github-contributions"))
	customElements.define("github-contributions", ContributionCalendar);
