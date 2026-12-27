---
title: BingをGoogle風に変身させる：TampermonkeyスクリプトでBingをカスタマイズしてAI概要を追加
published: 2026-11-25
updated: 2026-12-24
description: TampermonkeyでBingooスクリプトをインストールし、Bingの画面をGoogle風にカスタマイズする方法と、大規模言語モデルのAPI Keyを設定してAI概要を使う方法を紹介。中国国内のユーザーが、より使いやすい検索環境を作るのにぴったりです。
image: ./Make-Bing-look-like-Google.png
coverBackground: "#ffffff"
coverAdaptive: true
tags:
  - Tampermonkey
  - Bing
  - Google
category: カスタマイズ
draft: false
lang: ja
freshness: current
lastVerified: 2026-12-25
applicableVersion: Bingoo 2.6.0 + Tampermonkey；Bing検索ページおよびホームページ
updateHistory: |
  2026-12-25 Greasy Forkのスクリプト情報と元のインストールリンクにアクセスできることを確認。公開版とソースコード版はどちらも2.6.0で、ソースには引き続きインターフェース設定とchat/completionsが含まれている。Tampermonkeyの公式サイトにアクセスできることも確認済み。Bingページ上の外観やモデルAPIは再テストしていない。
  2026-12-24 2.6.0のインストール方法、AI概要のインターフェース設定、トラブルシューティングを追加。
translationLocale: ja
translationOf: Make-Bing-look-like-Google.md
translationSourceSha: fdff6cc23da5711c44f72921361f5f517b8b0d589fc10e2b2f1df54191e5b550
translationModel: gpt-6-luna
translationRequestedModel: gpt-6-luna
translationModelReported: true
---

またDeepSeekにちょっとしたおもちゃを作ってもらって、BingをGoogleのコスプレ姿にしてみた。これで中国国内からGoogleにアクセスできる！（……というのは冗談。）

実際にはBingの見た目を変えるだけで、検索エンジン自体はそのままBing。スクリプトの名前は **Bingoo**。カスタムAIインターフェースに接続できる検索概要機能も追加されている。

## カスタマイズ後の見た目

| 項目 | Bing標準 | Bingooインストール後 |
| --- | --- | --- |
| 検索ボックスと検索結果ページ | Bing標準のレイアウト | Google風の検索ボックス、サイトアイコン、検索結果レイアウト |
| 外観 | Bing標準のデザイン | ロゴやAIの星マークをカスタマイズでき、システムのダークモードにも対応 |
| AI概要 | Bing標準の機能 | 自分のモデルインターフェースを設定して、出典や追加質問付きの概要を生成できる |

![BingooのGoogle風検索ページとAI概要の表示例](./Make-Bing-look-like-Google.png)

## インストール

1. まず[Tampermonkey](https://tampermonkey.net/)ブラウザー拡張機能をインストールする。
2. [Bingooスクリプトをインストール](https://www.tampermonkey.net/script_installation.php#url=https://update.greasyfork.org/scripts/607255/Bingoo%20%7C%20%E5%BF%85%E5%BA%94%E7%BE%8E%E5%8C%96%20%7C%20%E5%BF%85%E5%BA%94AI.user.js)をクリックし、拡張機能のインストール画面でスクリプト名を確認してからインストールを確定する。
3. [Bing](https://www.bing.com/)を開くか再読み込みして、検索ページの見た目が変わったことを確認する。

## AI概要の設定

見た目を変えるだけならAPI Keyは不要。AI概要も使いたい場合は、BingのページでTampermonkey拡張機能のメニューを開き、**AI概要：インターフェース設定**をクリックする。

12月24日時点のBingoo 2.6.0では、設定パネルに次の3つの項目がある。

| 項目 | 入力する内容 |
| --- | --- |
| Base URL | モデルプロバイダーのOpenAI互換インターフェースのベースアドレス。例：`https://api.example.com/v1`（例のアドレスは自分のものに置き換える） |
| API Key | 利用するモデルプロバイダーで作成したキー |
| モデル | プロバイダーが指定する利用可能なモデルID |

Base URLの末尾に`/chat/completions`を追加しないこと。このパスはスクリプトが自動で付け加える。設定したら保存し、質問を検索して、AI概要カードから内容を生成すればOK。拡張機能のメニューでは、ロゴやAIの星マークのカスタマイズ、概要キャッシュの削除もできる。

## 注意点

- Bingoo自体は無料だけど、AI概要は設定したモデルサービスを呼び出すので、料金や利用上限は各サービスプロバイダーによって異なる。
- API Keyはスクリプトのローカルストレージに保存される（Tampermonkeyのストレージが使えない場合、コードはブラウザーのサイトストレージにフォールバックする）。スクリーンショットに本物のKeyが写らないように注意。共有PCにキーを保存するのも避けよう。
- 概要の生成時には、検索語と検索結果の一部（タイトル、リンク、概要）が、設定したモデルサービスプロバイダーに送信される。個人情報やアカウント情報、プライベートな内容に関わる場合は、概要機能を使わないのがおすすめ。
- 生成に失敗したら、まずBase URL、モデルID、キー、アカウント残高を確認しよう。インターフェースを変更したばかりなら、もう一度生成するか、古いキャッシュを削除してみて。

このスクリプトは、WorkBuddyとDeepSeek V4.1 Flash 1017を使って、谷期に書いたもの。当時の消費ポイントは約80で、使い心地もなかなかよかった。今は無料ポイントのキャンペーン内容が変わっているかもしれないので、[無料AIツールまとめ](/posts/ai/various-free-ais/)も参考にしてみて。
