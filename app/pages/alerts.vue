<template>
  <div class="p-4 sm:p-6">
    <div class="mb-4 sm:mb-6 flex items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">
          {{ t('alerts.title') }}
        </h1>
        <p class="text-sm text-muted mt-1">
          {{ t('alerts.subtitle') }}
        </p>
      </div>
      <UButton
        icon="i-lucide-plus"
        color="primary"
        class="cursor-pointer shrink-0"
        @click="openCreate"
      >
        <span class="hidden sm:inline">{{ t('alerts.new') }}</span>
      </UButton>
    </div>

    <!-- Card 1 stores definitions only — nothing fires or notifies yet. -->
    <div class="mb-4 flex items-start gap-2.5 rounded-lg bg-elevated px-3.5 py-3">
      <UIcon
        name="i-lucide-info"
        class="size-4 text-dimmed shrink-0 mt-0.5"
      />
      <p class="text-xs text-muted">
        {{ t('alerts.notice') }}
      </p>
    </div>

    <div
      v-if="status === 'pending' || status === 'idle'"
      class="space-y-3"
    >
      <USkeleton
        v-for="row in 3"
        :key="row"
        class="h-20 w-full rounded-xl"
      />
    </div>

    <ErrorState
      v-else-if="status === 'error'"
      :retry="load"
    />

    <div
      v-else-if="alerts.length > 0"
      class="space-y-3"
    >
      <AlertsCard
        v-for="alert in alerts"
        :key="alert.id"
        :alert="alert"
        :logo-url="quotes[alert.ticker]?.summary?.logoUrl ?? null"
        @toggle="handleToggle(alert)"
        @edit="openEdit(alert)"
        @delete="openDelete(alert)"
      />
    </div>

    <EmptyState
      v-else
      :title="t('alerts.empty.title')"
      :description="t('alerts.empty.description')"
      icon="i-lucide-bell"
    >
      <UButton
        icon="i-lucide-plus"
        color="primary"
        class="cursor-pointer"
        @click="openCreate"
      >
        {{ t('alerts.new') }}
      </UButton>
    </EmptyState>

    <AlertsCreateModal
      v-model:open="createOpen"
      @created="handleCreated"
    />

    <AlertsEditModal
      v-if="editingAlert"
      v-model:open="editOpen"
      :alert="editingAlert"
      @updated="handleUpdated"
    />

    <AlertsDeleteDialog
      v-if="deletingAlert"
      v-model:open="deleteOpen"
      :alert-name="deletingAlert.name"
      :submitting="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup lang="ts">
import type { AlertDto } from '~/types/api-models'

const { t } = useI18n()
const toast = useToast()
const { alerts, status, load, toggleEnabled, remove } = useAlerts()

// Alerts carry no logo; hydrate one from the batched stock summaries, keyed by
// the distinct tickers in the list (reuses the watchlist/portfolio quote batch).
const alertTickers = computed(() => [...new Set(alerts.value.map(alert => alert.ticker))])
const { quotes } = useStockQuotes(alertTickers)

const createOpen = ref(false)
const editOpen = ref(false)
const deleteOpen = ref(false)
const editingAlert = ref<AlertDto | null>(null)
const deletingAlert = ref<AlertDto | null>(null)
const deleting = ref(false)

onMounted(load)

function openCreate() {
  createOpen.value = true
}

function handleCreated() {
  load()
}

function openEdit(alert: AlertDto) {
  editingAlert.value = alert
  editOpen.value = true
}

function handleUpdated(updated: AlertDto) {
  const index = alerts.value.findIndex(alert => alert.id === updated.id)
  if (index !== -1) alerts.value[index] = updated
}

async function handleToggle(alert: AlertDto) {
  try {
    await toggleEnabled(alert)
  } catch (toggleError) {
    toast.add({
      title: extractAlertErrorMessage(toggleError, t('alerts.toggleError')),
      color: 'error',
    })
  }
}

function openDelete(alert: AlertDto) {
  deletingAlert.value = alert
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deletingAlert.value) return
  deleting.value = true
  try {
    await remove(deletingAlert.value.id)
    deleteOpen.value = false
    deletingAlert.value = null
  } catch (deleteError) {
    toast.add({
      title: extractAlertErrorMessage(deleteError, t('alerts.deleteError')),
      color: 'error',
    })
  } finally {
    deleting.value = false
  }
}
</script>
