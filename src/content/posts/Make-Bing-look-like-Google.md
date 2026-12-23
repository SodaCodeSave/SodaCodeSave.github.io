---
title: 将你的必应伪装成谷歌：用 Tampermonkey 脚本美化 Bing 并接入 AI 概览
published: 2026-11-25
description: '介绍如何通过 Tampermonkey 安装 Bingoo 脚本，把必应界面美化成谷歌风格并配置大模型 API Key 使用 AI 概览，适合国内用户打造更顺手的搜索体验。'
image: './Make-Bing-look-like-Google.png'
tags: ['Tampermonkey', 'Bing', 'Google']
category: '美化'
draft: false 
lang: 'zh_CN'
---

又让DeepSeek给我写了个小玩具，把Bing cosplay成Google，然后就可以在国内访问Google了（雾）

需要先安装[Tampermonkey](https://tampermonkey.net/)插件，然后点击[这里](https://www.tampermonkey.net/script_installation.php#url=https://update.greasyfork.org/scripts/607255/Bingoo%20%7C%20%E5%BF%85%E5%BA%94%E7%BE%8E%E5%8C%96%20%7C%20%E5%BF%85%E5%BA%94AI.user.js)安装即可

在Tampermonkey设置里可以配置大模型的API Key，点击AI概览卡片就可以让AI生成内容了

这个脚本是我使用WorkBuddy和DeepSeek v4.1 Flash 1017在谷期编写的，WorkBuddy的免费积分送的还是很多的，每天都会送100积分，写这个东西只消耗了约80积分