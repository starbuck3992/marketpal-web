<template>
  <div class="flex items-center gap-1 bg-elevated rounded-md p-0.5 shrink-0">
    <button
      v-for="item in resolvedItems"
      :key="item.value"
      class="text-[11px] font-medium px-2 py-1 rounded cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
      :class="modelValue === item.value ? 'bg-elevated text-highlighted shadow-sm' : 'text-muted'"
      @click="$emit('update:modelValue', item.value)"
    >
      <UIcon
        v-if="item.icon"
        :name="item.icon"
        class="size-3.5"
      />
      {{ item.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
export interface ToggleItem {
  label: string
  value: string
  icon?: string
}

const props = defineProps<{
  modelValue: string
  items?: ToggleItem[]
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()

const { t } = useI18n()

const resolvedItems = computed(() =>
  props.items ?? [
    { label: t('stockDetail.tabs.chartView'), value: 'chart', icon: 'i-lucide-bar-chart-3' },
    { label: t('stockDetail.tabs.tableView'), value: 'table', icon: 'i-lucide-table' },
  ],
)
</script>
