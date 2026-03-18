<template>
  <UButton
    :icon="modelValue === 'chart' ? 'i-lucide-table' : 'i-lucide-bar-chart-3'"
    variant="ghost"
    color="neutral"
    size="xs"
    class="cursor-pointer"
    @click="$emit('update:modelValue', modelValue === 'chart' ? 'table' : 'chart')"
  >
    {{
      modelValue === 'chart'
        ? $t('stockDetail.tabs.tableView')
        : $t('stockDetail.tabs.chartView')
    }}
  </UButton>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: 'chart' | 'table'
}>()

defineEmits<{
  'update:modelValue': [value: 'chart' | 'table']
}>()
</script>
