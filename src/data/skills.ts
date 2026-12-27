export const skills = [
	{
		id: "folder11-icons",
		name: "Folder11 Icons",
		description:
			"为 Windows 11 风格的 Folder11 项目制作应用文件夹图标，让 Codex 从查重、选标到 SVG 制作和小尺寸检查遵循同一套规则。",
		updated: "2026-12-27",
		tags: ["Codex", "SVG", "Folder11"],
		skill: "/downloads/skills/folder11-icons/SKILL.md",
		archive: "/downloads/skills/folder11-icons.zip",
		installUrl:
			"https://github.com/SodaCodeSave/SodaCodeSave.github.io/tree/main/public/downloads/skills/folder11-icons",
		source: "/downloads/skills/folder11-icons/scripts/generate.mjs",
		upstream: "https://github.com/icon11-community/Folder11",
		preview: ["demo", "demo-1", "demo-2"].map(
			(name) => `/images/skills/folder11/${name}.svg`,
		),
		features: [
			"查重、选择简洁标志，按视觉重量统一大小，并检查 32px 可读性。",
			"原色、品牌色与 Windows 黄；多色品牌支持弥散光，游戏只保留品牌版。",
			"包含 SVG 生成器与无品牌示例，按 Skill 规则完成小图标和最终预览。",
		],
	},
] as const;
