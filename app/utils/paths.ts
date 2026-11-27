// 站點掛載的子路徑（需與 nuxt.config.ts 的 app.baseURL 一致）
// 內容檔（Markdown／JSON）與樣板中的圖片路徑皆需帶此前綴
export const BASE = '/PEDPT2027'

/** 站內素材路徑 */
export function asset(path: string): string {
  return `${BASE}${path}`
}
