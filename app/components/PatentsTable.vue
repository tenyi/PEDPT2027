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
// 本頁僅列出「維護中」的專利
const rows = payload.items.filter(r => r.maintain)

/** 每頁筆數 */
const PAGE_SIZE = 20

/** 篩選條件 */
const keyword = ref('')
const typeFilter = ref('all')
const areaFilter = ref('all')

/** 目前頁次 */
const page = ref(1)

/** 排序欄位與方向（預設申請日由新到舊） */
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

/** 總頁數 */
const totalPages = computed(() => Math.max(1, Math.ceil(sorted.value.length / PAGE_SIZE)))

/** 目前頁的資料 */
const pagedRows = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE
  return sorted.value.slice(start, start + PAGE_SIZE)
})

/** 篩選條件變動時回到第一頁，避免停在不存在的頁次 */
watch([keyword, typeFilter, areaFilter], () => {
  page.value = 1
})

/** 頁次超出範圍時修正 */
watch(totalPages, (total) => {
  if (page.value > total) page.value = total
})

/** 前往指定頁次 */
function goTo(target: number) {
  page.value = Math.min(Math.max(1, target), totalPages.value)
}

/** 點擊表頭切換排序欄位與方向 */
function toggle(key: keyof PatentItem) {
  if (sortKey.value === key) {
    sortDesc.value = !sortDesc.value
  } else {
    sortKey.value = key
    // 日期與序號類欄位預設由新到舊，其餘由小到大
    sortDesc.value = key.endsWith('Date')
  }
  page.value = 1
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

      <span class="patent-count">
        維護中專利共 {{ sorted.length }} 筆／第 {{ page }} 頁，共 {{ totalPages }} 頁
      </span>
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
          <tr v-for="row in pagedRows" :key="row.id">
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
          </tr>
          <tr v-if="!sorted.length">
            <td colspan="8" class="patent-empty">查無符合條件的專利資料</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分頁 -->
    <nav v-if="totalPages > 1" class="patent-pagination">
      <button type="button" :disabled="page === 1" @click="goTo(page - 1)">上一頁</button>
      <button
        v-for="p in totalPages"
        :key="p"
        type="button"
        class="page-number"
        :class="{ 'is-current': p === page }"
        @click="goTo(p)"
      >
        {{ p }}
      </button>
      <button type="button" :disabled="page === totalPages" @click="goTo(page + 1)">下一頁</button>
    </nav>
  </div>
</template>
