import type { ChangeLogValueType, RelatedTableDto } from './apiEndpoints'
import { formatDate } from './formatDate'

export type ChangeLogActionMode = 'create' | 'update' | 'delete'

/** 異動動作（後端 ActionName 設定值）的顯示方式 */
export const CHANGE_LOG_ACTIONS: Record<string, {
  label: string
  color: 'success' | 'info' | 'error'
  mode: ChangeLogActionMode
}> = {
  Create: { label: '新增', color: 'success', mode: 'create' },
  Update: { label: '修改', color: 'info', mode: 'update' },
  Delete: { label: '刪除', color: 'error', mode: 'delete' }
}

/**
 * 依後端提供的 ValueType 格式化異動紀錄的欄位值。
 * 沒有值時回傳 null，由畫面顯示「—」。
 */
export function formatChangeValue(
  value: string | null | undefined,
  valueType?: ChangeLogValueType | null
): string | null {
  if (value === null || value === undefined || value === '') {
    return null
  }

  switch (valueType) {
    case 'boolean': {
      const normalized = value.toLowerCase()
      if (normalized === 'true') return '是'
      if (normalized === 'false') return '否'
      return value
    }
    case 'datetime':
      return formatDate(value) || value
    default:
      return value
  }
}

/**
 * 產生一次異動事件的摘要，例如「是否啟用、新增角色、刪除角色」。
 * - 修改：列出欄位名稱
 * - 新增／刪除：只有一個欄位時用「動作＋欄位名稱」，否則用「動作＋資料表名稱」
 * 重複的項目只保留一次。
 */
export function summarizeChanges(tables: RelatedTableDto[]): string {
  const parts: string[] = []

  for (const table of tables) {
    const fields = table.FieldChanges ?? []
    const action = CHANGE_LOG_ACTIONS[table.Action ?? '']

    if (!action || action.mode === 'update') {
      parts.push(...fields.map(field => field.DisplayName || field.FieldName || ''))
      continue
    }

    const onlyField = fields.length === 1 ? fields[0] : undefined
    const target = onlyField
      ? onlyField.DisplayName || onlyField.FieldName
      : table.EntityDisplayName || table.EntityName
    if (target) {
      parts.push(`${action.label}${target}`)
    }
  }

  return [...new Set(parts.filter(Boolean))].join('、')
}
