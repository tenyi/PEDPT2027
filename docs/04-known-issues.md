# 已知問題與待辦

記錄目前無法完成或需要外部資源才能推進的項目，以及已知的使用限制。

## 1. 阻塞項目（需使用者提供資料或權限）

### 1.1 專利列表（`/patents`）

- 現況：舊站 `Patents.aspx` 轉向 GenericErrorPage，無法取得任何資料；
  新版頁面以 `component: notice` 顯示失效說明。
- 已嘗試且失敗：
  - 直接連線 DB `192.168.10.150:1433` — 從本機 TCP 不可達。
  - 猜測候選路徑 `/RDMIS/PatentsQuery2.aspx` 等 — 皆回 404。
- 需要：可存取的專利資料來源（DB 連線權限、匯出檔，或 RDMIS 專利查詢頁的正確網址）。

### 1.2 學習共享平台（`/sharing-platform`）

- 現況：舊站 `SharingPlatform.aspx` 同樣轉向錯誤頁，無靜態內容可抓；
  新版頁面以 `component: notice` 顯示失效說明。
- 需要：該平台的可存取網址或內容匯出。

### 1.3 內外網存取差異（RD 三頁）

- 程式／叢書／論文三頁以 iframe 內嵌 RDMIS，該系統需公司內網與公司帳號。
- 外網訪客會看到空白，詳見 `03-rd-iframe.md`。

## 2. 環境與流程限制

- **抓取需整合驗證**：舊站需 Windows 整合驗證（`curl --negotiate -u ':'`），
  在未加入公司網域的機器上無法抓取內容。
- **DB 不可達**：本機無法直連 `192.168.10.150:1433`，內容更新須在內網環境執行管線。
- **舊站根路徑 401**：本機測試伺服器僅開放 `/PEDPT2027/` 子路徑，根路徑 `/` 回 401。
- **Nuxt dev server 鎖**：若已有 dev server 執行中，`bun run dev` 會提示
  「Another Nuxt dev server is already running」，需先停止前一個行程。
- **重建前清空 `.output`**：避免舊版殘留檔案混進產物。

## 3. 內容與資料維護提醒

- 輪播、影片、獎學金等資料若於 RDMIS 或原站更新，須重跑
  `scrape-analyze.mjs` → `build-content.mjs` → 圖片最佳化 → `generate`。
- `scripts/build-content.mjs` 的 `META` 與 `content/*.md` 的 frontmatter 需保持一致。
- 路徑前綴 `/PEDPT2027` 有三處必須同步：
  `nuxt.config.ts`（`app.baseURL`）、`app/utils/paths.ts`（`BASE`）、
  `scripts/build-content.mjs`（`BASE`）。

## 4. 正式發布待確認事項

- 正式發布前需確認：
  - 部署位置（是否仍為 `/PEDPT2027/` 子路徑）。
  - RD 三頁在公開環境的呈現方式（見 `03-rd-iframe.md`）。
  - 公司正式名稱「財團法人 中興工程顧問社」的版面呈現是否需調整。
- 本專案目前僅在本機提交，**未**設定 GitHub 遠端。

## 5. 已完成並驗證的項目

- `bunx nuxi typecheck`：0 error。
- `bun run generate`：39 routes / 17 頁 / 6.0MB。
- Chrome DevTools 逐頁視覺驗證：首頁、服務項目、歷史沿革、外部法規、活動影片、
  獎學金，以及 390px 寬度行動版。
- 本機 `https://localhost.sinotech.org.tw/PEDPT2027/` 所有資源與子頁回 200。
- 圖片引用檢查：38 個引用全數有檔，0 缺檔。
