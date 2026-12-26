<script lang="ts">
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import { url } from "@utils/url-utils.ts";
import { onMount } from "svelte";
import type { SearchResult } from "@/global";
import { navbarIcons } from "./navbar-icons";

let keywordDesktop = "";
let keywordMobile = "";
let result: SearchResult[] = [];
let searchVersion = 0;
let pagefindLoaded = false;
let initialized = false;

const fakeResult: SearchResult[] = [
	{
		url: url("/"),
		meta: {
			title: "This Is a Fake Search Result",
		},
		excerpt:
			"Because the search cannot work in the <mark>dev</mark> environment.",
	},
	{
		url: url("/"),
		meta: {
			title: "If You Want to Test the Search",
		},
		excerpt: "Try running <mark>npm build && npm preview</mark> instead.",
	},
];

const togglePanel = () => {
	const panel = document.getElementById("search-panel");
	if (!panel) return;
	if (panel.classList.toggle("float-panel-closed")) {
		searchVersion++;
	} else {
		const input = document.querySelector<HTMLInputElement>(
			"#search-bar-inside input",
		);
		input?.focus();
		// A newly visible panel can still be mid-transition on this frame.
		if (document.activeElement !== input) {
			requestAnimationFrame(() => {
				if (!panel.classList.contains("float-panel-closed")) input?.focus();
			});
		}
	}
};

const closePanel = () => {
	searchVersion++;
	document.getElementById("search-panel")?.classList.add("float-panel-closed");
	keywordDesktop = "";
	keywordMobile = "";
	result = [];
	(document.activeElement as HTMLElement | null)?.blur();
};

const setPanelVisibility = (show: boolean, isDesktop: boolean): void => {
	const panel = document.getElementById("search-panel");
	if (!panel || !isDesktop) return;

	if (show) {
		panel.classList.remove("float-panel-closed");
	} else {
		panel.classList.add("float-panel-closed");
	}
};

const search = async (
	rawKeyword: string,
	isDesktop: boolean,
): Promise<void> => {
	const version = ++searchVersion;
	const keyword = rawKeyword.trim();
	if (!keyword) {
		setPanelVisibility(false, isDesktop);
		result = [];
		return;
	}

	if (!initialized) {
		return;
	}

	try {
		let searchResults: SearchResult[] = [];

		if (import.meta.env.PROD && pagefindLoaded && window.pagefind) {
			const response = await window.pagefind.search(keyword);
			searchResults = await Promise.all(
				response.results.map((item) => item.data()),
			);
		} else if (import.meta.env.DEV) {
			searchResults = fakeResult;
		} else {
			searchResults = [];
			console.error("Pagefind is not available in production environment.");
		}

		if (version !== searchVersion) return;
		result = searchResults;
		// A result arriving after focus left the search must not reopen its panel.
		const desktopFocused = document
			.getElementById("search-bar")
			?.contains(document.activeElement);
		setPanelVisibility(result.length > 0 && !!desktopFocused, isDesktop);
	} catch (error) {
		if (version !== searchVersion) return;
		console.error("Search error:", error);
		result = [];
		setPanelVisibility(false, isDesktop);
	}
};

onMount(() => {
	const initializeSearch = () => {
		initialized = true;
		pagefindLoaded =
			typeof window !== "undefined" &&
			!!window.pagefind &&
			typeof window.pagefind.search === "function";
		console.log("Pagefind status on init:", pagefindLoaded);
		if (keywordDesktop) search(keywordDesktop, true);
		if (keywordMobile) search(keywordMobile, false);
	};

	if (import.meta.env.DEV) {
		console.log(
			"Pagefind is not available in development mode. Using mock data.",
		);
		initializeSearch();
	} else {
		document.addEventListener("pagefindready", () => {
			console.log("Pagefind ready event received.");
			initializeSearch();
		});
		document.addEventListener("pagefindloaderror", () => {
			console.warn(
				"Pagefind load error event received. Search functionality will be limited.",
			);
			initializeSearch(); // Initialize with pagefindLoaded as false
		});

		// Fallback in case events are not caught or pagefind is already loaded by the time this script runs
		setTimeout(() => {
			if (!initialized) {
				console.log("Fallback: Initializing search after timeout.");
				initializeSearch();
			}
		}, 2000); // Adjust timeout as needed
	}
});

function dismissOnEscape(event: KeyboardEvent) {
	if (event.key !== "Escape" || event.defaultPrevented) return;
	const panel = document.getElementById("search-panel");
	if (!panel || panel.classList.contains("float-panel-closed")) return;
	event.preventDefault();
	searchVersion++;
	keywordDesktop = "";
	keywordMobile = "";
	result = [];
	panel.classList.add("float-panel-closed");
	if (panel.contains(document.activeElement)) {
		const mobile = document.getElementById("search-switch");
		if (mobile?.getClientRects().length) mobile.focus();
		else document.querySelector<HTMLInputElement>("#search-bar input")?.focus();
	}
}
</script>

<svelte:window on:keydown={dismissOnEscape} />

<!-- search bar for desktop view -->
<div id="search-bar" class="hidden lg:flex transition-all items-center h-11 mr-2 rounded-lg
      bg-black/[0.04] hover:bg-black/[0.06] focus-within:bg-black/[0.06]
      dark:bg-white/5 dark:hover:bg-white/10 dark:focus-within:bg-white/10
">
    <Icon icon={navbarIcons.search} class="absolute text-[1.25rem] pointer-events-none ml-3 transition my-auto text-black/30 dark:text-white/30"></Icon>
    <input placeholder="{i18n(I18nKey.search)}" bind:value={keywordDesktop} on:input={(event) => search(event.currentTarget.value, true)} on:focus={() => search(keywordDesktop, true)}
           class="transition-all pl-10 text-sm bg-transparent outline-0
         h-full w-40 active:w-60 focus:w-60 text-black/50 dark:text-white/50"
    >
</div>

<!-- toggle btn for phone/tablet view -->
<button on:click={togglePanel} aria-label="Search Panel" id="search-switch"
        class="btn-plain scale-animation lg:!hidden rounded-lg w-11 h-11 active:scale-90">
    <Icon icon={navbarIcons.search} class="text-[1.25rem]"></Icon>
</button>

<!-- search panel -->
<div id="search-panel" class="float-panel float-panel-closed search-panel absolute md:w-[30rem]
top-20 left-4 md:left-[unset] right-4 shadow-2xl rounded-2xl p-2">

    <!-- search bar inside panel for phone/tablet -->
    <div id="search-bar-inside" class="flex relative lg:hidden transition-all items-center h-11 rounded-xl
      bg-black/[0.04] hover:bg-black/[0.06] focus-within:bg-black/[0.06]
      dark:bg-white/5 dark:hover:bg-white/10 dark:focus-within:bg-white/10
  ">
        <Icon icon={navbarIcons.search} class="absolute text-[1.25rem] pointer-events-none ml-3 transition my-auto text-black/30 dark:text-white/30"></Icon>
        <input placeholder={i18n(I18nKey.search)} bind:value={keywordMobile} on:input={(event) => search(event.currentTarget.value, false)}
               class="pl-10 absolute inset-0 text-sm bg-transparent outline-0
               text-black/50 dark:text-white/50"
        >
    </div>

    <!-- search results -->
    {#each result as item}
        <a href={item.url} on:click={closePanel}
           class="transition first-of-type:mt-2 lg:first-of-type:mt-0 group block
       rounded-xl text-lg px-3 py-2 hover:bg-[var(--btn-plain-bg-hover)] active:bg-[var(--btn-plain-bg-active)]">
            <div class="transition text-90 inline-flex font-bold group-hover:text-[var(--primary)]">
                {item.meta.title}<Icon icon={navbarIcons.chevron} class="transition text-[0.75rem] translate-x-1 my-auto text-[var(--primary)]"></Icon>
            </div>
            <div class="transition text-sm text-50">
                {@html item.excerpt}
            </div>
        </a>
    {/each}
</div>

<style>
  input:focus {
    outline: 0;
  }
  /* Visibility inherited by the animated search wrapper may lag by 150ms.
     The actual input must become focusable in the opening click. */
  #search-panel:not(.float-panel-closed) #search-bar-inside input {
    visibility: visible;
  }
  .search-panel {
    max-height: calc(100vh - 100px);
    max-height: calc(100dvh - 100px);
    overscroll-behavior: contain;
    transition-property: opacity, transform, background-color;
    overflow-y: auto;
  }
</style>
