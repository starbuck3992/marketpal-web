<template>
  <UTooltip :text="read ? $t('dashboard.read.markUnread') : $t('dashboard.read.markRead')">
    <button
      type="button"
      :aria-label="read ? $t('dashboard.read.markUnread') : $t('dashboard.read.markRead')"
      class="shrink-0 p-1.5 rounded-full hover:bg-accented transition-colors cursor-pointer"
      @click.stop.prevent="emit('toggle')"
    >
      <!-- Unread = solid primary dot; read = hollow muted ring. -->
      <span
        class="block size-2.5 rounded-full transition-colors"
        :class="read ? 'border border-muted' : 'bg-primary-500'"
      />
    </button>
  </UTooltip>
</template>

<script setup lang="ts">
// Minimal read/unread marker for dashboard cards. Stateless — the parent owns
// the row's `isRead` and performs the optimistic flip + API call on `toggle`.
defineProps<{ read: boolean }>()
const emit = defineEmits<{ toggle: [] }>()
</script>
