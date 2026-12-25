---
title: 各种免费的 DeepSeek v4.1 Flash、GLM 5.3 Flash等国模汇总
published: 2026-11-26
updated: 2026-12-24
description: '汇总国内可用的免费大模型与 AI Agent 工具，包含 DeepSeek、GLM、千问、KiMi 等模型的免费额度、积分规则和 TRAE 等 AI IDE 的实用羊毛信息。'
tags: ['DeepSeek', 'AI']
image: './Various-Free-AIs.png'
category: 'AI'
draft: false
lang: 'zh_CN'
freshness: review
lastVerified: '2026-12-25'
applicableVersion: '文中注明日期的免费额度、限免模型和活动规则'
updateHistory: |
  2026-12-25 部分核验：TRAE 官方免费积分规则、WorkBuddy 体验版 500 积分与同账号共享规则、OpenCode 限免模型文档仍可确认；账号专属每日奖励、千问办公、ZCode、书生·端砚及其他历史模型未逐项复核。
  2026-12-24 整理各平台积分规则，标注限免活动及历史记录。
---

我懒得写长开头了，直接看内容吧！平时写代码、做点小工具，如果不想一上来就买会员，这些平台可以先试试。

> **更新于 2026-12-24。** 本文的“免费”包含赠送积分、限时试用和限免模型，不等于无限量的免费 API。活动规则、可选模型和实际消耗随时可能变动，未重新核验的内容会保留原记录并注明。

## 先看汇总

| 平台 | 免费权益或活动 | 有效期 / 限制 | 使用方式 |
| --- | --- | --- | --- |
| TRAE | 注册 1000 积分、每月登录 500 积分、免费用户签到 50 积分/天 | 注册和签到 31 天；月度积分当月有效 | 客户端内置模型 |
| WorkBuddy | 体验版每月 500 积分；我的账号目前每日可领 100 | 每日奖励当前显示领取后 1 个月 | 客户端，同账号权益互通 |
| 千问办公 | 原记录每月 600 积分，当前待确认 | 11 月的限免活动已结束 | 办公客户端 |
| OpenCode | 指定模型限时免费 | 模型、地区及请求限制随活动变动 | OpenCode 客户端 |
| ZCode | 夜间、周末活动卡（历史记录） | 是否发放及额度待确认 | 客户端 |
| 书生·端砚 | API 免费基础包有调整，当前待确认 | 官网提示 12 月起停止发放月度免费基础包 | TokenPlan API |

## Agent 软件

### TRAE

TRAE 算是我用过最久的 AI IDE 了，以前完全免费但是需要排队，现在已经改成积分制。

按照 [目前的官方计费说明](https://docs.trae.cn/ide_plans-and-billing)，免费用户可以领：

- 新注册一次性 **1000 积分**，有效期 31 天。
- 每月登录赠送 **500 积分**，当月有效。
- 每天签到 **50 积分**（限时福利），有效期 31 天。付费用户目前是每日 150 积分。

签到入口在客户端头像菜单里。以前的新人 4500 积分和每日 100 积分已不能当作当前规则。

根据 [模真真的视频](https://www.bilibili.com/video/BV1CAnz6KEAP/)，此前的测试在闲时折算约 2.27 亿 Token / 1000 积分。这个数字只作历史参考，我没有按同样任务和模型在新计费规则下复测，不能当作固定兑换比例。

截至 12 月 24 日，[官方内置模型列表](https://docs.trae.cn/ide_trae-built-in-models)包含：

- :lobe{icon="Doubao-color"} Seed-2.2-Turbo、Seed-2.1-Turbo、Seed-Code
- :lobe{icon="DeepSeek-color"} DeepSeek V4.1 Flash 1214、V4.1 Flash、V4 Pro
- :lobe{icon="ZAI"} GLM 5.4、5.3、5.3 Flash、5.3 FlashX
- :lobe{icon="Kimi-color"} Kimi K3.1 Pro、K3.1 Pro Highspeed、K3
- :lobe{icon="XiaomiMiMo"} MiMo V2.6 Flash、V2.6 Pro
- :lobe{icon="MiniMax-color"} MiniMax M4、M4 Highspeed、M3.1 Flash、M3
- :lobe{icon="Qwen-color"} Qwen4 Max、Qwen3.8 Max、Qwen3.8 Flash
- :lobe{icon="StepFun-color"} Step 5 Preview
- Coze 2.2 Turbo

注意这是**内置模型名单**，并不代表免费档全部开放或零积分消耗；实际可选项以你的账号和客户端为准。TRAE 也支持自定义模型，但外部服务商仍可能收费。

### WorkBuddy

WorkBuddy 是我最近用得比较多、个人感觉福利不错的 Agent。[官方国内个人版定价](https://www.workbuddy.cn/docs/workbuddy/Pricing)目前确认体验版每月有 **500 积分**。之前有注册赠送 2500 积分的记录，新人活动现在请以实际页面为准。

我的账号在 12 月 24 日的 Buddy 加油站显示每天可领 **100 积分**，领取后 1 个月有效。

依旧参考 [模真真的视频](https://www.bilibili.com/video/BV1ySW869EAZ/)，旧的闲时测试约为 3.5 亿 Token / 1000 积分。这只是特定测试结果；模型、时段、上下文和缓存不同，实际消耗也不同。

11 月原记录中，Hy4 Flash 曾有限免，DeepSeek V4.1 Flash 1017 存在每日用量限制；现在是否还执行同样规则，请查看客户端模型提示，不能凭旧活动保证。

下面是 11 月 26 日记录的可选模型（未逐个复测，限免及档位可能有变）：

- :lobe{icon="Hunyuan-color"} Hy4、Hy4 flash
- :lobe{icon="DeepSeek-color"} DeepSeek V4.1 Flash、V4 Pro
- :lobe{icon="ZAI"} GLM 5.4、5.3、5.3 Flash、5.2
- :lobe{icon="WorkBuddy-color"} Space Bunny（匿名模型）
- :lobe{icon="MiniMax-color"} MiniMax M3.1 Flash、K3.1 Pro
- :lobe{icon="Kimi-color"} Kimi K3、K2.8-Preview
- :lobe{icon="StepFun-color"} Step 5 Preview
- :lobe{icon="XiaomiMiMo"} MiMo V2.6 Pro

### 千问办公

**历史活动：** 11 月 26 日至 12 月 2 日 MiniMax M3.1 Flash 限免，现在已经结束。

千问办公这个软件我用的很少，不过这个软件应该更偏向办公而不是代码

此前记录每月赠送 600 积分，当前尚未重新确认；不同模型的积分消耗也没有实测过。

以下保留 11 月的模型记录，不代表此刻仍全部可选：

- :lobe{icon="Qwen-color"} Qwen4-Max、3.8-Max、3.8-Flash
- :lobe{icon="MiniMax-color"} MiniMax-M3.1-Flash
- :lobe{icon="ZAI"} GLM-5.4、5.3、5.3-Flash
- :lobe{icon="KLing-color"} Ling-3.1-Flash 限时1折
- :lobe{icon="DeepSeek-color"} DeepSeek-V4.1-Flash、V4-Pro
- :lobe{icon="Kimi-color"} Kimi-K3.1-Pro
- :lobe{icon="StepFun-color"} Step-5-Preview

### OpenCode

::github{repo="anomalyco/opencode"}

OpenCode 经常有新模型的限免活动，适合想体验不同编码模型的朋友。活动不等同于向任意客户端提供无限量免费 API，也需要留意地区、请求量和数据使用规则。

[官方模型文档](https://opencode.ai/docs/console/models/)在 12 月 24 日列出的部分限免模型：

- :lobe{icon="Nvidia-color"} Nemotron 3.5 Lightning、3.5 Super VL
- :lobe{icon="XiaomiMiMo"} MiMo-V2.6-Flash
- :lobe{icon="Hunyuan-color"} Hy4 flash
- :lobe{icon="DeepSeek-color"} DeepSeek V4.1 Flash 1214 Free
- :lobe{icon="OpenCode"} Flint 1.1 Free
- Big Pickle、Tidepool Alpha、Iceman 等限免模型

请在模型页确认最新活动；有些体验模型会保留请求或用于改进模型，别提交私密代码或个人信息。

### ZCode（存疑）

::github{repo="zai-org/ZCode"}

之前 ZCode 送的额度确实不少，不过活动不固定。我记得曾经有夜间蹬蹬卡和周末蹬蹬卡；下面的内容属于历史记录，目前没有核实到新的发放活动。

我当时记下的使用时段是夜间 23:00–次日 09:00、周末周五 23:00–周一 09:00，额度记忆不确定，曾记录为 30 亿 Token，适用 GLM 5.3 Flash。现在不要按这个数字规划任务，需以活动卡页面为准。

## API 调用

### 书生·端砚

书生·端砚是上海人工智能实验室的科学发现平台，提供 TokenPlan API。

我最初记录的权益是每 5 小时 10000 墨点，调用 DeepSeek 时约相当于十元余额。不过 [TokenPlan 管理页面](https://discovery.intern-ai.org.cn/token-plan/home)提示从 2026 年 12 月起停止发放月度免费基础包。目前尚未重新确认五小时额度及兑换关系，不建议把这条旧记录当作仍然有效的免费 API 承诺。

官网：[书生·端砚](https://discovery.intern-ai.org.cn/)

以下为 11 月原有模型记录，当前以 API 控制台为准：

- :lobe{icon="InternLM-color"} Agents-A1
- :lobe{icon="InternLM-color"} Atria-Dawn
- :lobe{icon="InternLM-color"} Sage-A1.5、A1.5-Taiyi、S2.1-Flash
- :lobe{icon="DeepSeek-color"} DeepSeek-V4.1-Flash-1017
- :lobe{icon="ZAI"} GLM-5.3
- :lobe{icon="InternLM-color"} 书生-Decision-4B、S2
- :lobe{icon="Kimi-color"} Kimi-K3.1-Pro
- :lobe{icon="Qwen-color"} Qwen3.8-27B
