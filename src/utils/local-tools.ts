import type { ConverterToolId } from "../data/local-tools";

export const beastAlphabet = "嗷呜啊~";

function alphabetFrom(value: string): string[] {
	const chars = Array.from(value);
	if (
		chars.length !== 4 ||
		new Set(chars).size !== 4 ||
		chars.some((c) => /\s|^[\uD800-\uDFFF]$/u.test(c))
	) {
		throw new Error("字典必须为 4 个不同的非空白字符。");
	}
	return chars;
}

export function beastEncode(input: string, alphabet = beastAlphabet) {
	const chars = alphabetFrom(alphabet);
	const output: string[] = [];
	let position = 0;
	// The public beast_sdk convention uses UTF-16 code units, not Unicode code points.
	for (let i = 0; i < input.length; i++) {
		const code = input.charCodeAt(i);
		for (const shift of [12, 8, 4, 0]) {
			const value = (((code >> shift) & 15) + position++) & 15;
			output.push(chars[value >> 2], chars[value & 3]);
		}
	}
	return output.join("");
}

export function beastDecode(input: string, alphabet = beastAlphabet) {
	const chars = alphabetFrom(alphabet);
	const encoded = Array.from(input.replace(/\s/g, ""));
	if (encoded.length % 8 !== 0)
		throw new Error("兽语长度无效，每个 UTF-16 单元应为 8 个字典字符。");
	const output: string[] = [];
	let code = 0;
	for (let i = 0; i < encoded.length; i += 2) {
		const a = chars.indexOf(encoded[i]);
		const b = chars.indexOf(encoded[i + 1]);
		if (a < 0 || b < 0) throw new Error("兽语含有不属于当前字典的字符。");
		code = (code << 4) | ((a * 4 + b - i / 2) & 15);
		if (i % 8 === 6) {
			output.push(String.fromCharCode(code));
			code = 0;
		}
	}
	return output.join("");
}

export function base64Encode(input: string, safe = false) {
	const bytes = new TextEncoder().encode(input);
	let binary = "";
	for (let i = 0; i < bytes.length; i += 4096)
		binary += String.fromCharCode(...bytes.subarray(i, i + 4096));
	const encoded = btoa(binary);
	return safe
		? encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
		: encoded;
}

export function base64Decode(input: string, safe = false) {
	const clean = input.replace(/[\t\n\r\f ]/g, "");
	if (!(safe ? /^[A-Za-z0-9_-]*={0,2}$/ : /^[A-Za-z0-9+/]*={0,2}$/).test(clean))
		throw new Error("Base64 字符无效，请检查格式选项。");
	const normalized = clean.replace(/-/g, "+").replace(/_/g, "/");
	const data = normalized.replace(/=+$/, "");
	if (
		data.length % 4 === 1 ||
		(normalized.includes("=") && normalized.length % 4 !== 0)
	)
		throw new Error("Base64 长度或补位无效。");
	let binary: string;
	try {
		binary = atob(data.padEnd(Math.ceil(data.length / 4) * 4, "="));
	} catch {
		throw new Error("Base64 数据无效。");
	}
	if (btoa(binary).replace(/=+$/, "") !== data)
		throw new Error("Base64 补位不规范。");
	try {
		return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
			Uint8Array.from(binary, (c) => c.charCodeAt(0)),
		);
	} catch {
		throw new Error("该 Base64 不是有效 UTF-8 文本。");
	}
}

function parseDate(input: string, zone: string) {
	const match =
		/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(
			input.trim(),
		);
	if (!match) throw new Error("请输入 YYYY-MM-DD HH:mm:ss（可省略秒）。");
	const [, y, m, d, h, min, sec = "0", frac = "0"] = match;
	const date = new Date(0);
	date.setUTCFullYear(+y, +m - 1, +d);
	date.setUTCHours(+h, +min, +sec, +frac.padEnd(3, "0"));
	if (
		date.getUTCFullYear() !== +y ||
		date.getUTCMonth() !== +m - 1 ||
		date.getUTCDate() !== +d ||
		date.getUTCHours() !== +h ||
		date.getUTCMinutes() !== +min ||
		date.getUTCSeconds() !== +sec
	)
		throw new Error("日期或时间无效。");
	return date.getTime() - (zone === "beijing" ? 8 * 3600000 : 0);
}

export function timestampConvert(
	input: string,
	mode: string,
	unit: string,
	zone: string,
) {
	let ms: number;
	if (mode === "decode") {
		const value = input.trim();
		if (!/^-?\d+(?:\.\d+)?$/.test(value))
			throw new Error("请输入有效的 Unix 时间戳。");
		const negative = value.startsWith("-");
		const [whole, fraction = ""] = value.replace(/^-/, "").split(".");
		const digits = unit === "seconds" ? 3 : 0;
		if (/[^0]/.test(fraction.slice(digits)))
			throw new Error("时间戳需要精确到毫秒。");
		const magnitude =
			BigInt(whole) * (unit === "seconds" ? 1000n : 1n) +
			BigInt(fraction.slice(0, digits).padEnd(digits, "0") || "0");
		ms = Number(negative ? -magnitude : magnitude);
	} else {
		ms = parseDate(input, zone);
	}
	if (!Number.isSafeInteger(ms)) throw new Error("时间戳需要精确到毫秒。");
	const utc = new Date(ms);
	const china = new Date(ms + 8 * 3600000);
	if (!Number.isFinite(utc.getTime()) || !Number.isFinite(china.getTime()))
		throw new Error("时间超出可转换范围。");
	const beijing = china.toISOString().replace("T", " ").replace("Z", " +08:00");
	return `Unix 秒：${ms / 1000}\nUnix 毫秒：${ms}\n北京时间：${beijing}\nUTC：${utc.toISOString()}`;
}

// Validate with the native parser, then format tokens rather than re-serializing
// numbers/strings (preserving large integers and duplicate keys).
export function formatJson(input: string, indent: string) {
	JSON.parse(input);
	const tokens =
		input.match(/"(?:\\.|[^"\\])*"|[^\s{}[\],:]+|[{}[\],:]/gu) ?? [];
	if (!indent) return tokens.join("");
	let depth = 0;
	let output = "";
	const line = () => `\n${indent.repeat(depth)}`;
	for (let i = 0; i < tokens.length; i++) {
		const token = tokens[i];
		const prev = tokens[i - 1];
		const next = tokens[i + 1];
		if (token === "{" || token === "[") {
			output += token;
			depth++;
			if (depth > 256) throw new Error("JSON 嵌套过深。");
			if (next !== "}" && next !== "]") output += line();
		} else if (token === "}" || token === "]") {
			depth--;
			if (prev !== "{" && prev !== "[") output += line();
			output += token;
		} else if (token === ",") output += token + line();
		else if (token === ":") output += ": ";
		else output += token;
		if (output.length > 5000000)
			throw new Error("格式化结果过长，请分段处理。");
	}
	return output;
}

export function runLocalTool(
	id: ConverterToolId,
	input: string,
	mode: string,
	option: string,
	zone: string,
): string {
	if (input.length > 1000000)
		throw new Error("输入太长，请分段处理（最多 100 万个 UTF-16 单元）。");
	switch (id) {
		case "base64":
			return mode === "decode"
				? base64Decode(input, option === "safe")
				: base64Encode(input, option === "safe");
		case "beast":
			return mode === "decode"
				? beastDecode(input, option)
				: beastEncode(input, option);
		case "url":
			return mode === "decode"
				? decodeURIComponent(input)
				: encodeURIComponent(input);
		case "json":
			return formatJson(
				input,
				mode === "decode" ? "" : " ".repeat(Number(option)),
			);
		case "timestamp":
			return timestampConvert(input, mode, option, zone);
		case "uuid": {
			if (!/^\d+$/.test(input) || +input < 1 || +input > 100)
				throw new Error("请输入 1–100 的生成数量。");
			return Array.from({ length: +input }, () => crypto.randomUUID()).join(
				"\n",
			);
		}
	}
}
