# 碎碎念、工具箱、文章时效与评论

## 写碎碎念
原有 Pages CMS 配置新增「碎碎念」，填日期，正文 Markdown（可直接写两句），选择可选标题、标签、封面，准备好发布时关闭草稿。配图可上传至「文章图片」，在正文使用 `![描述](/uploads/文件名.png)`，或直接选配图。草稿不构建到站点，未添加任何示例文章；Pages CMS 保存会提交到公开仓库，草稿文件与已上传图片本身仍可公开读取；隐私素材请先保存在自己的私人空间。

`src/content/notes/` 是独立集合；草稿在本站的任何环境均不展示，按日期倒序，草稿默认开启。文件名默认以日期和时分秒产生，可在创建时调整。

## 工具箱
`src/data/toolbox.ts` 的 `toolboxConfig.enabled` 默认是 `false`，工具列表为空，站点不生成工具箱路由、导航或搜索索引。准备好真实收藏后，在 `toolbox` 数组添加条目并改为 `true`；工具图标支持 Iconify 字符串，或 `{ provider: "lobe", name: "DeepSeek-color" }` 格式的 LobeIcon，使用与原有 Markdown 指令相同的 SVG 来源，自动将图标文件名规范为小写（兼容旧文章大小写混用）。缺图时回退通用图标。搜索和类别筛选均在本地完成。

工具箱还内置 Base64、兽语、URL、JSON、时间戳、UUID 六个网页工具，全部浏览器内转换，无 API 或输入上传。关闭工具箱后，目录及六个工具路由均不生成。兽语按 [beast_sdk](https://github.com/SycAlright/beast_sdk) 的公开示例与四字符 UTF-16 规则独立实现。顶栏隐藏归档和价格速查，快捷入口仍保留原链接。运行 `node --experimental-strip-types --test scripts/local-tools.test.mjs`（Node 22+）可测试六个工具的核心转换。

## 时效标记
Pages CMS 的「时效状态」「最近核验日期」「适用版本或环境」「更新记录」都可留空。只有确认后才填核验日期（YYYY-MM-DD），没有设置状态则不自动预测。更新记录一行一条。老文章不会按时间自动变成失效。

## Giscus 评论（已完成仓库配置）
无需部署额外后端。当前仓库已开启 Discussions，并安装 Giscus App。官方配置器确认仓库满足条件，配置已写入 `src/data/comments.ts`。部署后文章评论区可用。如迁移至其他仓库，可按以下步骤配置：

1. 在 GitHub 博客仓库 Settings → General → Features 开启 Discussions（公开仓库）。
2. 从 https://github.com/apps/giscus 安装 Giscus，仅授权这个博客仓库。
3. 到 https://giscus.app/ 填写仓库，用 pathname / strict matching、reactions、简体中文，选择专用 Announcements 类型分类。
4. 将该页面生成的 repo、repo-id、category、category-id 填进 `src/data/comments.ts`，最后改 `enabled: true`。重新构建部署。
5. 评论在靠近评论区时加载；访客通过 GitHub 登录后留言、点赞；主题跟随站点，导航时重新关联当前文章。首次留言前不主动创建 GitHub Discussion；可在 GitHub 管理留言。

若开启信息不足或禁用，页面显示「评论尚未开放」；网络不可用时提供重试和 GitHub Discussions 入口。未发布测试留言、点赞或测试讨论。

### 2026-12-25 时效核验来源
免费 AI 汇总在同日二次更新；各平台当前免费规则及活动链接直接列于文章对应段落。历史活动与未能核实的账号专属额度分别标记，不作为当前普遍权益。
- [TRAE 套餐与计费](https://docs.trae.cn/ide_plans-and-billing)：免费积分及有效期。
- [WorkBuddy 国内定价](https://www.workbuddy.cn/docs/workbuddy/Pricing)：同账号共享、体验版月度积分、CLI 档位。
- [OpenCode 模型列表](https://opencode.ai/docs/console/models/)：部分限免模型仍在文档中，未全部实测。
- [CodeBuddy ACP](https://www.codebuddy.ai/docs/zh/cli/acp)、[T3 Code ACP](https://t3.codes/docs/providers-acp)：对应的命令和本地配置方式。
- [Greasy Fork 607255 公开元数据](https://api.greasyfork.org/scripts/607255.json)、文章原脚本 URL、[Tampermonkey](https://tampermonkey.net/)：链接和版本、源码接口字段。未执行下载脚本或真实模型请求。


## 静默随笔（负能量）

将一篇 Markdown 文章的 frontmatter 设置为 `category: 负能量`（保留正常的标题、日期、正文与 `draft: false`）。这类文章只通过静默随笔入口浏览，不进入普通文章列表、归档、标签/分类统计、站内搜索、RSS、Sitemap、相关文章或 AI 翻译任务。Fuwari 与 Beta 页脚点击署名可开启或关闭入口，同一浏览器会记住开关。

这是弱化曝光的界面开关，不是隐私或访问控制：仓库与静态页面仍可被直接访问、保存或复制；不要将需要保密的内容提交到公开仓库。已有翻译文件和缓存不会被擅自删除，但静默分类的原文不会再生成或展示译文。
