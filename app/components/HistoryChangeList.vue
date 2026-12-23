<script setup lang="ts">
import type { RelatedTableDto } from '~/utils/apiEndpoints'

const props = defineProps<{ tables: RelatedTableDto[] }>()

const groups = computed(() => props.tables.map((table, tableIndex) => {
  const action = CHANGE_LOG_ACTIONS[table.Action ?? '']
    ?? { label: table.Action || '異動', color: 'neutral' as const, mode: 'update' as const }

  return {
    key: `${tableIndex}-${table.EntityName}-${table.Action}`,
    title: table.EntityDisplayName || table.EntityName || '—',
    action,
    fields: (table.FieldChanges ?? []).map((field, fieldIndex) => ({
      key: `${fieldIndex}-${field.FieldName}`,
      label: field.DisplayName || field.FieldName || '—',
      oldValue: formatChangeValue(field.OldValue, field.ValueType),
      newValue: formatChangeValue(field.NewValue, field.ValueType)
    }))
  }
}))
</script>

<template>
  <div
    v-if="groups.length"
    class="divide-y divide-default rounded-lg border border-default bg-elevated/50 px-3"
  >
    <section
      v-for="group in groups"
      :key="group.key"
      class="flex flex-col gap-2 py-2.5"
    >
      <div class="flex items-center gap-2">
        <span class="text-sm font-semibold text-highlighted">{{ group.title }}</span>
        <UBadge :label="group.action.label" :color="group.action.color" variant="subtle" size="sm" />
      </div>

      <dl class="flex flex-col gap-2 text-sm">
        <div
          v-for="field in group.fields"
          :key="field.key"
          class="flex items-baseline gap-3"
        >
          <dt class="w-18 shrink-0 text-muted">{{ field.label }}</dt>
          <dd class="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 wrap-anywhere">
            <template v-if="group.action.mode === 'update'">
              <span class="sr-only">修改前：</span>
              <span v-if="field.oldValue === null" class="text-dimmed">—</span>
              <span v-else class="rounded bg-error/10 px-1.5 text-error line-through">{{ field.oldValue }}</span>
              <UIcon name="i-lucide-arrow-right" class="size-3.5 shrink-0 text-dimmed" aria-hidden="true" />
              <span class="sr-only">修改後：</span>
              <span v-if="field.newValue === null" class="text-dimmed">—</span>
              <span v-else class="rounded bg-success/10 px-1.5 font-medium text-success">{{ field.newValue }}</span>
            </template>

            <template v-else-if="group.action.mode === 'create'">
              <span v-if="field.newValue === null" class="text-dimmed">—</span>
              <span v-else class="text-highlighted">{{ field.newValue }}</span>
            </template>

            <template v-else>
              <span class="sr-only">已刪除：</span>
              <span v-if="field.oldValue === null" class="text-dimmed">—</span>
              <span v-else class="text-toned line-through">{{ field.oldValue }}</span>
            </template>
          </dd>
        </div>
      </dl>
    </section>
  </div>

  <div
    v-else
    class="rounded-lg border border-dashed border-accented bg-elevated/50 px-3 py-4 text-sm text-muted"
  >
    此次異動沒有可顯示的欄位
  </div>
</template>
