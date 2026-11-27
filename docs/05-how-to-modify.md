# 05-修改方式（維護手冊）

本文件說明這個網站**改了什麼要去哪裡改**，涵蓋站點路徑、內容、版面、新增頁面、資料更新與發布。
新接手維護的人先看這份，再看其他文件。

---

## 1. 改站點掛載路徑（唯一設定處）

全站只有一個地方決定「網站掛在哪個路徑」：

```
site.config.json
{
  "base": "/PEDPT"
}
```

改這一個值即可，會連帶影響：

| 影響範圍 | 機制 |
| --- | --- |
| 站內路由、內部連結 | `nuxt.config.ts` 的 `app.baseURL` 由此讀取，NuxtLink 自動帶前綴 |
| 網站圖示（favicon） | `nuxt.config.ts` 的 `head.link` 由此組出 |
| 圖片素材路徑 | `app/utils/paths.ts` 的 `asset()` 補上前綴 |
| 站內連結路徑 | `app/utils/paths.ts` 的 `link()` 補上前綴（`http(s):`、`mailto:` 原樣返回） |
| Markdown 內文圖片與連結 | `nuxt.config.ts` 的 `content:file:afterParse` hook 在解析後補上前綴 |

**步驟**

1. 改 `site.config.json` 的 `base`
2. `bun run generate`
3. 伺服器端也要對齊：IIS 虛擬目錄／應用程式別名必須與 `base` 相同，否則靜態檔會 404

> 目前 `base` 為 `/PEDPT`，與舊站同一路徑 —— 部署後即**取代**舊站 `/PEDPT` 的內容，
> 部署前請先備份舊站台端檔案（`D:\Git\Internet2016\SageFrameV3.8\SageFrame_PEDPT` 為原始碼參考）。
> 舊站路徑下的靜態素材（如 `Modules/Services/pdf/請合法使用資訊軟體.pdf`）已複製到新站的 `public/files/`。

> 內容檔（`content/*.md`、`content/data/*.json`）**不含**前綴，一律存站點根相對路徑
> （如 `/img/xxx.png`、`/files/xxx.pdf`），因此換路徑不需要改任何內容檔。

---

## 2. 改內容

| 想改的東西 | 位置 | 備註 |
| --- | --- | --- |
| 各頁文字內容 | `content/<slug>.md` 的正文（Markdown） | 直接編輯即可，`bun run generate` 後生效 |
| 頁面標題、排序、大標圖 | `content/<slug>.md` 的 frontmatter | `title`／`order`／`banner` |
| 頁面呈現方式 | frontmatter 的 `component` | 見下表 |
| 首頁輪播 | `content/data/carousel.json` | `src` 為站點根相對路徑 |
| 服務項目卡片 | `content/data/services.json` | 卡片底色沿用原站 |
| 外部法規表 | `content/data/regulations.json` | 前端可排序 |
| 活動影片 | `content/data/videos.json` | 直接嵌入 YouTube |
| 獎學金照片圖庫 | `content/data/scholarships.json` | |
| 專利列表 | `content/data/patents.json` | **由 API 抓取產生，勿手改**（見第 6 節） |

> `content/data/` 另有 `books.json`、`papers.json`、`softwares.json`（早期解析 RDMIS 表格的殘留）
> 與 `site.json`（品牌資訊），現行頁面**未使用**，修改它們不會影響網站呈現。

**frontmatter 可用的 `component`**

| 值 | 用途 | 對應元件 |
| --- | --- | --- |
| `home` | 首頁 | `app/pages/index.vue` + `CarouselBanner` |
| `children` | 分類頁（列出子頁） | `ChildPageGrid` |
| `services` | 服務項目 | `ServicesGrid` |
| `videos` | 活動影片 | `VideoGallery` |
| `regulations` | 外部法規 | `RegulationsTable` |
| `patents` | 專利列表 | `PatentsTable` |
| `scholarships` | 獎學金 | `ScholarshipGallery` |
| `iframe` | 嵌入既有外部系統 | `ExternalFrame` |
| （不填） | 一般文字頁 | `ContentRenderer` |

---

## 3. 改版面與樣式

| 想改的東西 | 位置 |
| --- | --- |
| 全站樣式（色彩、間距、版面） | `app/assets/css/main.css` |
| 頁首（Logo、導覽） | `app/components/SiteHeader.vue` |
| 頁面大標 | `app/components/PageBanner.vue` |
| 首頁輪播 | `app/components/CarouselBanner.vue` |
| 各頁專屬元件 | `app/components/*.vue` |
| 版面配置（頁首／內容） | `app/layouts/default.vue` |
| 選單項目與順序 | `app/utils/nav.ts` |
| 選單項不可點擊 | `app/utils/nav.ts` 該項設 `disabled: true`（`SiteHeader.vue` 會以 `<span>` 取代連結，樣式不變、下拉仍可展開） |
| 內容頁的版面分派 | `app/pages/[...slug].vue` |

---

## 4. 新增或刪除頁面

1. 在 `content/` 新增 `<slug>.md`，frontmatter 至少要有 `title`、`order`；
   有子頁的分類頁再加 `component: children` 與 `children: [子頁slug…]`。
2. 若頁面需要大標圖，把圖片放進 `public/img/`，並在 frontmatter 寫 `banner: "/img/xxx.png"`。
3. 選單：需出現在導覽列的頁面，請同步更新 `app/utils/nav.ts`。
4. `bun run generate`（`nitro.prerender.crawlLinks` 會沿著連結自動產出所有頁面）。

> 注意：**沒有任何內部連結指向的頁面不會被產生**。
> 目前「業務執掌／統計資訊／人才培育」三個分類頁因導覽列項目不可點擊（`disabled: true`），
> 沒有連結指向，故不列入靜態產物（14 頁）。若日後要讓它們重新出現，
> 把 `disabled` 改回 `false` 或在別處連过去即可。

---

## 5. 圖片與檔案

- 圖片放 `public/img/`，檔名沿用 `scripts/build-content.mjs` 產生的格式（slug 化＋雜湊後綴）。
- 非圖片檔（例如 PDF）放 `public/files/`，連結寫成站點根相對路徑（如 `/files/legal-software-use.pdf`）。
- 最佳化原則：輪播與照片轉 JPEG，logo、組織圖等線稿保留 PNG
  （`scripts/optimize-images.mjs` + `scripts/swap-optimized-images.mjs`）。
- 檔名盡量用 ASCII：非 ASCII 檔名在部分 IIS 設定下需要額外 URL 編碼設定，容易失效。

---

## 6. 更新專利資料

專利資料由既有專利 OpenData API 於建置時抓取，不在瀏覽時呼叫：

```bash
bun run fetch:patents          # 抓全部（維護中＋未維護）
bun run fetch:patents -- --maintain=true   # 只抓維護中的
bun run generate
```

- API：`https://journal.sinotech.org.tw/Patent/api/opendata/patents`（免驗證）
- 產出：`content/data/patents.json`
- 頁面預設只顯示 `maintain: true` 的專利、每頁 20 筆、依申請日由新到舊

---

## 7. 從原站重新抓內容（管線）

原站文案存於 SQL 資料庫、不在原始碼中，只能從線上站抓。完整流程見
[02-content-pipeline.md](./02-content-pipeline.md)，摘要：

```bash
bun run scripts/scrape-analyze.mjs    # 1. 抓取＋解析（需 Windows 整合驗證）
bun run scripts/build-content.mjs     # 2. 轉 Markdown／JSON＋下載圖片
bun run scripts/optimize-images.mjs   # 3. 圖片最佳化
bun run scripts/swap-optimized-images.mjs
bun run fetch:patents                 # 4. 專利資料
bun run generate                      # 5. 產出靜態站
```

> ⚠️ `build-content.mjs` 會**覆寫** `content/*.md` 與 `content/data/*.json`。
> 已在這些檔案做過的人工修訂（聯絡資訊、文字微調）會被蓋掉，
> 重要修訂請另存於版本控管並在重跑後重新套用。

---

## 8. 建置、預覽與發布

```bash
bun install
bun run dev          # 開發伺服器
bun run generate     # 產出靜態站到 .output/public
bun run preview      # 預覽產物
```

- 型別檢查：`bunx nuxi typecheck`（應為 0 error）
- 產物：`.output/public`（14 頁：首頁 ＋ 13 個子頁，約 6.1MB）
- **注意**：`nuxt preview` 會鎖住 `.output`，重新建置前要先停止 preview 行程，
  否則 `nuxt generate` 會出現 `EBUSY: resource busy or locked`。
- 正式部署：把 `.output/public` 內容放到伺服器對應路徑（需與 `site.config.json` 的 `base` 一致）。
  部署前請一併確認 [04-known-issues.md](./04-known-issues.md) 的發布待確認事項。
- `nuxt generate` 只會產生靜態產物（`.output/public`），**不含** `.output/server`；
  若要用 `bun run preview` 預覽，需先執行 `bun run build`（會產生 server 產物）。
- 另有 `scripts/serve-static.mjs`（`bun run scripts/serve-static.mjs [port]`）可用 Bun 起簡易靜態伺服器
  直接看 `.output/public`，適合快速檢視產出的 HTML；但它以網站根目錄提供服務，
  站點素材都帶 `/PEDPT` 前綴，因此完整瀏覽仍以 `bun run preview` 或正式伺服器為準。

---

## 9. 自動化測試

```bash
bun run test          # 執行全部測試（Vitest）
bun run test:watch    # 監看模式
```

| 測試檔 | 驗證的業務意圖 |
| --- | --- |
| `tests/nav.spec.ts` | 選單資料層：三個分類項必須 `disabled: true`、實質內容頁必須可點擊、子頁不得被停用 |
| `tests/site-header.spec.ts` | 模板層：分類項不得被渲染成 `<a>`、下拉清單仍存在且子頁可點擊、導覽列不得出現指向分類落地頁的連結 |
| `tests/build-output.spec.ts` | 產物層：靜態產出的 HTML 中分類標題不是連結、三個分類落地頁未被產生（需先 `bun run generate`，未建置時會略過） |

**新增測試注意事項**

- 測試檔放 `tests/`，副檔名 `*.spec.ts`，`vitest.config.ts` 已設定 `~/`（app/）與 `~~/`（根目錄）別名。
- 元件測試使用 `@vue/test-utils`；Nuxt 的自動匯入（`ref`／`watch`／`useRoute`）與 `NuxtLink`
  在測試中以等價的輕量替身提供，避免為測試啟動整套 Nuxt 執行環境。
- 測試應驗證「業務意圖」而非實作細節：例如把分類項改回可點擊時，
  `nav.spec.ts` 與 `site-header.spec.ts` 都必須失敗。

---

## 10. 版本控管

- 分支：`main`，**不建立遠端倉庫**，僅在本機 commit。
- 變更前先看 `git status`，避免把 `.output/`、`.scratch/`、`node_modules/` 納入版控。
- 內容與樣式的變更建議分開提交，方便日後回溯。

---

## 11. 常見問題

| 症狀 | 原因與處理 |
| --- | --- |
| 圖片 404 | 內容檔的路徑是否為站點根相對路徑（如 `/img/xxx.png`）？若寫成絕對路徑會漏掉掛載前綴 |
| 改了 `site.config.json` 但沒生效 | 是否重新 `bun run generate`？伺服器虛擬目錄是否也跟著改？ |
| `EBUSY: resource busy or locked` | 還在跑 `nuxt preview`，先停止再重新建置 |
| 內頁出現但選單沒有 | 需同步更新 `app/utils/nav.ts` |
| iframe 頁面空白 | RDMIS／SeminarReport 回應 `X-Frame-Options: SAMEORIGIN`，須與本系統同網域部署（見 [03-rd-iframe.md](./03-rd-iframe.md)） |
| 抓不到原站內容 | 需在公司內網並通過 Windows 整合驗證 |

---

## 12. 文件維護

改了路徑、檔名或內容後，文件裡的連結可能會失效。檢查指令：

```bash
bun run check:docs
```

腳本會檢查三件事：

1. 所有 Markdown 文件的相對連結（`./xx.md`）是否指向存在的檔案
2. 文件中提到的專案路徑（反引號內的 `app/`、`content/`、`scripts/`、`public/`…）是否存在
3. 產物 `.output/public` 內的站內連結（`href`／`src`）是否都指向實際存在的檔案

範例佔位路徑（如 `/img/xxx.png`）與執行期才會產生的暫存目錄（如 `public/img-opt`）會自動略過。
新增文件後，請把檔名補進 `scripts/check-docs-links.mjs` 的 `DOC_FILES` 清單。
