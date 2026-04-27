<template>
  <UPopover
    v-model:open="popoverOpen"
    mode="click"
    :content="{ align: 'start' }"
  >
    <button class="flex items-center gap-1.5 group cursor-pointer">
      <span class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight truncate max-w-[220px] sm:max-w-[360px]">
        {{ selected?.name ?? $t('watchlist.title') }}
      </span>
      <UIcon
        name="i-lucide-chevron-down"
        class="size-5 text-muted group-hover:text-highlighted transition-colors shrink-0"
      />
    </button>
    <template #content>
      <div class="p-2 min-w-[240px] max-w-[320px]">
        <ul
          v-if="list.length > 0"
          class="max-h-[320px] overflow-y-auto"
        >
          <li
            v-for="w in list"
            :key="w.id"
          >
            <button
              class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md hover:bg-accented text-left cursor-pointer"
              @click="handleSelect(w.id)"
            >
              <span
                class="truncate text-sm"
                :class="w.id === selected?.id ? 'text-highlighted font-medium' : 'text-muted'"
              >
                {{ w.name }}
              </span>
              <UIcon
                v-if="w.id === selected?.id"
                name="i-lucide-check"
                class="size-4 text-primary-500 shrink-0"
              />
            </button>
          </li>
        </ul>
        <div
          v-if="list.length > 0"
          class="my-1 border-t border-[var(--ui-border-muted)]"
        />
        <button
          class="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accented text-sm text-muted hover:text-highlighted cursor-pointer"
          @click="handleCreate"
        >
          <UIcon
            name="i-lucide-plus"
            class="size-4"
          />
          {{ $t('watchlist.actions.create') }}
        </button>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import type { Watchlist } from '~/types/api-models'

defineProps<{
  list: Watchlist[]
  selected: Watchlist | null
}>()

const emit = defineEmits<{
  select: [id: string]
  create: []
}>()

const popoverOpen = ref(false)

function handleSelect(id: string) {
  emit('select', id)
  popoverOpen.value = false
}

function handleCreate() {
  emit('create')
  popoverOpen.value = false
}
</script>
