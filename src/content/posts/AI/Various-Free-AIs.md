---
title: 各种免费的 DeepSeek v4.1 Flash、GLM 5.3 Flash等国模汇总
published: 2026-11-26
updated: 2026-12-25
description: '汇总免费大模型 API 与 AI 编程、办公客户端：AMD Token Factory、七牛云 Conatus、TRAE、WorkBuddy、OpenCode、ZCode、百炼、火山方舟等平台的免费模型、每日及新人额度。'
tags: ['DeepSeek', 'AI']
image: './Various-Free-AIs.png'
coverBackground: '#ffffff'
coverAdaptive: true
category: 'AI'
draft: false
lang: 'zh_CN'
freshness: review
lastVerified: '2026-12-25'
applicableVersion: '截至 2026-12-25 的官方免费政策、模型名单和限时活动'
updateHistory: |
  2026-12-25 重新核对现有平台，更新千问办公、ZCode、OpenCode、WorkBuddy 等权益，新增免费 API 渠道；到期、旧记录和未确认活动集中归档。
  2026-12-24 整理各平台积分规则，标注限免活动及历史记录。
---

我懒得写长开头了，直接看内容吧！平时写代码、做点小工具，如果不想一上来就买会员，这些平台可以先试试。

**更新于 2026-12-25。** 这次把免费 API、客户端福利和新人额度分开了，过期的活动统一放到文章最后。下面的免费规则主要根据官方文档，各账号的实际额度看控制台就好。

## 先看几个比较值得试的

- **想接到自己的软件里：** AMD Token Factory、魔搭，以及还剩一周的七牛云 Conatus。
- **想免费写代码：** TRAE、WorkBuddy、OpenCode；刚注册 ZCode 也有 5 天体验额度。
- **想试不同国产模型：** 百炼、火山方舟、腾讯云 TokenHub 的新人额度。

注意区分 **0 元模型**（请求本身不计费，但有限流）和**赠送额度**（用完就没了）；客户端的免费权益也不一定能当作通用 API 用。

## Agent 软件

| 平台 | 免费内容 | 有效期 / 限制 | 使用方式 / 来源 |
| --- | --- | --- | --- |
| TRAE | 注册 1000 积分，每月 500，签到 50/天 | 注册、签到积分 31 天；月赠当月有效 | 客户端 · [计费文档](https://docs.trae.cn/ide_plans-and-billing) |
| WorkBuddy | 每月 500 积分、每天 100 积分；Hy4.1 Flash 限免 | 每日奖励领取后 1 个月有效；模型限免至 2027-01-31 | 客户端 · [国内定价](https://www.workbuddy.cn/docs/workbuddy/Pricing) |
| 千问办公 | 免费版注册 300、每月 100 积分；限量 0 元基础版另有 500 通用月度积分 | 基础版需符合桌面新用户活动资格 | 网页/客户端 · [价格页](https://qwenwork.cn/pricing?audience=individual&billing=monthly) |
| OpenCode | DeepSeek V4.1 Flash 1214 等指定模型 0 元 | 限时、客户端内使用 | 客户端 · [模型价格](https://opencode.ai/docs/console/models) |
| ZCode | 新人每日 800 万 Token | 连续 5 天；仅官方客户端 | 客户端 · [体验套餐](https://zcode.z.ai/cn/docs/configuration) |

### TRAE

TRAE 算是我用过最久的 AI IDE 了，以前完全免费但是需要排队，现在已经改成积分制。

按 [官方积分说明](https://docs.trae.cn/ide_plans-and-billing)，免费版每月登录可以领 500 积分，新注册送 1000 积分。客户端头像菜单里的每日签到还有 50 积分（限时福利）。同时，邀请合格的新用户时双方可以分别获得 500 积分，31 天有效。

这里的积分不等于固定 Token 数，选模型的时候可以参考 [内置模型列表](https://docs.trae.cn/ide_trae-built-in-models)。DeepSeek、GLM、Kimi、Seed、千问等都有对应的模型，具体哪些能在自己的档位里用，直接看模型选择器。

### WorkBuddy

WorkBuddy 是我最近用得比较多、个人感觉福利不错的 Agent。

国内体验版每月 **500 积分**。WorkBuddy 和 CodeBuddy CLI（现在属于 WorkBuddy Code）同账号权益互通，积分共享；CLI 是否可使用仍取决于档位，官方体验版不含 CLI 访问。

还有个小羊毛：12 月 25 日客户端确认，Buddy 加油站目前每天可领 **100 积分**，领取后一个月有效。:lobe{icon="Hunyuan-color"} **Hy4.1 Flash 目前也在限免中**，据 [IT之家转述 WorkBuddy 官方公众号](https://www.ithome.com/1/046/823.htm)，限免到 2027 年 1 月 31 日。

[国内定价及共享说明](https://www.workbuddy.cn/docs/workbuddy/Pricing) | [使用量查询](https://www.workbuddy.cn/docs/workbuddy/Usage)

### 千问办公

千问办公这个软件我用的很少，不过这个软件应该更偏向办公而不是代码。

目前 [个人套餐页面](https://qwenwork.cn/pricing?audience=individual&billing=monthly) 的免费版是注册 300、每月送 100 积分。另有面向新用户下载并使用桌面端的**限量 0 元基础版**，包含每月 500 通用积分和每月赠送 100 积分；标准模式可不限量使用，高峰期需要排队。之前记录的每月 600 并不是所有免费账号都能领。

### OpenCode

::github{repo="anomalyco/opencode"}

如果只是想白嫖新模型，OpenCode 的限免活动很值得看看。12 月 25 日的 [官方价格表](https://opencode.ai/docs/console/models) 上，以下模型的输入和输出价格都为 0：

- :lobe{icon="DeepSeek-color"} DeepSeek V4.1 Flash 1214 Free
- :lobe{icon="Hunyuan-color"} Hy4.1 flash Free
- :lobe{icon="XiaomiMiMo"} MiMo-V2.6-Flash Free
- :lobe{icon="Nvidia-color"} Nemotron 3.5 Lightning Free、Nemotron 3.5 Super VL Free
- :lobe{icon="OpenCode"} Flint 1.1 Free，以及 Big Pickle、Tidepool Alpha、Iceman、Muse Ember 1.1、Jev 1.13 等免费版本

选名字带 Free 的版本，不要选错收费版本。免费聊天模型仅限 OpenCode 客户端，部分限免模型可能会收集反馈来改进模型。

### ZCode

::github{repo="zai-org/ZCode"}

[官方体验套餐](https://zcode.z.ai/cn/docs/configuration)对新用户开放 5 天，每天分两份额度：

- :lobe{icon="ZAI"} GLM-5.4：300 万 Token。
- :lobe{icon="ZAI"} GLM-5.3-Flash：500 万 Token。

登录后在模型设置的 Start Plan 里查看。这份额度只适用于官方 ZCode 客户端，不能拿它接其他软件。以前的夜间、周末活动卡先不算在当前额度里。

## 免费 API（周期额度与 0 元模型）

| 平台 | 免费内容 | 有效期 / 限制 | 官方来源 |
| --- | --- | --- | --- |
| AMD Radeon Cloud | 共享推理 API 免费，多个国产模型 | 每天北京时间 0 点重置 pts；额度因账号而异 | [Token Factory](https://amd-aim.github.io/radeon-cloud-docs/zh-cn/guides/token-factory/) |
| 七牛云 Conatus | 实名用户每天 1 亿 Token | 截至 12 月 31 日 23:59；用完停 | [活动页面](https://www.qiniu.com/ai/free-models/conatus-2026) |
| 魔搭 ModelScope | AMD 联合活动初始 10 次；每天登录可得 200 魔粒 | 不同模型扣减次数与限流不同 | [活动说明](https://www.modelscope.cn/posts/437059) |
| 智谱 BigModel | GLM-4.7-Flash 列在免费模型文档 | 现价以模型定价页为准，别将新版 Flash 默认当免费 | [免费模型文档](https://docs.bigmodel.cn/cn/guide/models/free/glm-4.7-flash) |
| 硅基流动 | 标为 Free 的在售模型 | 按模型限流；排除已下架/弃用条目 | [模型广场](https://cloud.siliconflow.cn/open/models?types=chat) |

### AMD Radeon Cloud Token Factory

这个挺适合拿来接自己的软件。AMD 中国站的 Token Factory 是共享推理 API，不需要启动 GPU 实例，也不消耗 GPU 算力积分。

[官方模型目录](https://amd-aim.github.io/radeon-cloud-docs/zh-cn/models/overview/)有这些国模：

- :lobe{icon="DeepSeek-color"} DeepSeek-V4.1-Flash
- :lobe{icon="ZAI"} GLM-5.3-Flash
- :lobe{icon="XiaomiMiMo"} MiMo-V2.6-Flash
- :lobe{icon="Hunyuan-color"} Hy4.1-flash

在 Radeon Cloud 控制台创建 API Key 即可使用，兼容 OpenAI / Anthropic 协议。OpenAI Base URL：`https://developer.amd.com.cn/radeon/api/v1`。

每天北京时间 0 点恢复额度，超限返回 429。具体 pts 余额、模型速率与模型 ID 看 [用量接口](https://amd-aim.github.io/radeon-cloud-docs/zh-cn/api/usage/)和控制台；这个免费服务主要用于试用和个人开发，不适合转售。

### 七牛云 Conatus（限时）

2026 年 10 月 24 日至 12 月 31 日的程序员节活动，**实名认证后每天 1 亿 Token**，每天 0 点刷新。模型 ID：`qiniu/conatus-free`，OpenAI Base URL：`https://api.qnaigc.com/v1`。

单笔充值超过 100 元并到账可以提升到每天 10 亿 Token，不过活动只剩一周，没必要为了这条单独充值。该模型是匿名融合服务，不保证底层固定为 DeepSeek 或某个国产模型；免费额度耗尽或活动结束后会拒绝请求，不自动扣余额。

[活动详情与调用示例](https://www.qiniu.com/ai/free-models/conatus-2026)

### 魔搭 ModelScope

魔搭的 API Inference 可以直接调用开源模型。官方 [AMD 联合激励计划 2.0](https://www.modelscope.cn/posts/437059) 提供初始 10 次免费调用，之后可通过每天登录获得 200 魔粒，单次预计约 1 魔粒（不同模型以页面实际扣减为准）。别再直接套用以前每天 2000 次的说法了。

打开 [魔搭模型库](https://www.modelscope.cn/)，选择支持 API Inference 的模型，在模型页面查看对应协议、模型 ID 和令牌配置。OpenAI 兼容端点是 `https://api-inference.modelscope.cn/v1`。

### 智谱 BigModel 与硅基流动

智谱的 [GLM-4.7-Flash](https://docs.bigmodel.cn/cn/guide/models/free/glm-4.7-flash) 官方发布时明确免费，目前仍在免费模型文档中。实际调用前看一眼 [定价页面](https://open.bigmodel.cn/pricing) 即可；当前公开定价页需要 JavaScript，没能直接确认全部模型价格。GLM-5.3-Flash、GLM-5.4 等新模型不能仅凭名字来判断免费。

硅基流动的 [限流文档](https://docs.siliconflow.cn/docs/userguide/faqs/rate-limit-and-upgradation) 说明免费模型的调用账单为 0，不过会限制请求频率。到 [模型广场](https://cloud.siliconflow.cn/open/models?types=chat) 找仍可调用的 Free 模型；有的旧模型虽然带 Free 标签，但已经标了 Deprecated，不推荐再接。

## 新人免费 API 额度

| 平台 | 免费内容 | 有效期 / 限制 | 官方来源 |
| --- | --- | --- | --- |
| 阿里云百炼 | 多数指定模型各有 100 万 Token 新人额度 | 首次开通并实名；北京地域；通常 90 天 | [免费额度](https://help.aliyun.com/zh/model-studio/new-free-quota/) |
| 腾讯云 TokenHub | 语言和多模态理解模型的 100 万 Token 级新人体验包 | 本期领取至 12 月 31 日；领后 1 年 | [体验包](https://cloud.tencent.com/document/product/1823/130053) |
| 火山方舟 | 新注册用户免费在线推理额度 | 每模型单独计量；数量和余量看控制台 | [免费推理额度](https://docs.volcengine.com/docs/ark/free-inference-quota?lang=zh) |

- **百炼：** 新人额度通常是每模型独立计算，输入和输出共用。打开 [免费额度用完即停](https://help.aliyun.com/zh/model-studio/new-free-quota/) 开关，不然超出赠送额度后会继续按量收费。
- **腾讯云：** 对支持免费体验的模型首次调用可以自动领包。额度在主账号维度管理，官网规则同时提到共享与单模型领取，具体可用余额以控制台为准。未开后付费则额度用尽自动停止。
- **火山方舟：** 注册即可取得试用额度，只覆盖符合条件的在线推理，不包含插件、知识库等额外费用。控制台可以开启安心体验模式，用完就停。

## 海外平台（按所在地区和账号资格使用）

| 平台 | 免费内容 | 额度限制 | 官方来源 |
| --- | --- | --- | --- |
| OpenRouter | `:free` 模型和免费模型路由 | 未充值用户 50 请求/日、20 RPM；购买规定额度可提高到 1000 请求/日 | [免费模型](https://openrouter.ai/collections/free-models) |
| Google AI Studio | 部分 Gemini 模型免费输入、输出 | 项目需有免费层资格；中国大陆不在支持地区名单内 | [免费层价格](https://ai.google.dev/gemini-api/docs/pricing) · [地区](https://ai.google.dev/gemini-api/docs/available-regions) |
| Cloudflare Workers AI | 免费档每天 10,000 Neurons 算力额度 | 部分高负载模型仅付费档可用 | [定价](https://developers.cloudflare.com/workers-ai/platform/pricing/) |

这些平台适合所在地支持的用户。OpenRouter 可以通过 `openrouter/free` 路由可用免费模型；Google 免费层的内容可能用于改进产品，不要放敏感材料。

## 已失效 / 历史活动

把之前写过的活动整理到这里，避免翻到旧截图还以为能领。

| 平台及历史记录 | 当前状态 |
| --- | --- |
| TRAE 注册 4500 积分、每日签到 100 积分旧档 | 已被现行免费版的 1000 / 50 规则替代 |
| WorkBuddy 新人 2500 积分、DeepSeek V4.1 Flash 1017 每日用量限制 | 旧记录，目前尚未重新确认 |
| 千问办公 MiniMax M3.1 Flash 限免（11 月 26 日—12 月 2 日） | 已结束 |
| ZCode 夜间/周末蹬蹬卡 | 旧记录：夜间 23:00—次日 09:00，周末周五 23:00—周一 09:00；曾记过 30 亿 Token，具体额度与当前活动待确认 |
| ZCode 额外 1.5 倍额度活动 | [官方 FAQ](https://zcode.z.ai/cn/docs/qa) 已确认结束 |
| 书生·端砚 TokenPlan 月度免费基础包 | [官方公告](https://discovery.intern-ai.org.cn/token-plan/home) 自 2026 年 12 月起停止发放；原墨点包额度不再恢复 |
| 书生·端砚每 5 小时 10000 墨点、旧 DeepSeek 墨点折算 | 历史记录，当前五小时权益和折算未确认 |

另外，之前参考 [TRAE 积分测试视频](https://www.bilibili.com/video/BV1CAnz6KEAP/) 和 [WorkBuddy 积分测试视频](https://www.bilibili.com/video/BV1ySW869EAZ/) 记录的闲时折算约为每 1000 积分 2.27 亿及 3.5 亿 Token。这些是当时特定任务、模型与时段的测量，不是现在的官方兑换比例。
