# 新舊專案對照

本文件說明原 SageFrame 網站與 2027 改版（Nuxt）之間的技術差異、對應關係，
以及重建過程中做出的取捨。

## 1. 專案總覽

| 項目 | 舊站 | 新站（2027 改版） |
| --- | --- | --- |
| 專案路徑 | `D:\Git\Internet2016\SageFrameV3.8\SageFrame_PEDPT` | `D:\Git\PEDPT2027` |
| 技術堆疧 | ASP.NET WebForms + SageFrame V3.8（`*.aspx`、`*.ashx`、CodeBehind） | Nuxt 4 + Vue 3 + TypeScript + `@nuxt/content` |
| 內容來源 | SQL Server（`192.168.10.150:1433`，`connectionstring.config`） | Markdown（`content/*.md`）＋ JSON（`content/data/*.json`），隨版本控管 |
| 頁面路由 | `https://iisinc.sinotech.org.tw/PEDPT/<Page>.aspx` | `https://localhost.sinotech.org.tw/PEDPT2027/<route>/` |
| 產出形式 | ASP.NET 執行期動態產生 | `nuxt generate` 產生純靜態網站（`.output/public`，14 頁，約 6.1MB） |
| 存取驗證 | Windows 整合驗證（IIS） | 靜態站無驗證；需受限的內容改以既有 RDMIS 系統自行驗證 |
| 版面 | `Templates/Sinotech` ＋ `Modules/*` 模組 | `app/layouts/default.vue` ＋ `app/pages/[...slug].vue` ＋ `app/components/*` |
| 資料表元件 | Kendo Grid / RadGrid（伺服器端資料來源） | 純前端表格（`app/components/RegulationsTable.vue`） |

> 舊站共 4306 個檔案，但公開頁面的實際內容全部來自資料庫，
> 原始碼裡沒有文案；因此新版內容必須「從線上站抓 HTML 再轉檔」。

## 2. 頁面對照（首頁 ＋ 選單 14 頁，共 17 個 HTML）

> 下列 17 個舊站頁面都已完成內容重製；但「業務執掌／統計資訊／人才培育」三個分類頁
> 僅是列出子頁的框架頁，導覽列上改為**不可點擊**（`app/utils/nav.ts` 的 `disabled: true`），
> 因此靜態產物只會產生 **14 個頁面**（首頁 ＋ 13 個子頁）。

| 選單 | 舊站頁面 | 新站路由 | 檔案 | 版面（`component`） |
| --- | --- | --- | --- | --- |
| 首頁 | `Home.aspx` | `/` | `content/index.md` | `home` |
| 業務執掌 | （分類頁） | `/about` | `content/about.md` | `children` |
| ├ 歷史沿革 | `Overview.aspx` | `/overview` | `content/overview.md` | 預設（Markdown） |
| ├ 部門執掌 | `Duties.aspx` | `/duties` | `content/duties.md` | 預設（Markdown） |
| └ 組織架構 | `Organization.aspx` | `/organization` | `content/organization.md` | 預設（Markdown） |
| 服務項目 | `Services.aspx` | `/services` | `content/services.md` | `services` |
| 統計資訊 | （分類頁） | `/statistics` | `content/statistics.md` | `children` |
| ├ 資訊環境 | `Information.aspx` | `/information` | `content/information.md` | 預設（Markdown） |
| ├ 專利列表 | `Patents.aspx`（舊站失效） | `/patents` | `content/patents.md` | `patents`（專利 OpenData API） |
| ├ 程式列表 | `Softwares.aspx` | `/softwares` | `content/softwares.md` | `iframe`（RDMIS） |
| ├ 叢書列表 | `Books.aspx` | `/books` | `content/books.md` | `iframe`（RDMIS） |
| └ 論文列表 | `Papers.aspx` | `/papers` | `content/papers.md` | `iframe`（RDMIS） |
| 人才培育 | （分類頁） | `/training` | `content/training.md` | `children` |
| ├ 活動影片 | `Videos.aspx` | `/videos` | `content/videos.md` | `videos` |
| ├ 學習共享平台 | `SharingPlatform.aspx`（舊站失效） | `/sharing-platform` | `content/sharing-platform.md` | `iframe`（SeminarReport） |
| └ 獎學金 | `Scholarships.aspx` | `/scholarships` | `content/scholarships.md` | `scholarships` |
| 外部法規 | `Regulations.aspx` | `/regulations` | `content/regulations.md` | `regulations` |

舊站的分類頁（業務執掌／統計資訊／人才培育）本身是空白內容的框架頁，
新版改為「列出子頁的分類 landing page」（`app/components/ChildPageGrid.vue`），
讓分類頁不再空白；但因內容僅為子頁清單，導覽列上這三項改為**不可點擊**
（`app/utils/nav.ts` 的 `disabled: true`，`SiteHeader.vue` 以 `<span>` 取代連結呈現）。
沒有任何內部連結指向這三個分類頁，`nitro.prerender.crawlLinks` 因此不會產生它們，
靜態產物為 14 頁（首頁 ＋ 13 個子頁）。

## 3. 版面元件對應

| 舊站 | 新站 |
| --- | --- |
| `Templates/Sinotech` 頁首／頁尾 | `app/layouts/default.vue` ＋ `app/components/SiteHeader.vue` / `SiteFooter.vue` |
| `Modules/SinotechMenu` 選單 | `app/utils/nav.ts`（選單結構資料）＋ `SiteHeader.vue` |
| `Modules/CarouselBanner` 輪播 | `app/components/CarouselBanner.vue` |
| 頁面大標 `Spotlight` 圖 | `app/components/PageBanner.vue`（圖檔沿用原站） |
| `Modules/Services` 服務卡 | `app/components/ServicesGrid.vue` ＋ `content/data/services.json` |
| 外部法規 Kendo Grid | `app/components/RegulationsTable.vue` ＋ `content/data/regulations.json` |
| 專利列表（舊站失效） | `app/components/PatentsTable.vue` ＋ `content/data/patents.json`（既有專利 OpenData API） |
| 活動影片清單 | `app/components/VideoGallery.vue` ＋ `content/data/videos.json` |
| 獎學金 3D 輪播 | `app/components/ScholarshipGallery.vue` ＋ `content/data/scholarships.json` |
| RDMIS 內嵌查詢頁 | `app/components/ExternalFrame.vue`（見 `03-rd-iframe.md`） |

## 4. 重建過程中的主要變更（相對舊站）

1. **內容來源改為檔案化**：舊站文案在 DB，新版全部轉成 Markdown／JSON 置於 `content/`，
   內容更新可透過版本控管追溯。
2. **下拉選單版面修正**：舊站主選單為橫向、下拉項目垂直排列；
   新版初版因 `.main-nav ul` 同時受 `display:flex` 影響，被壓成單字直排，
   已改用 `.main-nav > ul` 與 `.submenu li { display: block }` 修正（commit `dcecfb3`）。
3. **子路徑部署**：站點掛載的子路徑集中於根目錄 `site.config.json` 的 `base`（目前 `/PEDPT2027`）。
   `nuxt.config.ts`（`app.baseURL`、favicon）、`app/utils/paths.ts`（`BASE`）都由此讀取；
   內容檔（Markdown／JSON）一律存「站點根相對路徑」（如 `/img/xxx.png`），由前端渲染時補上前綴，
   因此換掛載路徑只需改 `site.config.json` 一個地方。
4. **圖片最佳化**：輪播與照片轉 JPEG、logo 與組織圖等線稿保留 PNG，
   素材總數 38 個，全站產物 6.0MB（見 `02-content-pipeline.md`）。
5. **表格元件簡化**：法規表由 Kendo Grid（需後端資料來源）改為前端可排序的一般表格。
6. **影片改為直接嵌入**：舊站縮圖 CDN 在公司網路不可靠，改為直接嵌入 YouTube iframe。
7. **失效頁面改接既有系統或 API**：
   - 專利列表：舊站 `Patents.aspx` 轉向錯誤頁，2026-11-27 起改由既有專利 OpenData API
     （`https://journal.sinotech.org.tw/Patent/api/opendata/patents`）供應資料，
     建置時抓取成 `content/data/patents.json`；頁面僅列出**維護中**的專利，
     每頁 20 筆並分頁，另提供關鍵字／類型／地區篩選與表頭排序（預設申請日由新到舊）。
   - 學習共享平台：舊站同樣失效，取得正確網址
     （`https://iisinc.sinotech.org.tw/SeminarReport/`）後改為 `iframe` 嵌入既有系統。
8. **公司名稱更正**：正式名稱為「財團法人 中興工程顧問社」。

## 5. Git 沿革（`main` 分支，未設定遠端）

| Commit | 內容 |
| --- | --- |
| `4a4027c` | 以 Nuxt 4 + `@nuxt/content` 重建企劃推廣處網站 |
| `dcecfb3` | 修正主選單下拉清單被 flex 壓成單字直排 |
| `f927e66` | 支援子路徑部署並最佳化圖片素材 |
| `f65a307` | 新增文件：新舊專案對照、內容管線、iframe 說明、已知問題 |
| `3ac8ccb` | 學習共享平台改以 iframe 嵌入既有 SeminarReport 系統 |
| （本次） | 專利列表改以既有專利 OpenData API 建置 |

本專案刻意不建立 GitHub 遠端，僅在本機提交。
