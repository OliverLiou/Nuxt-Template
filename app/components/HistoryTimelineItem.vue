<script setup lang="ts">
import type { HistoryTimelineEntry } from './HistoryTimeline.vue'

const props = defineProps<{ item: HistoryTimelineEntry }>()
defineSlots<{ content?: (props: { item: HistoryTimelineEntry }) => any }>()
const open = ref(false)
const summary = computed(() => summarizeChanges(props.item.changes) || '無可顯示的異動')
</script>

<template>
  <UCollapsible v-model:open="open" class="w-full">
    <UButton
      color="neutral"
      variant="outline"
      class="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left"
    >
      <span class="grid min-w-0 flex-1 grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-2.5 gap-y-1">
        <span class="text-xs font-normal text-muted">異動內容</span>
        <span class="truncate text-sm font-semibold text-highlighted" :title="summary">{{ summary }}</span>

        <span class="text-xs font-normal text-muted">操作人員</span>
        <span class="truncate text-[13px] font-normal text-default">{{ item.editorName }}</span>

        <span class="text-xs font-normal text-muted">操作時間</span>
        <span class="text-[13px] font-normal text-default tabular-nums">{{ formatDate(item.executeTime) || '—' }}</span>
      </span>
      <UIcon
        name="i-lucide-chevron-down"
        class="size-5 shrink-0 text-muted transition-transform"
        :class="{ 'rotate-180': open }"
        aria-hidden="true"
      />
    </UButton>
    <template #content>
      <div class="pt-2">
        <slot name="content" :item="item">
          <HistoryChangeList :tables="item.changes" />
        </slot>
      </div>
    </template>
  </UCollapsible>
</template>
