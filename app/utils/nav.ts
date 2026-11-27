// 站內選單結構（沿用原站導覽列的分類與順序）
export interface NavChild {
  title: string
  to: string
}

export interface NavItem {
  title: string
  to: string
  /**
   * 僅作為下拉分類的標題，不可點擊。
   * 用於「業務執掌／統計資訊／人才培育」這類只列出子頁的分類，
   * 避免連到沒有實質內容的落地面板；其子頁仍可由下拉清單進入。
   */
  disabled?: boolean
  /** 有子頁時於選單顯示下拉清單 */
  children?: NavChild[]
}

export const NAV: NavItem[] = [
  { title: '首頁', to: '/' },
  {
    title: '業務執掌',
    to: '/about',
    disabled: true,
    children: [
      { title: '歷史沿革', to: '/overview' },
      { title: '部門執掌', to: '/duties' },
      { title: '組織架構', to: '/organization' },
    ],
  },
  { title: '服務項目', to: '/services' },
  {
    title: '統計資訊',
    to: '/statistics',
    disabled: true,
    children: [
      { title: '資訊環境', to: '/information' },
      { title: '專利列表', to: '/patents' },
      { title: '程式列表', to: '/softwares' },
      { title: '叢書列表', to: '/books' },
      { title: '論文列表', to: '/papers' },
    ],
  },
  {
    title: '人才培育',
    to: '/training',
    disabled: true,
    children: [
      { title: '活動影片', to: '/videos' },
      { title: '學習共享平台', to: '/sharing-platform' },
      { title: '獎學金', to: '/scholarships' },
    ],
  },
  { title: '外部法規', to: '/regulations' },
]
