---
title: 把你的 Bing 偽裝成 Google：用 Tampermonkey 腳本美化 Bing 並串接 AI 概覽
published: 2026-11-25
updated: 2026-12-24
description: 介紹如何透過 Tampermonkey 安裝 Bingoo 腳本，把 Bing 介面美化成 Google 風格並設定大型語言模型 API Key 使用 AI 概覽，適合打造更順手的搜尋體驗。
image: ./Make-Bing-look-like-Google.png
coverBackground: "#ffffff"
coverAdaptive: true
tags:
  - Tampermonkey
  - Bing
  - Google
category: 美化
draft: false
lang: zh-TW
freshness: current
lastVerified: 2026-12-25
applicableVersion: Bingoo 2.6.0 + Tampermonkey；Bing 搜尋頁及首頁
updateHistory: |
  2026-12-25 Greasy Fork 腳本紀錄和原安裝連結均可存取，發布版本及原始碼版本均為 2.6.0，原始碼仍有介面設定與 chat/completions；確認 Tampermonkey 官網可存取，未重新在 Bing 頁面實測外觀及模型 API。
  2026-12-24 補充 2.6.0 的安裝、AI 概覽介面設定與故障排除。
translationLocale: zh-tw
translationOf: Make-Bing-look-like-Google.md
translationSourceSha: fdff6cc23da5711c44f72921361f5f517b8b0d589fc10e2b2f1df54191e5b550
translationModel: gpt-6-luna
translationRequestedModel: gpt-6-luna
translationModelReported: true
---

又讓 DeepSeek 幫我寫了個小玩具，把 Bing 假扮成 Google，然後就可以在國內存取 Google 了（才怪）。

其實只是替 Bing 換了一套介面，背後的搜尋引擎仍然是 Bing。腳本叫 **Bingoo**，還加入了能串接自訂 AI 介面的搜尋概覽。

## 美化效果

| 項目 | 原版 Bing | 安裝 Bingoo 後 |
| --- | --- | --- |
| 搜尋框和結果頁 | Bing 原有版面 | Google 風格的搜尋框、網站圖示和結果版面 |
| 外觀 | 原站樣式 | 支援自訂 Logo、AI 星號並配合系統深色模式 |
| AI 概覽 | 原站提供的功能 | 可設定自己的模型介面，產生附有來源和追問的概覽 |

![Bingoo 的 Google 風格搜尋頁面與 AI 概覽效果](./Make-Bing-look-like-Google.png)

## 安裝

1. 先安裝 [Tampermonkey](https://tampermonkey.net/) 瀏覽器擴充功能。
2. 點選 [安裝 Bingoo 腳本](https://www.tampermonkey.net/script_installation.php#url=https://update.greasyfork.org/scripts/607255/Bingoo%20%7C%20%E5%BF%85%E5%BA%94%E7%BE%8E%E5%8C%96%20%7C%20%E5%BF%85%E5%BA%94AI.user.js)，在擴充功能跳出的安裝頁面確認腳本名稱後，按下安裝。
3. 開啟或重新整理 [Bing](https://www.bing.com/)，確認搜尋頁面已經變成新樣式。

## 設定 AI 概覽

只美化介面不需要 API Key。如果也想使用 AI 概覽，請在 Bing 頁面開啟 Tampermonkey 擴充功能選單，點選 **AI 概覽：介面設定**。

截至 12 月 24 日的 Bingoo 2.6.0，設定面板內有三個欄位：

| 欄位 | 如何填寫 |
| --- | --- |
| Base URL | 模型服務商的 OpenAI 相容介面基礎網址，例如 `https://api.example.com/v1`（範例網址需換成自己的） |
| API Key | 在你的模型服務商建立的金鑰 |
| 模型 | 服務商指定的可用模型 ID |

Base URL 不要再加上 `/chat/completions`，腳本會自行串接這個路徑。設定後點選儲存，搜尋一個問題，再使用 AI 概覽卡片產生內容即可。擴充功能選單裡還可以自訂 Logo 與 AI 星號、清除概覽快取。

## 注意事項

- Bingoo 本身是免費的，但 AI 概覽呼叫的是你設定的模型服務，是否收費以及用量限制請參考對應服務商。
- API Key 會儲存在腳本的本機儲存空間中（Tampermonkey 儲存空間無法使用時，程式碼會改用瀏覽器網站儲存空間），請不要在截圖中展示真實 Key，也別在公用電腦儲存金鑰。
- 產生概覽時，搜尋詞和部分搜尋結果（標題、連結、摘要）會傳送給你設定的模型服務商。涉及個人資料、帳號或私密內容時，建議不要使用概覽。
- 如果產生失敗，請先檢查 Base URL、模型 ID、金鑰和帳戶額度；如果剛修改過介面，可以重新產生或清除舊快取。

這個腳本是我使用 WorkBuddy 和 DeepSeek V4.1 Flash 1017 在谷歌時期編寫的，當時只消耗了約 80 點數，體驗還不錯。現在免費點數活動可能會調整，可以參考我的 [免費 AI 工具整理](/posts/ai/various-free-ais/)。
