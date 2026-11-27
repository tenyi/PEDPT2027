<script setup lang="ts">
// 外部法規：原站以 Kendo Grid 呈現，此處改為一般表格（可排序）
import regulations from '~~/content/data/regulations.json'

interface RegulationRow {
  item: string
  edition: string
  site: string
  distribution: string
  comment: string
}

const rows = regulations as RegulationRow[]

const columns: { key: keyof RegulationRow; label: string }[] = [
  { key: 'item', label: '名 稱' },
  { key: 'edition', label: '版次／出版日期' },
  { key: 'site', label: '編號／網址' },
  { key: 'distribution', label: '發行單位' },
  { key: 'comment', label: '備註' },
]

const sortKey = ref<keyof RegulationRow>('item')
const sortDesc = ref(false)

// 依指定欄位排序
const sorted = computed(() => {
  const data = [...rows]
  const key = sortKey.value
  data.sort((a, b) => {
    const va = String(a[key] ?? '')
    const vb = String(b[key] ?? '')
    return sortDesc.value ? vb.localeCompare(va, 'zh-Hant') : va.localeCompare(vb, 'zh-Hant')
  })
  return data
})

// 點擊表頭切換排序欄位與方向
function toggle(key: keyof RegulationRow) {
  if (sortKey.value === key) {
    sortDesc.value = !sortDesc.value
  } else {
    sortKey.value = key
    sortDesc.value = false
  }
}
</script>

<template>
  <table class="data-table">
    <thead>
      <tr>
        <th
          v-for="col in columns"
          :key="col.key"
          style="cursor: pointer; user-select: none;"
          @click="toggle(col.key)"
        >
          {{ col.label }}
          <span v-if="sortKey === col.key">{{ sortDesc ? ' ▼' : ' ▲' }}</span>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in sorted" :key="row.item + row.edition">
        <td>{{ row.item }}</td>
        <td>{{ row.edition }}</td>
        <td>
          <a v-if="row.site.startsWith('http')" :href="row.site" target="_blank" rel="noopener">{{ row.site }}</a>
          <span v-else>{{ row.site }}</span>
        </td>
        <td>{{ row.distribution }}</td>
        <td>{{ row.comment }}</td>
      </tr>
    </tbody>
  </table>
</template>
