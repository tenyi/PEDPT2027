# 企劃推廣處 網站（2027 改版）

以 Nuxt 4 + Vue 3 + TypeScript + Nuxt Content 重建原 SageFrame 網站
（<https://iisinc.sinotech.org.tw/PEDPT/>），並輸出為靜態網站。

- 站點掛載路徑：`/PEDPT2027/`（本機測試 <https://localhost.sinotech.org.tw/PEDPT2027/>）
- 對應設定：根目錄 `site.config.json` 的 `base`（全專案唯一設定處）

## 開發與建置

```bash
bun install
bun run dev        # 本機開發伺服器
bun run generate   # 產出靜態網站至 .output/public
bun run preview    # 預覽靜態產物（需 node 伺服器 .output/server）
bun run test       # 執行自動化測試（Vitest）
bun run check:docs # 檢查文件連結與站內路徑是否有效
```

## 文件

| 文件 | 內容 |
| --- | --- |
| [docs/01-old-vs-new.md](docs/01-old-vs-new.md) | 新舊專案對照：技術差異、頁面路由對照、版面元件對應、變更清單 |
| [docs/02-content-pipeline.md](docs/02-content-pipeline.md) | 內容建置管線：抓取原站、轉檔、圖片最佳化、靜態產出 |
| [docs/03-rd-iframe.md](docs/03-rd-iframe.md) | 程式／叢書／論文列表與學習共享平台以 iframe 嵌入 RDMIS／SeminarReport 的設計與存取限制 |
| [docs/04-known-issues.md](docs/04-known-issues.md) | 已知問題、環境限制與發布待確認事項 |
| [docs/05-how-to-modify.md](docs/05-how-to-modify.md) | **修改方式（維護手冊）**：改站點路徑、改內容、改版面、新增頁面、更新專利資料、發布步驟 |

## 目錄結構

| 路徑 | 說明 |
| --- | --- |
| `app/` | 版面、頁面與元件（Vue SFC） |
| `content/*.md` | 各頁內容（Markdown + frontmatter） |
| `content/data/*.json` | 結構化資料（輪播、服務卡片、法規、影片、獎學金圖庫、專利清單） |
| `public/img/` | 沿用原站的圖片素材（已最佳化） |
| `public/files/` | 站內提供下載的檔案（如 PDF） |
| `tests/` | 自動化測試（Vitest）：選單結構、頁首導覽、靜態產物 |
| `scripts/` | 抓取原站內容與產出內容檔的工具 |

## 內容更新流程

原站內容存於 SQL 資料庫、不在原始碼中，需由線上站抓取：

```bash
# 1. 下載並解析原站各頁（需 Windows 整合驗證，curl --negotiate）
bun run scripts/scrape-analyze.mjs

# 2. 轉換為 Markdown／JSON 並下載圖片素材
bun run scripts/build-content.mjs

# 3. 圖片最佳化（輪播與照片轉 JPEG，組織圖等線稿保留 PNG）
bun run scripts/optimize-images.mjs
bun run scripts/swap-optimized-images.mjs

# 4. 更新專利資料（既有專利 OpenData API → content/data/patents.json）
bun run fetch:patents

# 5. 重新建置
bun run generate
```

`build-content.mjs` 內的 `META` 定義各頁的選單標題、排序與版面配置
（`home` / `children` / `services` / `iframe` / `videos` / `regulations` / `patents` / `scholarships`）。

## 注意事項

- 程式列表、叢書列表、論文列表、學習共享平台沿用既有 RDMIS／SeminarReport 系統，以 `iframe` 嵌入
  （該等系統非本專案維護，且回應 `X-Frame-Options: SAMEORIGIN`，須與本系統同網域部署才會顯示）。
- 專利列表資料來自既有專利 OpenData API，於建置時抓取成 `content/data/patents.json`，
  靜態站不會於瀏覽時呼叫 API。
- 站內素材路徑在內容檔中存「站點根相對路徑」（如 `/img/xxx.png`），
  由 `app/utils/paths.ts` 的 `asset()` 依 `site.config.json` 補上掛載前綴。
