---
title: 使用官方WorkBuddy客户端接入T3 Code以及支持ACP格式的客户端（非反代）
published: 2026-12-05
description: '详细记录不使用反向代理，通过 CodeBuddy CLI 的 ACP 协议把官方 WorkBuddy 客户端接入 T3Code 及其他支持 ACP 的客户端的完整安装与配置步骤。'
tags: ['WorkBuddy', 'T3Code', 'ACP', 'AI']
image: './WorkBuddy-T3Code/cover.png'
category: 'AI'
draft: false
lang: 'zh_CN'
---

最近在用 WorkBuddy，主要是它给的额度实在太多了。
但 WorkBuddy 的官方客户端不太好用，而反向代理又担心会被封号。
于是我去网上找了找，没想到真的找到了 CodeBuddy CLI。
[CodeBuddy CLI](https://www.codebuddy.ai/docs/zh/cli/overview) 支持 ACP 协议，NICE！这样我才能接入 T3Code。
## 安装CodeBuddy CLI

首先前往[Node.js官网](https://nodejs.org/zh-cn/download)安装Node.js，这是CodeBuddy CLI的前置依赖

![在这里插入图片描述](./WorkBuddy-T3Code/01.png)
下载下来一路安装即可

然后安装CodeBuddy CLI

按Win + R输入cmd点击回车

![在这里插入图片描述](./WorkBuddy-T3Code/02.png)


然后输入下面这段指令

```bash
npm install -g @tencent-ai/codebuddy-code
```

等待指令执行完毕后运行下述指令

```bash
codebuddy -version
```

输出版本号即为安装成功

然后输入下述指令进入CodeBuddy CLI进行登录

```bash
codebuddy
```

登录就不用多说了，大家都会，选择国内站扫个码就行

## 接入T3Code

T3Code 是一个开源的编程智能体控制中心，它可以在一个窗口中调用多个 Agent 智能体，如 Codex、Claude Code、Antigravity、OpenCode、Grok Build 等。
首先我们去[T3Code官网](https://t3.codes/zh)下载T3Code

![在这里插入图片描述](./WorkBuddy-T3Code/03.png)


这里如果下载慢的话可以试试我开发的Edge插件Github下载加速​​​​​​

然后安装即可

安装后打开T3Code，这里会引导你添加Agent，点击添加

然后依次点击Show more -> Local ACP command
![在这里插入图片描述](./WorkBuddy-T3Code/04.png)
在Executable输入框中填入 `node.exe`

然后点击两次`Add argument`按钮

在下方两个输入框分别填入以下内容：

第一个填 `C:\Users\{你的用户名}\AppData\Roaming\npm\node_modules\@tencent-ai\codebuddy-code\dist\codebuddy.js`

注意把{你的用户名}换成你电脑的用户名

第二个填`--acp`
![在这里插入图片描述](./WorkBuddy-T3Code/05.png)
点击Next
​![在这里插入图片描述](./WorkBuddy-T3Code/06.png)
在Lable这里填入WorkBuddy然后点击Add instance即可

## 汉化T3Code
现在我们进入到T3Code的主界面

点击左下角设置

![T3Code主界面](./WorkBuddy-T3Code/07.png)
往下滑找到Language，改成简体中文即可
![在这里插入图片描述](./WorkBuddy-T3Code/08.png)
现在你就成功的把WorkBuddy接入了T3Code，同理其他支持ACP的编辑器也可以这么操作

不过虽然是官方客户端，但是CodeBuddy CLI似乎已经很久没有更新了，国内也没有对应的文档，不保证官方不会当成反代给封号，但是就算这样封号风险也远比反代小得多

![在这里插入图片描述](./WorkBuddy-T3Code/09.png)

