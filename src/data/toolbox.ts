export const toolboxGroups = [
	{
		id: "ai",
		label: "AI 与编程",
		icon: "material-symbols:smart-toy-outline-rounded",
	},
	{ id: "dev", label: "开发与写作", icon: "material-symbols:code-rounded" },
	{
		id: "nas",
		label: "NAS 与网络",
		icon: "material-symbols:dns-outline-rounded",
	},
	{
		id: "windows",
		label: "Windows 实用",
		icon: "material-symbols:desktop-windows-outline-rounded",
	},
] as const;

type Group = (typeof toolboxGroups)[number]["id"];
export type Tool = {
	name: string;
	group: Group;
	description: string;
	href: string;
	icon: string | { provider: "lobe"; name: string };
	tags: string[];
};
export const toolboxConfig = { enabled: true };
export const toolbox: Tool[] = [];
