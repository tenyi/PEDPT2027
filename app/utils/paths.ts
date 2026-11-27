// 站點掛載的子路徑（唯一設定處：根目錄 site.config.json）
// 內容檔（Markdown／JSON）與樣板中的圖片路徑一律存「站點根相對路徑」（如 /img/xxx.png），
// 由本檔的 BASE 統一補上前綴，因此換掛載路徑時不必更動任何內容檔
import site from '~~/site.config.json'

export const BASE = site.base

/** 站內素材路徑 */
export function asset(path: string): string {
  return `${BASE}${path}`
}
