# Social Media Prop 📸✨

[![CI](https://github.com/sowai00/Social-Media-Prop/actions/workflows/ci.yml/badge.svg)](https://github.com/sowai00/Social-Media-Prop/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](./LICENSE)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsowai00%2FSocial-Media-Prop&env=NEXT_PUBLIC_DEMO_ONLY&envDescription=Set%20NEXT_PUBLIC_DEMO_ONLY%3Dtrue%20for%20a%20safe%20public%20demo%2C%20or%20false%20for%20your%20own%20private%20studio.)

**Social Media Prop** 係一個專為香港創作者打造嘅社交媒體管理平台。只需上傳一張相片，即可透過 AI 並行生成多種 Persona 風格嘅廣東話/多語言文案、套用相片風格濾鏡或 AI 修圖，並一鍵同步發佈到 **Facebook Page**、**Instagram Business** 同 **Threads**。

🌐 **線上即時試用 (Live Demo)**：[https://social-media-prop.vercel.app/](https://social-media-prop.vercel.app/)

---

## 畫面預覽與示範相片 (Demo & Screenshots)

> 💡 **提示**：線上版已預設開啟 **Demo Mode**，無需任何 API Key 即可直接試用！

![Social Media Prop Studio](./docs/studio.png)

### 內置示範測試相片 (Built-in Sample Photos)
網站內置兩張香港主題測試相片，點擊即可一鍵載入測試不同濾鏡同 Persona 風格：

| ☕️ 港式 Cafe 蛋撻 (`Foodie Leo`) | 🚊 香港日落街景 (`Vibe Master`) |
| :---: | :---: |
| <img src="./public/demo/hk-cafe.jpg" width="320" alt="HK Cafe Demo" /> | <img src="./public/demo/hk-street.jpg" width="320" alt="HK Street Demo" /> |

---

## 如何使用與測試 (How to Use)

1. **打開網站**：前往 [https://social-media-prop.vercel.app/](https://social-media-prop.vercel.app/)（或本地 `http://localhost:3000`）。
2. **選擇相片**：
   - 直接使用預設載入嘅示範相片，或點擊下方 **☕️ 港式 Cafe 蛋撻** / **🚊 香港日落街景** 按鈕切換；亦可以拖放你自己嘅相片。
   - 可選擇 **原圖 / 1:1 正方形 / 4:5 IG 直向** 裁切比例並下載圖片。
3. **生成多風格文案**：
   - 點擊 **一鍵生成全部文案**，系統會同時為 **Foodie Leo (美食)**、**Leo Memory (感性)**、**Vibe Master (氛圍)** 生成對應風格貼文。
   - *(選填)* 如果你想喺公開 Demo 試用真實 Gemini AI 分析你嘅相片，可以喺頂部 **Demo Mode** 橫幅貼上你自己嘅免費 [Google AI Studio Key](https://aistudio.google.com/apikey)（只會暫存於你當前瀏覽器頁面）。
4. **微調濾鏡與預覽**：
   - 喺每張 Persona 卡片切換相片濾鏡（**美食暖調 / 菲林回憶 / 文青氛圍 / 黑白質感**），並點擊右上角圖示預覽 **Instagram**、**Threads** 或 **Facebook Page** 實際排版效果。
5. **模擬／一鍵全平台發佈**：
   - 點擊 **一鍵全平台發佈 (FB + IG + Threads)** 測試發佈流程；如需自訂專屬 Persona，可切換至 **AI Lab**（自動儲存在 `localStorage`）。

```mermaid
flowchart LR
    A["上傳 1 張相片 / Demo Mode"] --> B["套用 Persona 濾鏡 & AI 修圖"]
    B --> C["Gemini 並行生成多風格廣東話文案"]
    C --> D["IG / Threads / FB 即時預覽"]
    D --> E["一鍵全平台發佈 (Publish All)"]
```

---

## 主要功能 (Features)

- **一鍵並行生成文案 (`Batch Generate`)**：同時為多個 Persona（美食、感性、文青氛圍等）生成地道香港粵語、繁體中文、英文或日文貼文。
- **相片風格濾鏡 + AI 修圖**：每個 Persona 可套用專屬濾鏡（美食暖調、菲林回憶、文青氛圍、黑白質感），或使用 Gemini Image 模型進行 AI 風格修圖，並支援 `1:1` / `4:5` 裁切預覽與匯出。
- **一鍵全平台發佈 (`Publish All`)**：支援單獨發佈或一鍵同步發佈到 **Facebook Page**、**Instagram Business** 及 **Threads**（自動共用單次 Vercel Blob 上傳並輪詢媒體處理狀態）。
- **Persona Laboratory**：自訂角色名稱、圖示、漸層配色、語言同 System Prompt，自動儲存在瀏覽器 `localStorage`。
- **即時貼文預覽**：內建 Instagram、Threads、Facebook Page 模擬預覽視窗。

---

## 技術棧 (Tech Stack)

- **Framework**: Next.js 16 (App Router) + React 19
- **Runtime**: Bun / Node.js
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + Framer Motion + Lucide Icons
- **AI Models**: Google Gemini (`gemini-3.5-flash-lite` / `gemini-flash-latest` 文案生成；`gemini-2.5-flash-image` AI 修圖)
- **Media & Social APIs**: Vercel Blob + Meta Graph API v19.0 + Threads API v1.0

---

## 開始使用 (Getting Started)

### 1. 安裝依賴並建立 `.env.local`
```bash
bun install
cp .env.example .env.local
```

### 2. 取得 `.env.local` 所需嘅 API Key 同 Token

#### A. Google Gemini API (`GOOGLE_AI_STUDIO_API_KEY`)
用於 AI 文案生成同 AI 修圖功能：
1. 前往 [Google AI Studio API Keys](https://aistudio.google.com/apikey) 並登入 Google 帳號。
2. 點擊 **Create API key**，選擇或建立一個 Google Cloud 專案。
3. 複製產生嘅 Key（`AIza...` 開頭）並填入 `.env.local`：
   ```env
   GOOGLE_AI_STUDIO_API_KEY=AIza...
   ```

#### B. Vercel Blob (`BLOB_READ_WRITE_TOKEN`)
Instagram 同 Threads API 必須讀取公開 HTTPS 圖片網址（Facebook 專頁除外）：
1. 登入 [Vercel Dashboard](https://vercel.com/dashboard) → 進入 **Storage**。
2. 點擊 **Create Database / Store** → 選擇 **Blob** → 輸入名稱並建立。
3. 打開新建嘅 Blob Store，切換去 **.env.local** 分頁，複製 `BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...` 並貼入 `.env.local`。

#### C. Meta App — Facebook Page & Instagram (`META_ACCESS_TOKEN`, `FACEBOOK_PAGE_ID`, `INSTAGRAM_BUSINESS_ID`)
1. 前往 [Meta for Developers](https://developers.facebook.com/apps/) 建立或打開應用程式（建議選擇 **Business** 類型，並確保啟用 `pages_show_list`、`pages_read_engagement`、`pages_manage_posts`、`instagram_basic`、`instagram_content_publish` 權限）。
2. 在左側 **App settings → Basic** 複製：
   - **App ID** → `NEXT_PUBLIC_FACEBOOK_APP_ID=`
   - **App secret** → `FACEBOOK_APP_SECRET=`
3. 在左側 **Facebook Login (for Business) → Settings → Valid OAuth Redirect URIs** 加入：
   ```text
   http://localhost:3000/api/auth/meta/callback
   ```
4. 啟動伺服器（`bun dev`）後，打開 [http://localhost:3000](http://localhost:3000) → **Platforms** → 點擊 **立即連結 Meta 平台**。
5. 授權完成後，畫面會回傳 JSON，將入面嘅 `access_token`（60 日長期 Token）貼入 `.env.local` 嘅 `META_ACCESS_TOKEN=`，並重啟 `bun dev`。
6. 再到 **Platforms** 點擊 **🔍 探測目前 Token 權限**（或打開 `/api/auth/meta/inspect`），複製顯示嘅：
   - `FB Page ID` → `FACEBOOK_PAGE_ID=`
   - `IG Business ID` → `INSTAGRAM_BUSINESS_ID=`（注意：IG 必須已轉為商業/創作者帳號並連結到該 Facebook 專頁）

#### D. Threads API (`THREADS_ACCESS_TOKEN`)
Threads 在 Meta App 入面有獨立嘅 App ID 同 App Secret：
1. 在 Meta App 左側進入 **Use cases → Access the Threads API → Settings**。
2. 複製 Threads 專屬嘅：
   - **Threads App ID** → `NEXT_PUBLIC_THREADS_APP_ID=`
   - **Threads App Secret** → `THREADS_APP_SECRET=`
3. 在 Threads Settings 嘅 **Redirect Callback URLs** 加入 HTTPS 回呼網址（例如 `https://localhost:3000/api/auth/meta/callback` 或你嘅部署 HTTPS 網址），並同步設定：
   ```env
   THREADS_REDIRECT_URI=https://localhost:3000/api/auth/meta/callback
   ```
4. 若 App 處於開發模式，需先在 **App roles → Roles → Threads Testers** 加入你嘅 Threads 帳號並接受邀請。
5. 在 **Platforms** 點擊 **立即連結 Threads**，授權後將回傳 JSON 嘅 `access_token` 貼入 `THREADS_ACCESS_TOKEN=`，重啟 `bun dev` 即可。

---

### 3. 啟動開發伺服器

```bash
bun dev
```

打開 [http://localhost:3000](http://localhost:3000) 即可開始使用！

---

## 授權條款 (License)

本專案採用 [MIT License](./LICENSE) 開源授權，歡迎 Fork 同二次開發。

---

Made with ❤️ for Hong Kong.

