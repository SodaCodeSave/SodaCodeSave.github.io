import translations from "@/data/toolbox-translations.json";
import { type Locale, localeFromPath } from "@/utils/locales";

type Dictionary = Record<string, Record<string, string>>;
const dictionaries: Dictionary = translations;

// Wrap public tool UI copy in t("原文") so the deployment can extract it.
// Never pass form inputs, pasted text or arbitrary user content to the generator.
export function toolboxText(locale: Locale) {
	return (source: string, values: Record<string, string | number> = {}) => {
		const dictionary = dictionaries[locale];
		const translated =
			dictionary && Object.hasOwn(dictionary, source)
				? dictionary[source]
				: source;
		return translated.replace(/\{([A-Za-z][A-Za-z0-9_]*)\}/g, (match, key) =>
			Object.hasOwn(values, key) ? String(values[key]) : match,
		);
	};
}

export function runtimeToolText(
	source: string,
	values?: Record<string, string | number>,
) {
	return toolboxText(localeFromPath(location.pathname))(source, values);
}

export function toolboxTranslationComplete(locale: Locale) {
	return locale === "zh-cn" || dictionaries[locale]?.__complete === "yes";
}
