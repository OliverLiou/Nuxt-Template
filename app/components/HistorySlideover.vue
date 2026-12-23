<script setup lang="ts">
import type { apiEndpoints, ChangeLogEventDtoPagedResult } from '~/utils/apiEndpoints'
import type { HistoryTimelineEntry } from '~/components/HistoryTimeline.vue'

/**
 * 通用的異動紀錄 Slideover：分頁載入、捲動到底自動載入更多、切換對象時取消舊請求。
 * 新的 Entity 只要提供 entityKey 與對應的 apiEndpoints.changeLog.* 方法即可使用。
 */
export type ChangeLogRequestFactory = (
  entityKey: string,
  currentPage: number,
  pageSize: number
) => ReturnType<typeof apiEndpoints.changeLog.findUserChangeLog>

const props = withDefaults(defineProps<{
  /** 要查詢的資料主鍵；開啟時若為空會顯示錯誤 */
  entityKey?: string | null
  request: ChangeLogRequestFactory
  title?: string
  description?: string
  pageSize?: number
}>(), {
  entityKey: null,
  title: '異動紀錄',
  description: undefined,
  pageSize: 10
})

const emit = defineEmits<{ 'after:leave': [] }>()
const open = defineModel<boolean>('open', { default: false })

const { $api } = useNuxtApp()
const items = ref<HistoryTimelineEntry[]>([])
const currentPage = ref(0)
const totalCount = ref(0)
const hasLoaded = ref(false)
const isLoading = ref(false)
const loadError = ref<string | null>(null)
const session = ref(0)
const scrollArea = useTemplateRef<{ $el: HTMLElement }>('scrollArea')
let controller: AbortController | null = null

const key = computed(() => props.entityKey?.trim() || '')
const hasMore = computed(() => hasLoaded.value && items.value.length < totalCount.value)

useTableInfiniteScroll({
  target: () => scrollArea.value?.$el,
  enabled: () => open.value && hasLoaded.value && !loadError.value,
  loading: isLoading,
  hasMore,
  onLoadMore: loadMore
})

function invalidateRequest() {
  session.value += 1
  controller?.abort()
  controller = null
  isLoading.value = false
}

function resetState() {
  items.value = []
  currentPage.value = 0
  totalCount.value = 0
  hasLoaded.value = false
  loadError.value = null
}

async function loadMore() {
  if (!open.value || isLoading.value || (hasLoaded.value && !hasMore.value)) {
    return
  }
  if (!key.value) {
    loadError.value = '無法查詢：缺少資料識別碼。'
    return
  }

  const currentSession = session.value
  const currentController = new AbortController()
  controller = currentController
  const pageToLoad = currentPage.value + 1
  isLoading.value = true
  loadError.value = null

  try {
    const request = props.request(key.value, pageToLoad, props.pageSize)
    const result = await $api<ChangeLogEventDtoPagedResult>(request.path, {
      ...request.options,
      signal: currentController.signal
    })
    if (currentSession !== session.value || currentController.signal.aborted) return

    const total = result?.TotalCount
    if (typeof total !== 'number' || !Number.isInteger(total) || total < 0) {
      throw new Error('異動紀錄分頁 API 未回傳有效的總筆數')
    }
    const events = result.Items ?? []
    if (!Array.isArray(events)) {
      throw new Error('異動紀錄分頁 API 回傳的資料格式不正確')
    }
    if (!events.length && items.value.length < total) {
      throw new Error('異動紀錄分頁資料不一致，請重新載入。')
    }

    const offset = items.value.length
    const entries: HistoryTimelineEntry[] = events.map((event, index) => {
      const changes = event.RelatedTables ?? []
      return {
        id: `${currentSession}-${offset + index}`,
        editorName: event.EditorName || '未知編輯者',
        editorAvatarUrl: event.EditorAvatarUrl || undefined,
        executeTime: event.ExecuteTime,
        changes
      }
    })
    items.value.push(...entries)
    currentPage.value = pageToLoad
    totalCount.value = total
    hasLoaded.value = true
  } catch (error) {
    if (currentSession !== session.value || currentController.signal.aborted) return
    loadError.value = normalizeApiError(error, '載入異動紀錄失敗，請稍後再試。').message
  } finally {
    // A closed or replaced session must not clear its successor's loading state.
    if (currentSession === session.value) {
      isLoading.value = false
      controller = null
    }
  }
}

// 開啟或切換查詢對象時重新載入；關閉時只取消請求，保留內容到離場動畫結束。
watch([open, key], ([isOpen]) => {
  invalidateRequest()
  if (isOpen) {
    resetState()
    void loadMore()
  }
}, { immediate: true })

onBeforeUnmount(invalidateRequest)
</script>

<template>
  <USlideover
    v-model:open="open"
    side="right"
    :title="title"
    :description="description"
    :ui="{
      content: 'w-112 max-w-full overflow-hidden',
      header: 'shrink-0 px-6 py-5',
      wrapper: 'pr-8',
      body: 'flex min-h-0 overflow-hidden p-3 sm:p-3'
    }"
    @after:leave="emit('after:leave')"
  >
    <template #body>
      <UScrollArea
        :key="session"
        ref="scrollArea"
        class="h-full min-h-0 w-full"
        :ui="{ viewport: 'p-1' }"
      >
        <HistoryTimeline
          v-if="items.length || (hasLoaded && !isLoading && !loadError)"
          :items="items"
        />
        <div v-if="isLoading" role="status" class="flex items-center justify-center gap-2 py-6 text-sm text-muted">
          <UIcon name="i-lucide-loader-circle" class="size-5 animate-spin" />
          {{ hasLoaded ? '載入更多異動紀錄…' : '載入異動紀錄中…' }}
        </div>
        <div v-else-if="loadError" role="alert" class="flex flex-col items-center gap-3 py-6 text-center">
          <p class="text-sm text-error">{{ loadError }}</p>
          <UButton
            v-if="key"
            label="重新載入"
            color="neutral"
            variant="outline"
            size="sm"
            @click="loadMore"
          />
        </div>
        <p v-else-if="hasLoaded && items.length && !hasMore" role="status" class="py-6 text-center text-sm text-muted">
          沒有更多資料
        </p>
      </UScrollArea>
    </template>
  </USlideover>
</template>
