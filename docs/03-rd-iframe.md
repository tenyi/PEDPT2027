# RD iframe 嵌入說明（程式／叢書／論文列表）

## 1. 背景

原網站的「程式列表」「叢書列表」「論文列表」三頁並不是靜態頁面，
而是以 `iframe` 內嵌既有 **研發成果管理系統（RDMIS）** 的查詢頁。
RDMIS 為公司內部既有系統，**不由本專案維護**，資料更新以該系統為準。

早期規劃曾評估直接解析舊站頁面中的 RadGrid 資料表並改寫為前端表格，
最後決定維持 iframe 嵌入，原因：

1. 該查詢系統本身具備篩選、查詢與分頁互動，靜態化後功能會大幅縮水。
2. 資料來源仍在 RDMIS，本專案沒有寫入權限，改寫只會產生第二份過期資料。
3. 避免維護兩套同義介面，減少後續維護成本。

## 2. 對應關係

| 新站頁面 | 路由 | 嵌入的 RDMIS 網址 | iframe 高度 |
| --- | --- | --- | --- |
| 程式列表 | `/softwares` | `https://iisinc.sinotech.org.tw/RDMIS/RDProgramQuery2.aspx` | 620 |
| 叢書列表 | `/books` | `https://iisinc.sinotech.org.tw/RDMIS/RDBookQuery2.aspx` | 620 |
| 論文列表 | `/papers` | `https://iisinc.sinotech.org.tw/RDMIS-PEDPT/ThesisInquire2.aspx` | 620 |

以 `content/softwares.md` 為例：

```markdown
---
title: "程式列表"
order: 33
component: "iframe"
iframe: "https://iisinc.sinotech.org.tw/RDMIS/RDProgramQuery2.aspx"
height: 620
banner: "/PEDPT2027/img/pedpt-images-spotlight-softwaretitle-e6de6d.jpg"
---
```

路由 `component` 為 `iframe` 時，`app/pages/[...slug].vue` 會改用
`app/components/ExternalFrame.vue` 呈現，而非一般 Markdown 內容。

## 3. 嵌入元件（`app/components/ExternalFrame.vue`）

元件行為：

- 以 `iframe` 原樣嵌入目標網址，`loading="lazy"`，高度預設 620px（可由 frontmatter `height` 覆寫）。
- 下方附說明文字：資料由 RDMIS 提供、更新以該系統為準。
- 提供「直接開啟查詢系統」連結（`target="_blank"`、`rel="noopener"`），
  供 iframe 未顯示時另開視窗。

## 4. 使用限制（重要）

- RDMIS 位於**公司內網**，並需**公司帳號登入**（與舊站相同的 Windows 整合驗證）。
- 因此網站若發布於**外網／公開網際網路**，這三頁的 iframe 會呈現空白或登入錯誤畫面。
- 對外發布前需評估：
  - 保留 iframe（內網使用者正常、外網訪客看到說明與開啟連結）；或
  - 改以靜態快照呈現（需由 RDMIS 匯出資料，屬另行開發範圍）。
- 目前採用「保留 iframe ＋ 提示文字＋直接開啟連結」的做法。

## 5. 維護注意事項

- 若日後 RDMIS 變更查詢頁網址，須同步修改 `content/softwares.md`、`content/books.md`、
  `content/papers.md` 的 `iframe` 欄位，並重新 `bun run generate`。
- `scripts/build-content.mjs` 的 `META` 表內也存有相同設定，兩處需一致（`META` 為建置來源，
  `content/*.md` 為實際生效內容）。
- 請勿嘗試在這個專案內改寫或部署 RDMIS 的查詢頁面，該系統不屬本專案範圍。
