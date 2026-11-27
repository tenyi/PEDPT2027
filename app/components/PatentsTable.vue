<script setup lang="ts">
// 專利列表：資料來自既有專利 OpenData API，於建置時由 scripts/fetch-patents.mjs 抓取
// 成 content/data/patents.json（靜態站不於執行期呼叫外部 API）。
import patentsData from '~~/content/data/patents.json'

interface PatentItem {
  id: number
  patent: string
  patentEnglish: string
  inventNumber: string
  approveDate: string
  validStartDate: string
  validEndDate: string
  area: string
  areaEnglish: string
  patentType: string
  inventor: string
  owner: string
  applyDate: string
  maintain: boolean
}

interface PatentPayload {
  api: string
  source: string
  fetchedAt: string
  total: number
  items: PatentItem[]
}

const payload = patentsData as unknown as PatentPayload
const rows = payload.items

/** 篩選條件 */
const keyword = ref('')
const maintainFilter = ref<'all' | 'yes' | 'no'>('all')
const typeFilter = ref('all')
const areaFilter = ref('all')

/** 排序欄位與方向 */
const sortKey = ref<keyof PatentItem>('applyDate')
const sortDesc = ref(true)

/** 專利類型選項（由資料動態列出；空字串者顯示為「未分類」） */
const typeOptions = computed(() => {
  const set = new Set(rows.map(r => r.patentType))
  return [...set].sort((a, b) => a.localeCompare(b, 'zh-Hant'))
})

/** 核准地區選項 */
const areaOptions = computed(() => {
  const set = new Set(rows.map(r => r.area))
  return [...set].sort((a, b) => a.localeCompare(b, 'zh-Hant'))
})

/** 依關鍵字過濾（比對名稱、英文名稱、專利號、發明人、權屬人） */
function matchKeyword(row: PatentItem, kw: string): boolean {
  const haystack = [row.patent, row.patentEnglish, row.inventNumber, row.inventor, row.owner]
    .join(' ')
    .toLowerCase()
  return haystack.includes(kw)
}

/** 套用所有篩選條件後的清單 */
const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return rows.filter((row) => {
    if (kw && !matchKeyword(row, kw)) return false
    if (maintainFilter.value === 'yes' && !row.maintain) return false
    if (maintainFilter.value === 'no' && row.maintain) return false
    if (typeFilter.value !== 'all' && row.patentType !== typeFilter.value) return false
    if (areaFilter.value !== 'all' && row.area !== areaFilter.value) return false
    return true
  })
})

/** 依指定欄位排序 */
const sorted = computed(() => {
  const data = [...filtered.value]
  const key = sortKey.value
  data.sort((a, b) => {
    const va = String(a[key] ?? '')
    const vb = String(b[key] ?? '')
    const result = va.localeCompare(vb, 'zh-Hant')
    return sortDesc.value ? -result : result
  })
  return data
})

/** 點擊表頭切換排序欄位與方向 */
function toggle(key: keyof PatentItem) {
  if (sortKey.value === key) {
    sortDesc.value = !sortDesc.value
  } else {
    sortKey.value = key
    // 日期與序號類欄位預設由新到舊，其餘由小到大
    sortDesc.value = key.endsWith('Date')
  }
}

/** 類型為空者以「未分類」呈現 */
function typeLabel(value: string): string {
  return value || '未分類'
}
</script>

<template>
  <div class="patents">
    <!-- 篩選列 -->
    <div class="patent-filters">
      <label class="patent-field">
        <span>關鍵字</span>
        <input
          v-model="keyword"
          type="search"
          placeholder="專利名稱／專利號／發明人"
        >
      </label>

      <label class="patent-field">
        <span>維護狀態</span>
        <select v-model="maintainFilter">
          <option value="all">全部</option>
          <option value="yes">維護中</option>
          <option value="no">未維護</option>
        </select>
      </label>

      <label class="patent-field">
        <span>專利類型</span>
        <select v-model="typeFilter">
          <option value="all">全部</option>
          <option v-for="t in typeOptions" :key="t" :value="t">{{ typeLabel(t) }}</option>
        </select>
      </label>

      <label class="patent-field">
        <span>核准地區</span>
        <select v-model="areaFilter">
          <option value="all">全部</option>
          <option v-for="a in areaOptions" :key="a" :value="a">{{ a }}</option>
        </select>
      </label>

      <span class="patent-count">共 {{ sorted.length }} 筆／全部 {{ rows.length }} 筆</span>
    </div>

    <!-- 清單 -->
    <div class="table-scroll">
      <table class="data-table">
        <thead>
          <tr>
            <th
              v-for="col in [
                { key: 'patent', label: '專利名稱' },
                { key: 'inventNumber', label: '專利號' },
                { key: 'patentType', label: '類型' },
                { key: 'area', label: '核准地區' },
                { key: 'applyDate', label: '申請日' },
                { key: 'approveDate', label: '核准日' },
                { key: 'validEndDate', label: '有效期限' },
                { key: 'inventor', label: '發明人' },
                { key: 'maintain', label: '狀態' },
              ]"
              :key="col.key"
              style="cursor: pointer; user-select: none;"
              @click="toggle(col.key as keyof PatentItem)"
            >
              {{ col.label }}
              <span v-if="sortKey === col.key">{{ sortDesc ? ' ▼' : ' ▲' }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in sorted" :key="row.id">
            <td>
              <div class="patent-title">{{ row.patent }}</div>
              <div v-if="row.patentEnglish" class="patent-sub">{{ row.patentEnglish }}</div>
              <div class="patent-sub">權屬：{{ row.owner }}</div>
            </td>
            <td>{{ row.inventNumber }}</td>
            <td>{{ typeLabel(row.patentType) }}</td>
            <td>{{ row.area }}</td>
            <td>{{ row.applyDate }}</td>
            <td>{{ row.approveDate }}</td>
            <td>{{ row.validStartDate }}<br>至 {{ row.validEndDate }}</td>
            <td>{{ row.inventor }}</td>
            <td>
              <span class="patent-badge" :class="row.maintain ? 'is-maintain' : 'is-not-maintain'">
                {{ row.maintain ? '維護中' : '未維護' }}
              </span>
            </td>
          </tr>
          <tr v-if="!sorted.length">
            <td colspan="9" class="patent-empty">查無符合條件的專利資料</td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="external-note">
      資料來源：既有專利 OpenData API（<a :href="payload.api" target="_blank" rel="noopener">{{ payload.api }}</a>），
      建置時抓取（資料擷取日期：{{ payload.fetchedAt }}），最新內容以
      <a href="https://journal.sinotech.org.tw/Patent/" target="_blank" rel="noopener">專利系統</a> 為準。
    </p>
  </div>
</template>
