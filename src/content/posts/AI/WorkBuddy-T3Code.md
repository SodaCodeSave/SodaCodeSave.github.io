---
title: 使用官方WorkBuddy客户端接入T3 Code以及支持ACP格式的客户端（非反代）
published: 2026-12-05
updated: 2026-12-24
description: '通过 CodeBuddy CLI 官方 ACP 协议使用 WorkBuddy 账号权益，接入 T3 Code 及其他支持 ACP 的客户端，附 Windows 安装步骤和排障方法。'
tags: ['WorkBuddy', 'T3Code', 'ACP', 'AI']
image: './WorkBuddy-T3Code/cover.png'
coverBackground: '#ffffff'
coverAdaptive: true
category: 'AI'
draft: false
lang: 'zh_CN'
freshness: current
lastVerified: '2026-12-25'
applicableVersion: 'Windows + 国内站同账号 CodeBuddy CLI（--acp）+ T3 Code'
updateHistory: |
  2026-12-25 官方文档核验：WorkBuddy 与 WorkBuddy Code 同账号共享积分；CodeBuddy 官方仍推荐 T3 Code 使用 codebuddy --acp，T3 Code 仍支持 Local ACP command。官方定价表列 CLI 访问为标准版及以上权益，模型与实际可用性以账号权限为准；本次未重新登录实测。
  2026-12-24 补充官方 ACP 文档、安装及 Windows 路径排障方式。
---

最近在用 WorkBuddy，主要是它给的额度实在太多了。但 WorkBuddy 的官方客户端有些地方用着不太顺手，我就想着能不能换个前端来用。

于是我去网上找了找，没想到真的找到了 [CodeBuddy CLI](https://www.codebuddy.ai/docs/zh/cli/overview)。它原生支持 ACP（Agent Client Protocol），NICE！这样我就能接入 T3 Code 了。

这篇用的是 **Windows + 官方 CodeBuddy CLI + T3 Code 的本地 ACP 接入**，并非反向代理。WorkBuddy 和 CodeBuddy CLI 的权益是互通的，我使用国内站同一账号登录即可使用对应的权益。

> 12 月 24 日更新：官方已经提供 [中文 ACP 集成文档](https://www.codebuddy.ai/docs/zh/cli/acp)，其中还明确列出了 T3 Code 的接入场景。客户端入口、权益和模型的实际可用情况请以当前账号和版本为准。本文截图是之前的 Windows 操作记录，新版界面可能略有变化。

## 安装 CodeBuddy CLI

首先前往 [Node.js 官网](https://nodejs.org/zh-cn/download) 安装 Node.js。本文使用 npm 安装，建议选择当前 LTS 版本。官方目前还提供原生二进制安装方式，详见 [安装指南](https://www.codebuddy.ai/docs/zh/cli/installation)。

![Node.js 官网的 Windows 下载安装入口](./WorkBuddy-T3Code/01.png)

下载下来按安装向导安装即可。按 Win + R，输入 `cmd` 并点击确定。

![Windows 运行窗口输入 cmd](./WorkBuddy-T3Code/02.png)

在命令提示符运行下面的命令检查环境并安装 CLI：

```bash
node --version
npm --version
npm install -g @tencent-ai/codebuddy-code
codebuddy --version
```

最后一条命令能输出版本号，就是安装成功了。接着打开 CodeBuddy CLI：

```bash
codebuddy
```

按提示选择国内站，扫码登录同一个 WorkBuddy 账号。登录成功后先在 CLI 里发送一句简单的测试消息，确认账号可以正常使用。

## 接入 T3 Code

T3 Code 是一个开源的编程智能体控制中心，可以在一个窗口中使用多个 Agent。

首先前往 [T3 Code 官网](https://t3.codes/zh) 下载并安装客户端。

![T3 Code 官网下载入口](./WorkBuddy-T3Code/03.png)

这里如果下载慢的话，可以试试我开发的 Edge 插件 GitHub 下载加速。

安装后打开 T3 Code，在添加 Agent 的界面依次点击 **Show more → Local ACP command**。

![添加 Agent，依次选择 Show more 和 Local ACP command](./WorkBuddy-T3Code/04.png)

按照 [CodeBuddy 官方 ACP 文档](https://www.codebuddy.ai/docs/zh/cli/acp) 和 [T3 Code 本地 ACP 配置说明](https://t3.codes/docs/providers-acp)，优先尝试：

| 字段 | 填写内容 |
| --- | --- |
| Executable | `codebuddy` |
| Arguments（每行一个） | `--acp` |

如果 Windows 的 T3 Code 找不到 CLI 命令或不能启动 npm 的命令包装器，可以使用我之前实际配置成功的 Node.js 方式：

1. 在 cmd 中运行 `where node` 和 `npm root -g`，确认 Node 和全局 npm 模块的位置。
2. Executable 填 `node.exe`，必要时使用 `where node` 返回的完整路径。
3. 点击两次 `Add argument`。第一个参数填全局 npm 模块目录下的 `@tencent-ai/codebuddy-code\dist\codebuddy.js`，第二个填 `--acp`。

默认 npm 安装位置下，第一个参数通常类似：

```text
C:\Users\{你的用户名}\AppData\Roaming\npm\node_modules\@tencent-ai\codebuddy-code\dist\codebuddy.js
```

注意把 `{你的用户名}` 换成电脑上的用户名，并确认这个文件真实存在；不同安装方式、用户自定义的 npm 路径或新版 CLI 的内部目录可能不同。

![旧版的两个 ACP 参数：codebuddy.js 的完整路径和 --acp](./WorkBuddy-T3Code/05.png)

点击 Next，在 Label（名称）里填 WorkBuddy，再点击 Add instance。

![设置 Agent 的显示名称后点击 Add instance](./WorkBuddy-T3Code/06.png)

## 汉化 T3 Code

现在进入主界面，点击左下角的设置。

![T3 Code 主界面左下角的设置入口](./WorkBuddy-T3Code/07.png)

往下找到 Language，改成简体中文即可。

![在 Language 下拉列表中选择简体中文](./WorkBuddy-T3Code/08.png)

## 验证接入和常见问题

新建对话，切换到刚添加的 WorkBuddy Agent，发送一句简单的测试消息。如果能正常收到回复，并且模型、账户用量都符合你的预期，就接入成功了！下面是我当时的实际使用截图。

![T3 Code 中已接入的 CodeBuddy Agent 与模型选择](./WorkBuddy-T3Code/09.png)

- **提示找不到 codebuddy：** 先在 cmd 里运行 `codebuddy --version`，确认 CLI 已安装且 PATH 生效。修改 PATH 后重启 T3 Code；也可以使用上面的 Node 路径方案。
- **ACP 无法连接：** 在 cmd 临时运行 `codebuddy --acp` 验证入口能启动（它等着接收协议消息时可能不会显示普通聊天界面），然后退出，再检查 T3 Code 的可执行程序及参数是否每项单独填写。
- **模型或权益异常：** 检查是否登录了同一个国内站账号、账户状态以及当前服务端模型权限。

同理，其他支持 ACP 的客户端也可以按各自的文档配置。官方现在有明确的 ACP 接入文档，不需要通过反向代理来接入。
