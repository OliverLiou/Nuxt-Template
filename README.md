<div align="center">

# Nuxt Dashboard Starter
*基於 Nuxt 4 與 Nuxt UI v4 的企業級後台儀表板開發樣板*

[特色功能](#特色功能) • [快速開始](#快速開始) • [專案架構](#專案架構) • [核心機制](#核心機制) • [頁面與模組說明](#頁面與模組說明) • [建置與部署](#建置與部署)

⭐ 如果這個樣板對您的開發有幫助，歡迎給予本專案一個 Star！

</div>

---

此專案為一個功能完整、開箱即用的 **Nuxt 4 後台儀表板開發樣板 (Template)**，採 SPA 模式（`ssr: false`）建置。整合了動態側邊欄導航、企業 AD 與一般帳號雙重登入、401 自動換發 Token 與請求重送、集中式 API 封裝、使用者管理與通用異動紀錄抽屜，協助開發者快速啟動並規範化新的企業後台系統。

## 特色功能

- ⚡ **現代化前端架構**：採用 Nuxt 4 (`4.4.8`)、Vue 3 (`3.5.35`)、Nuxt UI v4 (`4.8.2`) 與 Tailwind CSS v4 開發，整合 Pinia 狀態管理與 Zod 表單驗證。
- 🔑 **雙重登入與憑證自動續期**：支援企業 Windows AD 與一般帳號登入，內建全域路由守衛與 `401` 自動換發 Refresh Token 並重送原請求機制。
- 🧭 **動態階層式側邊欄**：透過 `router.getRoutes()` 與頁面 `definePageMeta` 自動組裝階層式選單，支援無實體頁面的虛擬分類父節點與排序控制。
- 🧩 **開箱即用的通用元件**：封裝支援無限捲動與欄位釘選的共用表格（`AppTable`）、由 Pinia 統一控制的全域對話視窗（`BaseModal`），以及可重用的異動紀錄時間軸抽屜（`HistorySlideover`）。
- 🛡️ **集中式 API 封裝與錯誤處理**：透過 `apiEndpoints` 統一管理端點與 DTO 型別，並由 `ApiError` 與 `normalizeApiError` 統一解析錯誤訊息，避免洩漏底層 HTTP 方法與請求 URL。

## 快速開始

### 1. 取得專案原始碼 (Git Clone)
請先確認本機已安裝 Node.js `26.3.0`（詳見 [`.node-version`](./.node-version)），接著將本專案複製到本地端：
```bash
git clone https://github.com/OliverLiou/nuxt-dashboard-starter.git
cd nuxt-dashboard-starter
```

### 2. 安裝相依套件
於專案根目錄執行以下指令安裝依賴套件：
```bash
npm install
```

### 3. 設定環境參數
在專案根目錄建立或編輯 `.env` 檔案，設定後端 API 位址：
```dotenv
NUXT_PUBLIC_ORIGIN=http://localhost:5001
NUXT_PUBLIC_API_BASE=${NUXT_PUBLIC_ORIGIN}/api
```

> [!NOTE]
> `nuxt.config.ts` 中的 `runtimeConfig.public.apiBase` 會由 `NUXT_PUBLIC_API_BASE` 環境變數覆寫。預設範例位址（`http://localhost:5001/api`）可直接搭配 `dotnet-webapi-starter` 後端樣板使用。

### 4. 啟動開發伺服器
執行開發模式：
```bash
npm run dev
```
專案預設會啟動於 `http://localhost:3000`。未登入狀態下開啟受保護頁面時，全域路由中介層會自動導向登入頁面（`/login`）。

## 專案架構

本專案遵循 Nuxt 4 `app/` 目錄慣例與清晰的功能分層設計：

```text
├── app/
│   ├── assets/css/
│   │   └── main.css                     # Tailwind CSS 與 @nuxt/ui 樣式入口
│   ├── components/
│   │   ├── user/
│   │   │   ├── Form.vue                 # 管理員建立／編輯使用者表單
│   │   │   └── ProfileEditModal.vue     # 個人資料編輯與大頭貼上傳彈窗
│   │   ├── AppTable.vue                 # 封裝 UTable 的共用表格（無限捲動、總筆數列）
│   │   ├── BaseModal.vue                # 全域 Alert／Confirm 對話視窗元件
│   │   ├── HistoryChangeList.vue        # 異動欄位新舊值對照列表
│   │   ├── HistorySlideover.vue         # 通用異動紀錄側邊抽屜
│   │   ├── HistoryTimeline.vue          # 異動紀錄時間軸容器
│   │   └── HistoryTimelineItem.vue      # 單筆異動事件卡片
│   ├── composables/
│   │   ├── useAPI.ts                    # 綁定 $api 實例的 createUseFetch 封裝
│   │   └── useTableInfiniteScroll.ts    # 表格與捲動容器的無限捲動邏輯
│   ├── layouts/
│   │   └── dashboard.vue                # 儀表板佈局與動態側邊欄導航
│   ├── middleware/
│   │   └── auth.global.ts               # 全域登入驗證與使用者資料初始化守衛
│   ├── pages/
│   │   ├── settings/
│   │   │   └── users.vue                # 系統設定 > 使用者管理頁面
│   │   ├── index.vue                    # 首頁
│   │   └── login.vue                    # 企業 AD／一般帳號雙重登入頁面
│   ├── plugins/
│   │   └── api.ts                       # $api 實例、Bearer Token 注入與 401 自動換發重送
│   ├── stores/
│   │   ├── system.ts                    # 全域對話視窗狀態管理
│   │   └── user.ts                      # 登入使用者資訊與角色清單狀態管理
│   ├── types/
│   │   └── ofetch.d.ts                  # ofetch FetchOptions 型別擴充（authMode 等）
│   ├── utils/
│   │   ├── apiEndpoints.ts              # 集中式 API 端點目錄與 DTO 型別定義
│   │   ├── apiError.ts                  # ApiError 類別與錯誤正規化工具
│   │   ├── changeLog.ts                 # 異動動作對應、欄位值格式化與摘要產生
│   │   ├── formatDate.ts                # 本地日期時間格式化工具（YYYY-MM-DD HH:mm）
│   │   └── userSchemas.ts               # 使用者與個人資料 Zod 驗證 Schema
│   └── app.vue                          # 根元件（掛載 UApp、NuxtLayout 與全域 BaseModal）
├── public/                              # 靜態資源
├── .node-version                        # 指定 Node.js 版本 (26.3.0)
├── nuxt.config.ts                       # Nuxt 專案設定檔
└── package.json                         # 專案相依套件與執行腳本
```

## 核心機制

### 1. 動態側邊欄導航 (`dashboard.vue`)
側邊欄選單會透過 `router.getRoutes()` 自動彙整已註冊頁面，無需手動維護靜態導航清單。於頁面中設定 `definePageMeta` 即可自動顯示並依 `order` 排序：

```ts
definePageMeta({
  layout: 'dashboard',
  parentId: 'system-settings', // 選填：掛載至指定虛擬父節點下；省略則顯示於根層級
  title: '使用者管理',
  icon: 'i-lucide-users',
  order: 1
})
```

若需要無實體頁面的折疊分類群組，可於 [`app/layouts/dashboard.vue`](./app/layouts/dashboard.vue) 的 `virtualParents` 陣列中新增父節點；未包含任何子項目的虛擬節點會自動隱藏。

### 2. 身分驗證與 401 自動換發 (`plugins/api.ts`)
專案透過 Cookie 分別管理 `access_token` 與 `refresh_token`，並結合全域守衛 [`app/middleware/auth.global.ts`](./app/middleware/auth.global.ts) 與自訂 `$api` 外掛處理完整認證生命週期：

- **初始狀態還原**：重新整理頁面時，若 Cookie 具備 `access_token` 但 Pinia 尚未載入使用者資料，中介層會自動呼叫 `/User/UserProfile` 補齊狀態。
- **併發換發去重**：多個受保護 API 同時收到 `401` 時，會共用同一個 `refreshPromise` 執行 `/Auth/RefreshToken`，避免重複換發。
- **自動重送請求**：換發成功後更新 Cookie 並自動重送原請求一次；若 Refresh Token 失效（`400` / `401` / `403`）或重試仍回傳 `401`，則統一清除憑證、彈出憑證失效提示並導向 `/login`。

[`app/types/ofetch.d.ts`](./app/types/ofetch.d.ts) 定義了三種請求認證模式（`authMode`）：
- **`protected`**（預設）：自動附帶 `Authorization: Bearer <access_token>`，支援 `401` 自動換發與重送。
- **`public`**：不附帶 Token，亦不觸發自動換發（適用於登入 API）。
- **`refresh`**：專供換發 Token 使用，不附帶 Token 且不遞迴重試。

> [!IMPORTANT]
> 新增免驗證端點（如登入、忘記密碼等）時，請務必於 `apiEndpoints` 的 `options` 中明確標記 `authMode: 'public'`，避免收到 `401` 時觸發 Token 換發與強制登出流程。

### 3. 通用異動紀錄抽屜 (`HistorySlideover.vue`)
為方便各業務模組重用稽核軌跡介面，專案將異動紀錄抽屜抽離為通用元件：
- 支援分頁載入與捲動到底自動載入更多（複用 `useTableInfiniteScroll`）。
- 開啟或切換查詢對象時透過 `AbortController` 自動取消尚未完成的舊請求，避免競態覆寫畫面。
- 透過 [`app/utils/changeLog.ts`](./app/utils/changeLog.ts) 依後端回傳的 `Action`（`Create` / `Update` / `Delete`）與 `ValueType`（`text` / `boolean` / `datetime` / `number`）自動產生事件摘要並格式化異動前後數值。

> [!TIP]
> 未來若需為其他資料表新增異動紀錄抽屜，只需於 `apiEndpoints.changeLog` 新增對應查詢方法，並傳入 `<HistorySlideover :entity-key="..." :request="..." />` 即可直接套用。

## 頁面與模組說明

專案內建以下核心頁面與可重用模組：

### 1. 登入模組 (`/login`)
- 提供 **企業 AD 登入**（`POST /Auth/AdLogin`）與 **一般帳號登入**（`POST /Auth/Login`）雙頁籤切換。
- 搭配 Zod 驗證與表單狀態控管，切換頁籤時自動清除先前的錯誤提示。

### 2. 使用者管理模組 (`/settings/users`)
- **分頁搜尋與無限捲動**：透過 `AppTable` 串接 `GET /User/FindUsers/{currentPage}/{pageSize}`，支援關鍵字查詢、左側／右側欄位釘選與總筆數顯示。
- **建立與編輯使用者**：右側 `UDrawer` 內嵌 `UserForm`，支援管理員建立帳號、編輯基本資料、切換啟用狀態與透過 `CheckboxGroup` 指派角色權限。
- **檢視異動紀錄**：從操作選單開啟 `HistorySlideover`，查閱指定使用者的歷史變更時間軸與欄位明細。

### 3. 個人資訊與全域對話視窗
- **個人資訊編輯 (`ProfileEditModal.vue`)**：可從側邊欄底部使用者選單開啟，支援修改姓名、電話與上傳大頭貼（上限 5 MB，支援 `jpg`、`jpeg`、`png`、`webp`），並具表單變更偵測（Dirty Check）。
- **全域對話視窗 (`useSystemStore`)**：透過 `systemStore.openModal({ mode, title, description })` 即可開啟 `alert` 或 `confirm` 視窗，同時支援 `await` 取得確認結果或傳入 `onConfirm` / `onCancel` 回呼函式。

### 4. API 端點對接目錄 (`apiEndpoints.ts`)
- **`apiEndpoints.auth`**：`login`、`adLogin`、`refreshToken`。
- **`apiEndpoints.user`**：`getUserProfile`、`findUsers`、`updateMyProfile`、`createUserByAdmin`、`updateUserByAdmin`、`uploadAvatar`、`getRoles`。
- **`apiEndpoints.changeLog`**：`findUserChangeLog`。
- **`apiEndpoints.data`**：對應範例實體 `Table1` 的 CRUD 與分頁查詢端點。

## 建置與部署

本專案提供標準 Nuxt 建置與預覽腳本：

```bash
# 建置正式環境輸出
npm run build

# 產生純靜態部署檔案（SPA 靜態託管）
npm run generate

# 本機預覽正式環境建置結果
npm run preview
```

> [!NOTE]
> 由於專案採用 SPA 模式（`ssr: false`），執行 `npm run build` 或 `npm run generate` 前請確認已於 `.env` 或 CI/CD 環境中設定正確的 `NUXT_PUBLIC_API_BASE`。
