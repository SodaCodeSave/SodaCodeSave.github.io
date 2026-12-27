---
title: "Make Your Bing Look Like Google: Beautify Bing with a Tampermonkey Script and Add AI Overviews"
published: 2026-11-25
updated: 2026-12-24
description: Learn how to install the Bingoo script through Tampermonkey, give Bing a Google-style makeover, and configure a large language model API key to use AI Overviews—ideal for users in China looking for a smoother search experience.
image: ./Make-Bing-look-like-Google.png
coverBackground: "#ffffff"
coverAdaptive: true
tags:
  - Tampermonkey
  - Bing
  - Google
category: Customization
draft: false
lang: en
freshness: current
lastVerified: 2026-12-25
applicableVersion: Bingoo 2.6.0 + Tampermonkey; Bing search page and homepage
updateHistory: |
  2026-12-25 The Greasy Fork script listing and original installation link are both accessible. The published release and source code are both version 2.6.0, and the source still includes interface settings and chat/completions; confirmed that the Tampermonkey website is accessible, but did not retest the appearance on Bing pages or the model API.
  2026-12-24 Added installation instructions, AI Overview interface configuration, and troubleshooting for version 2.6.0.
translationLocale: en
translationOf: Make-Bing-look-like-Google.md
translationSourceSha: fdff6cc23da5711c44f72921361f5f517b8b0d589fc10e2b2f1df54191e5b550
translationModel: gpt-6-luna
translationRequestedModel: gpt-6-luna
translationModelReported: true
---

Had DeepSeek write me another little toy: it cosplays Bing as Google, so you can access Google in China (yeah, right).

Really, it just gives Bing a new interface; the search engine behind it is still Bing. The script is called **Bingoo**, and it also adds a search overview that can connect to a custom AI API.

## Visual makeover

| Item | Original Bing | After installing Bingoo |
| --- | --- | --- |
| Search box and results page | Bing's original layout | Google-style search box, site icons, and results layout |
| Appearance | Original site styling | Supports custom logos and AI stars, and follows the system's dark mode |
| AI Overview | Features provided by the original site | Configure your own model API to generate an overview with sources and follow-up questions |

![Google-style search page and AI Overview in Bingoo](./Make-Bing-look-like-Google.png)

## Installation

1. First, install the [Tampermonkey](https://tampermonkey.net/) browser extension.
2. Click [Install the Bingoo script](https://www.tampermonkey.net/script_installation.php#url=https://update.greasyfork.org/scripts/607255/Bingoo%20%7C%20%E5%BF%85%E5%BA%94%E7%BE%8E%E5%8C%96%20%7C%20%E5%BF%85%E5%BA%94AI.user.js), check the script name on the installation page that opens in the extension, and confirm the installation.
3. Open or refresh [Bing](https://www.bing.com/) and check that the search page has the new look.

## Configure AI Overview

You don't need an API key just to change the interface. If you also want AI Overview, open the Tampermonkey extension menu on a Bing page and click **AI Overview: Interface Settings**.

As of December 24, Bingoo 2.6.0 has three fields in its settings panel:

| Field | What to enter |
| --- | --- |
| Base URL | The base URL for your model provider's OpenAI-compatible API, such as `https://api.example.com/v1` (replace the example address with your own) |
| API Key | A key created with your model provider |
| Model | The model ID supported by your provider |

Don't add `/chat/completions` to the Base URL; the script appends that path automatically. After configuring it, click Save, search for a question, then use the AI Overview card to generate an overview. You can also customize the logo and AI star or clear the overview cache from the extension menu.

## Notes

- Bingoo itself is free, but AI Overview calls the model service you configure. Check with that provider for fees and usage limits.
- The API key is stored in the script's local storage (if Tampermonkey storage is unavailable, the code falls back to browser site storage). Don't show your real key in screenshots, and don't save it on a public computer.
- When generating an overview, your search query and some search results (titles, links, and snippets) are sent to the model provider you configured. Avoid using the overview for personal information, accounts, or private content.
- If generation fails, first check the Base URL, model ID, key, and account balance. If you just changed the API settings, try generating again or clear the old cache.

I wrote this script in WorkBuddy with DeepSeek V4.1 Flash 1017 during the valley period, and it used only about 80 credits at the time. The free-credit promotion may change, so you can check out my [free AI tools roundup](/posts/ai/various-free-ais/).
