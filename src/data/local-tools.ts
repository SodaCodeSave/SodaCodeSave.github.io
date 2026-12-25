export const localTools = [
	{
		id: "base64",
		name: "Base64 编解码",
		icon: "material-symbols:code-rounded",
		description: "文本与 Base64 互转，支持中文、Emoji 和 URL-safe 格式。",
		tags: ["编码", "UTF-8"],
	},
	{
		id: "beast",
		name: "兽语翻译器",
		icon: "material-symbols:pets-rounded",
		description: "把人话变成嗷呜啊~，也能还原；支持自定义字典。",
		tags: ["趣味", "编码"],
	},
	{
		id: "url",
		name: "URL 编解码",
		icon: "material-symbols:link-rounded",
		description: "处理 URL 参数里的空格、中文与特殊符号。",
		tags: ["网络", "编码"],
	},
	{
		id: "json",
		name: "JSON 格式化",
		icon: "material-symbols:data-object-rounded",
		description: "快速美化、压缩 JSON，并检查语法错误。",
		tags: ["开发", "格式化"],
	},
	{
		id: "timestamp",
		name: "时间戳转换",
		icon: "material-symbols:schedule-outline-rounded",
		description: "在 Unix 秒、毫秒、北京时间和 UTC 之间转换。",
		tags: ["日期", "开发"],
	},
	{
		id: "uuid",
		name: "UUID 生成器",
		icon: "material-symbols:fingerprint-rounded",
		description: "使用浏览器加密随机数，一次生成多个 UUID v4。",
		tags: ["开发", "标识符"],
	},
] as const;
export type LocalToolId = (typeof localTools)[number]["id"];
