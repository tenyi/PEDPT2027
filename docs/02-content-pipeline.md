# 內容建置管線

舊站（ASP.NET + SQL Server）的文案全部存於資料庫，原始碼中不存在。
因此新版內容採取「抓取線上站 → 解析 → 轉檔」的一次性管線，
之後日常更新直接編輯 `content/` 內的 Markdown／JSON 即可。

## 1. 管線總覽

```
線上舊站 (iisinc.sinotech.org.tw/PEDPT/*.aspx)
        │  1. scrape-analyze.mjs   （Windows 整合驗證抓 HTML + cheerio 解析）
        ▼
.scratch/raw/*.html  →  .scratch/pages/*.json
        │  2. build-content.mjs    （turndown 轉 Markdown、組 frontmatter、下載圖片）
        ▼
content/*.md  +  content/data/*.json  +  public/img/*
        │  3. optimize-images.mjs / swap-optimized-images.mjs （sharp 最佳化）
        ▼
public/img/*（已最佳化）
        │  4. fetch-patents.mjs     （既有專利 OpenData API → content/data/patents.json）
        ▼
content/data/patents.json
        │  5. bun run generate （nuxt generate，含 crawlLinks）
        ▼
.output/public/*.html  （14 頁靜態網站）
```

## 2. 步驟說明

### 2.1 抓取與解析 — `scripts/scrape-analyze.mjs`

舊站受 IIS 保護，匿名存取會被 302 導向 `Login.aspx` 再回 401；
需使用 Windows 整合驗證（Kerberos/Negotiate）：

```bash
curl.exe -s --negotiate -u ':' \
  -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) ..." \
  -o out.html "https://iisinc.sinotech.org.tw/PEDPT/Home.aspx"
```

重點：

- 舊站入口為 `/PEDPT/Home.aspx`；`/PEDPT/` 根路徑回 `Page Not Found`。
- 內容區塊選擇器：`#sfMiddlemaincurrent` → 第一個 `.sfModulecontent`。
- 輪播位於 `#sfBanner .carousel-inner .item`；頁面大標為 `img[src*=Spotlight]`。
- 解析結果寫入 `.scratch/pages/*.json`，供下一步轉檔使用。

### 2.2 轉檔與素材下載 — `scripts/build-content.mjs`

- 以 `cheerio` 解析、`turndown`（gfm 外掛）轉 Markdown。
- `META` 表集中定義每頁的 `title` / `order` / `component` / `children` / `iframe` / `banner`，
  也是選單與版面分派依據；新增或調整頁面主要改這個表。
- 圖片檔名保留原站命名規則的雜湊前綴（例：`pedpt-modules-carouselbanner-images-1.-50-ab7adb.jpg`），
  `fetchImage` 會優先沿用既有 `.jpg` / `.png` 檔名，避免每次重跑產生不同檔名。
- **注意**：內容檔（Markdown／JSON）內的圖片路徑一律存「站點根相對路徑」（如 `/img/xxx.png`），
  不含掛載前綴；前綴由根目錄 `site.config.json` 與前端 `app/utils/paths.ts` 統一處理，
  因此產生內容的腳本不必知道站點掛在哪個路徑。

### 2.3 圖片最佳化 — `scripts/optimize-images.mjs` + `scripts/swap-optimized-images.mjs`

- 輪播與照片（實拍影像）轉 JPEG；logo、組織圖等線稿圖保留 PNG（避免銳化失真）。
- 產物先寫到 `public/img-opt/`，再由 `swap-optimized-images.mjs` 覆寫回 `public/img/`。
- 早期版本曾因副檔名重複產生 `*.png.png` 檔，已修正並清除 38 個殘留檔。
- 重建前務必清空 `.output`，避免舊產物殘留。

### 2.4 抓取專利資料 — `scripts/fetch-patents.mjs`

專利列表不來自舊站，改由公司既有的專利 OpenData API 供應（免驗證）：

```bash
bun run fetch:patents                       # 全部專利
bun run scripts/fetch-patents.mjs --maintain=true    # 只取維護中
bun run scripts/fetch-patents.mjs --maintain=false   # 只取未維護
```

端點：

| 用途 | URL |
| --- | --- |
| 全部專利 | `https://journal.sinotech.org.tw/Patent/api/opendata/patents` |
| 只取維護中 | `.../patents?maintain=true` |
| 只取未維護 | `.../patents?maintain=false` |
| 單筆（依序號） | `.../patents/1` |

產出 `content/data/patents.json`（含 `api`／`source`／`fetchedAt`／`total`／`items`），
日期統一轉為 `YYYY-MM-DD`。靜態站不於瀏覽時呼叫 API，更新資料需重跑本腳本後再 `bun run generate`。

目前資料：64 筆（維護中 37、未維護 27）。

### 2.5 建置

```bash
bun install
bun run generate        # 產出 .output/public（33 routes / 14 頁 / 約 6.1MB）
bunx nuxi typecheck     # 型別檢查（需 typescript@^5.9 + vue-tsc）
```

`nuxt.config.ts` 以 `nitro.prerender.crawlLinks = true` 沿站內連結自動展開所有路由。

## 3. 內容檔格式

### 3.1 頁面 Markdown（`content/*.md`）

```markdown
---
title: "程式列表"
order: 33
component: "iframe"
iframe: "https://iisinc.sinotech.org.tw/RDMIS/RDProgramQuery2.aspx"
height: 620
banner: "/img/pedpt-images-spotlight-softwaretitle-e6de6d.jpg"
---
```

frontmatter 欄位定義於 `content.config.ts`：

| 欄位 | 用途 |
| --- | --- |
| `title` | 選單顯示名稱 |
| `order` | 選單排序（越小越前面） |
| `component` | 版面配置：`home` / `children` / `services` / `iframe` / `videos` / `regulations` / `patents` / `scholarships` |
| `banner` | 頁面大標圖 |
| `children` | 分類頁所屬子頁清單（路由） |
| `iframe` | 需嵌入的外部系統網址 |
| `height` | iframe 高度（預設 620） |

### 3.2 結構化資料（`content/data/*.json`）

| 檔案 | 內容 | 筆數 |
| --- | --- | --- |
| `carousel.json` | 首頁輪播 | 15 |
| `services.json` | 服務卡片 | 8 組 |
| `regulations.json` | 外部法規 | 7（外部連結法規） |
| `videos.json` | YouTube 影片 | 7 |
| `scholarships.json` | 獎學金照片 | 7 |
| `patents.json` | 專利清單（既有專利 OpenData API，全部 64 筆） | 64（頁面僅顯示維護中 37 筆） |
| `site.json` | 站點基本資料 | — |
| `softwares.json` / `books.json` / `papers.json` | RD 三頁的查詢系統參數 | — |

## 4. 素材清單（`public/img/`，共 39 個檔）

- 輪播照片 15 張（JPEG）：`pedpt-modules-carouselbanner-images-*.jpg`
- 頁面大標 12 張（JPEG）：`*-spotlight-*.jpg`（含專利頁大標 `images-spotlight-patentstitle-*.jpg`，
  素材取自舊站原始碼 `images/Spotlight/PatentsTitle.png`）
- 獎學金照片 7 張（JPEG）：`modules-scholarships-images-scholarships_1*.jpg`
- 內容內嵌圖 4 張（PNG）：`modules-overview-*`、`modules-duties-*`、`modules-information-*`、`modules-organization-*`
- 網站 logo（PNG）：`modules-sinotechmenu-images-pedpt_logo-*.png`
- `favicon.ico`
