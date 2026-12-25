---
title: 将你的必应伪装成谷歌：用 Tampermonkey 脚本美化 Bing 并接入 AI 概览
published: 2026-11-25
updated: 2026-12-24
description: '介绍如何通过 Tampermonkey 安装 Bingoo 脚本，把必应界面美化成谷歌风格并配置大模型 API Key 使用 AI 概览，适合国内用户打造更顺手的搜索体验。'
image: './Make-Bing-look-like-Google.png'
coverBackground: '#ffffff'
coverAdaptive: true
tags: ['Tampermonkey', 'Bing', 'Google']
category: '美化'
draft: false
lang: 'zh_CN'
freshness: current
lastVerified: '2026-12-25'
applicableVersion: 'Bingoo 2.6.0 + Tampermonkey；Bing 搜索页及首页'
updateHistory: |
  2026-12-25 Greasy Fork 脚本记录和原安装链接均可访问，发布版本及源码版本均为 2.6.0，源码仍有接口设置与 chat/completions；确认 Tampermonkey 官网可访问，未重新在 Bing 页面实测外观及模型 API。
  2026-12-24 补充 2.6.0 的安装、AI 概览接口配置与故障排查。
---

又让 DeepSeek 给我写了个小玩具，把 Bing cosplay 成 Google，然后就可以在国内访问 Google 了（雾）。

其实只是给 Bing 换了一套界面，背后的搜索引擎仍然是必应。脚本叫 **Bingoo**，还加了一个能接自定义 AI 接口的搜索概览。

## 美化效果

| 项目 | 原版 Bing | 安装 Bingoo 后 |
| --- | --- | --- |
| 搜索框和结果页 | Bing 原有布局 | Google 风格的搜索框、站点图标和结果布局 |
| 外观 | 原站样式 | 支持自定义 Logo、AI 星标并跟随系统深色模式 |
| AI 概览 | 原站提供的功能 | 可配置自己的模型接口，生成带来源和追问的概览 |

![Bingoo 的 Google 风格搜索页面与 AI 概览效果](./Make-Bing-look-like-Google.png)

## 安装

1. 先安装 [Tampermonkey](https://tampermonkey.net/) 浏览器扩展。
2. 点击 [安装 Bingoo 脚本](https://www.tampermonkey.net/script_installation.php#url=https://update.greasyfork.org/scripts/607255/Bingoo%20%7C%20%E5%BF%85%E5%BA%94%E7%BE%8E%E5%8C%96%20%7C%20%E5%BF%85%E5%BA%94AI.user.js)，在扩展弹出的安装页面检查脚本名称后确认安装。
3. 打开或刷新 [Bing](https://www.bing.com/)，确认搜索页面已经变成新样式。

## 配置 AI 概览

只美化界面不需要 API Key。如果也想要 AI 概览，在必应页面打开 Tampermonkey 扩展菜单，点击 **AI 概览：接口设置**。

截至 12 月 24 日的 Bingoo 2.6.0，设置面板内有三个字段：

| 字段 | 如何填写 |
| --- | --- |
| Base URL | 模型服务商的 OpenAI 兼容接口基础地址，如 `https://api.example.com/v1`（示例地址需要换成自己的） |
| API Key | 在你的模型服务商创建的密钥 |
| 模型 | 服务商指定的可用模型 ID |

Base URL 不要再加 `/chat/completions`，脚本会自行拼接这个路径。配置后点击保存，搜索一个问题，再使用 AI 概览卡片生成内容即可。扩展菜单里还可以自定义 Logo 与 AI 星标、清除概览缓存。

## 注意事项

- Bingoo 本身是免费的，但 AI 概览调用的是你配置的模型服务，是否收费以及用量限制看对应服务商。
- API Key 会保存在脚本的本地存储中（Tampermonkey 存储不可用时，代码会回退到浏览器网站存储），请不要在截图中展示真实 Key，也别在公用电脑保存密钥。
- 生成概览时，搜索词和部分搜索结果（标题、链接、摘要）会发送给你配置的模型服务商。涉及个人信息、账号或私密内容时，建议不要使用概览。
- 如果生成失败，先检查 Base URL、模型 ID、密钥和账户额度；如果接口刚改过，可以重新生成或清除旧缓存。

这个脚本是我使用 WorkBuddy 和 DeepSeek V4.1 Flash 1017 在谷期编写的，当时只消耗了约 80 积分，体验还不错。现在免费积分活动可能会调整，可以参考我的 [免费 AI 工具汇总](/posts/ai/various-free-ais/)。
