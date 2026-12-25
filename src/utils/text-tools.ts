export const maxTextLength = 1_000_000;

export function textStatistics(value: string) {
	const characters = Array.from(value).length;
	const whitespace = Array.from(value.matchAll(/\s/gu)).length;
	return {
		chinese: Array.from(value.matchAll(/\p{Script=Han}/gu)).length,
		english: Array.from(
			value.matchAll(
				/\p{Script=Latin}[\p{Script=Latin}\p{M}]*(?:['’-]\p{Script=Latin}[\p{Script=Latin}\p{M}]*)*/gu,
			),
		).length,
		characters,
		nonWhitespace: characters - whitespace,
		whitespace,
		lines: value ? value.split(/\r\n|\r|\n/u).length : 0,
		paragraphs: value.trim()
			? value
					.trim()
					.replace(/\r\n?/gu, "\n")
					.split(/\n(?:[^\S\n]*\n)+/u).length
			: 0,
		bytes: new TextEncoder().encode(value).length,
	};
}

export type TextMatch = { start: number; end: number };

export function findText(value: string, query: string, matchCase: boolean) {
	if (!query) return [];
	const literal = query.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
	return Array.from(
		value.matchAll(new RegExp(literal, matchCase ? "gu" : "giu")),
		(match): TextMatch => ({
			start: match.index,
			end: match.index + match[0].length,
		}),
	);
}

export function replaceMatches(
	value: string,
	matches: TextMatch[],
	replacement: string,
) {
	let end = 0;
	const chunks: string[] = [];
	for (const match of matches) {
		chunks.push(value.slice(end, match.start), replacement);
		end = match.end;
	}
	chunks.push(value.slice(end));
	return chunks.join("");
}
