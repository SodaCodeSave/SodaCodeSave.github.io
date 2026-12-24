import type { ImageMetadata } from "astro";
import anonbuddyIcon from "../assets/images/projects/anonbuddy.png";
import biliReadLogo from "../assets/images/projects/biliread-logo.webp";
import maaLogo from "../assets/images/projects/maa-logo.webp";
import nenochatIcon from "../assets/images/projects/nenochat-app-icon.png";
import nenochatLogo from "../assets/images/projects/nenochat-logo.svg";
import qrmaiIcon from "../assets/images/projects/qrmai.png";
import radarLogo from "../assets/images/projects/radar-logo.svg";
import winPlayerLogo from "../assets/images/projects/winplayer-logo.png";
import winPlayerPreview from "../assets/images/projects/winplayer-preview.webp";

export const projectGroups = [
	{ id: "ai", title: "AI 与开发工具" },
	{ id: "utilities", title: "实用软件" },
	{ id: "plugins", title: "插件与主题" },
	{ id: "history", title: "历史项目" },
] as const;

export type Project = {
	id: string;
	name: string;
	repo: string;
	owner?: string;
	forkOf?: string;
	group: (typeof projectGroups)[number]["id"];
	description: string;
	status:
		| "活跃开发"
		| "定期更新"
		| "按需维护"
		| "共同开发"
		| "暂时搁置"
		| "已归档";
	tags: string[];
	icon: string;
	brandIcon?: { src: ImageMetadata; alt: string; source: string };
	media?: {
		src: ImageMetadata;
		alt: string;
		kind: "logo" | "screenshot";
		source: string;
	};
	action?: {
		label: string;
		url: string;
	};
};

// 仅收录作者长期开发、共同维护或本人历史维护的公开项目；不列普通贡献的 Fork。
// 组织项目指向上游正式仓库，Star 从对应 GitHub 仓库实时读取。
// 状态表示当前维护节奏，不由仓库活跃度或发布日期自动推断。
export const projects: Project[] = [
	{
		id: "nenochat",
		name: "NenoChat",
		repo: "NenoChat",
		group: "ai",
		description:
			"自托管 AI 角色扮演与社交客户端，让 AI 角色成为联系人，一起聊天、发动态，走进 NenoWorld。",
		status: "活跃开发",
		tags: ["AI 角色", "自托管", "Windows / Android"],
		icon: "fa6-solid:comments",
		brandIcon: {
			src: nenochatIcon,
			alt: "NenoChat 官方应用图标",
			source:
				"https://github.com/SodaCodeSave/NenoChat/blob/master/apps/desktop/src-tauri/icons/128x128.png",
		},
		media: {
			src: nenochatLogo,
			alt: "NenoChat 的项目标志",
			kind: "logo",
			source:
				"https://github.com/SodaCodeSave/NenoChat/blob/master/apps/desktop/src/assets/nenochat-logo.svg",
		},
		action: {
			label: "下载最新版",
			url: "https://github.com/SodaCodeSave/NenoChat/releases/latest",
		},
	},
	{
		id: "llm-price-radar",
		name: "国模价格速查",
		repo: "llm-price-radar",
		group: "ai",
		description:
			"查模型 API 价格、缓存价格、套餐权益与模型排行，在不同服务商之间轻松比价。",
		status: "定期更新",
		tags: ["模型价格", "模型排行", "在线工具"],
		icon: "fa6-solid:chart-simple",
		brandIcon: {
			src: radarLogo,
			alt: "国模价格速查网站图标",
			source:
				"https://github.com/SodaCodeSave/llm-price-radar/blob/main/public/favicon.svg",
		},
		action: {
			label: "在线体验",
			url: "/llm-price-radar/",
		},
	},
	{
		id: "ia2wiki",
		name: "IA2Wiki",
		repo: "IA2Wiki",
		group: "ai",
		description:
			"将 Minecraft ItemsAdder 资源包中的物品、配方和纹理整理成 Wiki，并支持 AI 起草物品介绍。",
		status: "按需维护",
		tags: ["Minecraft", "Python", "AI 文案"],
		icon: "fa6-solid:book-open",
	},
	{
		id: "qrmai",
		name: "QRmai",
		repo: "QRmai",
		group: "utilities",
		description:
			"舞萌 DX 与中二节奏的二维码服务，让只支持基础联网功能的设备也可以获取自己的玩家登录码。",
		status: "按需维护",
		tags: ["街机游戏", "二维码", "Windows"],
		icon: "fa6-solid:qrcode",
		media: {
			src: qrmaiIcon,
			alt: "QRmai 项目标志",
			kind: "logo",
			source: "https://github.com/SodaCodeSave/QRmai/blob/main/icon.png",
		},
		action: {
			label: "下载",
			url: "https://github.com/SodaCodeSave/QRmai/releases/latest",
		},
	},
	{
		id: "winplayer",
		name: "WinPlayer",
		owner: "WinPlayer-dev",
		repo: "WinPlayer",
		group: "utilities",
		description:
			"多平台音乐播放器，采用 WinUI 设计、Tauri 2 框架及插件化播放源，支持主题、歌单和原生播放。",
		status: "共同开发",
		tags: ["音乐播放器", "Tauri", "Windows / Android"],
		icon: "fa6-solid:music",
		brandIcon: {
			src: winPlayerLogo,
			alt: "WinPlayer 官方应用图标",
			source:
				"https://github.com/WinPlayer-dev/WinPlayer/blob/main/src-tauri/icons/128x128.png",
		},
		media: {
			src: winPlayerPreview,
			alt: "WinPlayer 的公开歌单界面截图",
			kind: "screenshot",
			source:
				"https://github.com/WinPlayer-dev/WinPlayer/blob/main/docs/imgs/PixPin_2026-10-20_19-26-38.png",
		},
		action: {
			label: "下载最新版",
			url: "https://github.com/WinPlayer-dev/WinPlayer/releases/latest",
		},
	},
	{
		id: "maa-stella-sora",
		name: "MaaStellaSora（星塔助手）",
		owner: "MaaStellaSora",
		repo: "MaaStellaSora",
		group: "utilities",
		description:
			"基于 MaaFramework 的《星塔旅人》自动化助手，提供自动签到、清理日常和指定关卡等功能。",
		status: "共同开发",
		tags: ["MaaFramework", "星塔旅人", "游戏助手"],
		icon: "fa6-solid:gamepad",
		media: {
			src: maaLogo,
			alt: "MaaStellaSora 项目标志",
			kind: "logo",
			source:
				"https://github.com/MaaStellaSora/MaaStellaSora/blob/main/assets/logo.png",
		},
		action: {
			label: "下载",
			url: "https://github.com/MaaStellaSora/MaaStellaSora/releases/latest",
		},
	},
	{
		id: "anonbuddy-skin",
		name: "AnonBuddy Skin",
		repo: "anonbuddy-skin",
		forkOf: "2939332182/anonbuddy-skin",
		group: "plugins",
		description: "WorkBuddy 的外观自定义插件，提供换肤、壁纸、精简界面等功能。",
		status: "活跃开发",
		tags: ["WorkBuddy", "换肤", "桌面美化"],
		icon: "fa6-solid:palette",
		media: {
			src: anonbuddyIcon,
			alt: "AnonBuddy Skin 项目标志",
			kind: "logo",
			source:
				"https://github.com/SodaCodeSave/anonbuddy-skin/blob/main/docs/images/icon.png",
		},
	},

	{
		id: "serpent-image-dedup",
		name: "Serpent 图片去重",
		repo: "Serpent-Plugin-ImageDeduplicator",
		group: "plugins",
		description:
			"为 Serpent 素材库提供完全相同图片与相似图片检测，并在移动到回收站前预览确认。",
		status: "按需维护",
		tags: ["Serpent", "图片管理", "去重"],
		icon: "fa6-solid:images",
		action: {
			label: "下载插件",
			url: "https://github.com/SodaCodeSave/Serpent-Plugin-ImageDeduplicator/releases/latest",
		},
	},
	{
		id: "serpent-trim",
		name: "Serpent 边缘裁剪",
		repo: "Serpent-Plugin-TrimBorders",
		group: "plugins",
		description:
			"自动识别图片四周的透明边或白边，支持批量对比预览，再选择需要裁剪的图片。",
		status: "按需维护",
		tags: ["Serpent", "图片管理", "裁剪"],
		icon: "fa6-solid:crop-simple",
		action: {
			label: "下载插件",
			url: "https://github.com/SodaCodeSave/Serpent-Plugin-TrimBorders/releases/latest",
		},
	},
	{
		id: "maibot-birthday",
		name: "生日快乐，麦麦",
		repo: "MaiBot-Birthday-Plugin",
		group: "plugins",
		description:
			"让麦麦记得生日、公历与农历节日，也能记住为其他人自定义的生日和纪念日。",
		status: "活跃开发",
		tags: ["MaiBot", "生日", "节日"],
		icon: "fa6-solid:cake-candles",
	},
	{
		id: "biliread",
		name: "BiliRead",
		repo: "astrbot_plugin_biliread",
		group: "plugins",
		description:
			"AstrBot 的 B 站视频理解插件，可读取可用字幕生成摘要，让 AI 结合人设自然回复。",
		status: "暂时搁置",
		tags: ["AstrBot", "B 站", "AI 插件"],
		icon: "fa6-solid:robot",
		media: {
			src: biliReadLogo,
			alt: "BiliRead 项目标志",
			kind: "logo",
			source:
				"https://github.com/SodaCodeSave/astrbot_plugin_biliread/blob/master/logo.png",
		},
	},
	{
		id: "pan123",
		name: "Pan123",
		repo: "Pan123",
		group: "history",
		description: "123 云盘开放平台的非官方 Python 封装库，提供 Python 接口。",
		status: "已归档",
		tags: ["Python", "SDK", "123 云盘"],
		icon: "fa6-solid:cloud",
	},
];

// A proper app icon wins over a wordmark or screenshot in every card.
export function projectBrandIcon(project: Project) {
	return (
		project.brandIcon ??
		(project.media?.kind === "logo" && project.id !== "nenochat"
			? project.media
			: undefined)
	);
}
export const featuredProjects = projects.filter((project) =>
	["nenochat", "winplayer", "biliread"].includes(project.id),
);
