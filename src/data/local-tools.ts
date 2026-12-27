// Register new built-in tools here. Keep public UI strings in Chinese;
// wrap new component labels in t(...) using toolboxText/runtimeToolText.
// CI extracts this registry and src/components/toolbox/ automatically.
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
	{
		id: "word-count",
		name: "字数统计",
		icon: "material-symbols:format-list-numbered-rounded",
		description: "实时统计中文字数、英文单词、字符、空白、行数与字节数。",
		tags: ["写作", "文本", "统计"],
	},
	{
		id: "text-editor",
		name: "简易文本编辑器",
		icon: "material-symbols:edit-document-outline-rounded",
		description: "编辑及预览 Markdown，支持查找替换、导入和下载文本。",
		tags: ["写作", "Markdown", "编辑器", "查找替换"],
	},
] as const;
export type LocalToolId = (typeof localTools)[number]["id"];

export type ConverterToolId = Exclude<
	LocalToolId,
	"word-count" | "text-editor"
>;
