# 已知問題與待辦

記錄目前無法完成或需要外部資源才能推進的項目，以及已知的使用限制。

## 1. 阻塞項目（需使用者提供資料或權限）

目前已無阻塞項目。先前兩項待解問題的處理結果：

- **專利列表（`/patents`）— 已解決（2026-11-27）**
  - 舊站 `Patents.aspx` 轉向 GenericErrorPage、DB `192.168.10.150:1433` 不可達等問題已不重要。
  - 改用既有專利 OpenData API
    （`https://journal.sinotech.org.tw/Patent/api/opendata/patents`，免驗證）
    於建置時抓取資料，產出 `content/data/patents.json`（64 筆），頁面提供篩選與排序。
  - 更新指令：`bun run fetch:patents` → `bun run generate`。
- **學習共享平台（`/sharing-platform`）— 已解決（2026-11-27）**
  - 取得正確網址 `https://iisinc.sinotech.org.tw/SeminarReport/`，改以 iframe 嵌入既有系統。

### 1.1 內外網存取差異（iframe 四頁）

- 程式／叢書／論文／學習共享平台四頁以 iframe 內嵌 RDMIS 與 SeminarReport，
  該系統需公司內網與公司帳號，且回應 `X-Frame-Options: SAMEORIGIN`，
  必須與本系統同網域部署才會顯示（正式部署同屬 `iisinc.sinotech.org.tw`，符合此條件）。
  詳見 `03-rd-iframe.md`。

## 2. 環境與流程限制

- **抓取需整合驗證**：舊站需 Windows 整合驗證（`curl --negotiate -u ':'`），
  在未加入公司網域的機器上無法抓取內容。
- **DB 不可達**：本機無法直連 `192.168.10.150:1433`，內容更新須在內網環境執行管線。
- **舊站根路徑 401**：本機測試伺服器僅開放單一子路徑（需與 `site.config.json` 的 `base` 對齊），
  根路徑 `/` 回 401；本機驗證新路徑時需一併調整伺服器的虛擬目錄設定。
- **Nuxt dev server 鎖**：若已有 dev server 執行中，`bun run dev` 會提示
  「Another Nuxt dev server is already running」，需先停止前一個行程。
- **重建前清空 `.output`**：避免舊版殘留檔案混進產物。

## 3. 內容與資料維護提醒

- 輪播、影片、獎學金等資料若於 RDMIS 或原站更新，須重跑
  `scrape-analyze.mjs` → `build-content.mjs` → 圖片最佳化 → `generate`。
- 專利資料更新：重跑 `bun run fetch:patents` → `bun run generate`。
- `scripts/build-content.mjs` 的 `META` 與 `content/*.md` 的 frontmatter 需保持一致。
- 路徑前綴只需改一處：根目錄 `site.config.json` 的 `base`（目前 `/PEDPT`）。
  `nuxt.config.ts`、`app/utils/paths.ts` 都由此讀取；內容檔存的是站點根相對路徑，不含前綴。
  舊內容檔若帶前綴，可用 `bun run scripts/migrate-content-base.mjs` 一次性去除（可重複執行）。

## 4. 正式發布待確認事項

- 正式發布前需確認：
  - 部署位置（`/PEDPT/` 子路徑，與舊站同一路徑，部署後即取代舊站內容）。
  - iframe 四頁（RD 三頁＋學習共享平台）的呈現方式（見 `03-rd-iframe.md`）。
  - 公司正式名稱「財團法人 中興工程顧問社」的版面呈現是否需調整。
- 本專案目前僅在本機提交，**未**設定 GitHub 遠端。

## 5. 已完成並驗證的項目

- `bunx nuxi typecheck`：0 error。
- `bun run generate`：33 routes / 14 頁 / 約 6.1MB。
- Chrome DevTools 逐頁視覺驗證：首頁、服務項目、歷史沿革、外部法規、活動影片、
  獎學金、專利列表，以及 390px 寬度行動版。
- 專利頁互動驗證（Chrome DevTools 實際操作）：維護中 37 筆、第 1 頁 20 筆（申請日 2025-01-12→2019-10-21）、
  第 2 頁 17 筆（2019-06-05→2011-06-13）、共 2 頁；表頭點擊可切換排序方向，
  篩選變動時自動回到第 1 頁。
- 本機 `https://localhost.sinotech.org.tw/PEDPT/` 所有資源與子頁回 200。
- 圖片引用檢查：39 個素材全數有檔，0 缺檔。
