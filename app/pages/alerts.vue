<template>
  <div class="p-4 sm:p-6">
    <div class="mb-4 sm:mb-6 flex items-start justify-between gap-4">
      <div>
        <div class="flex items-center gap-2.5 flex-wrap">
          <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">
            {{ t('alerts.title') }}
          </h1>
          <!-- Active-alert usage vs the plan limit (client-side count per
            contract). Hidden for no-sub users — the lock banner carries it. -->
          <UBadge
            v-if="status === 'success' && alertLimit > 0"
            :color="atLimit ? 'warning' : 'neutral'"
            variant="subtle"
            size="sm"
            class="tabular-nums"
          >
            {{ t('alerts.limit.usage', { count: enabledCount, limit: alertLimit }) }}
          </UBadge>
        </div>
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

    <UTabs
      v-model="activeTab"
      :items="tabItems"
      variant="link"
      class="w-full"
      :ui="{ trigger: 'cursor-pointer shrink-0' }"
    >
      <template #manage>
        <div class="pt-2">
          <!-- No subscription (alertLimit 0): alerts can be created but none
            can be enabled — point to the pricing page. -->
          <div
            v-if="status === 'success' && alertLimit === 0"
            class="mb-4 flex flex-wrap items-center gap-3 rounded-lg bg-elevated px-3.5 py-3"
          >
            <UIcon
              name="i-lucide-lock"
              class="size-4 text-dimmed shrink-0"
            />
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium text-highlighted">
                {{ t('alerts.limit.noSubTitle') }}
              </p>
              <p class="text-xs text-muted">
                {{ t('alerts.limit.noSubDescription') }}
              </p>
            </div>
            <UButton
              to="/pricing"
              color="primary"
              size="sm"
              class="cursor-pointer shrink-0"
            >
              {{ t('alerts.limit.noSubCta') }}
            </UButton>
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
              :enable-blocked="atLimit"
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
        </div>
      </template>

      <template #history>
        <div class="pt-2">
          <AlertsHistoryList />
        </div>
      </template>
    </UTabs>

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
import { useAuthStore } from '~/stores/auth'

const { t } = useI18n()
const toast = useToast()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { alerts, status, load, toggleEnabled, remove } = useAlerts()

// Enabled-alert usage vs the plan limit. The limit comes from /auth/me
// (config-driven, 0 = no subscription — never hardcode per-tier values);
// usage is counted client-side per the BE contract.
const alertLimit = computed(() => auth.user?.alertLimit ?? 0)
const enabledCount = computed(
  () => alerts.value.filter(alert => alert.isEnabled).length,
)
const atLimit = computed(() => enabledCount.value >= alertLimit.value)

// Tab selection mirrors the ?tab= query (like watchlist.vue) so the history
// view is deep-linkable and survives a reload. History content is mounted
// lazily by UTabs (default unmount-on-hide), so it only fetches when opened.
type AlertsTab = 'manage' | 'history'

const activeTab = computed<AlertsTab>({
  get: () => (route.query.tab === 'history' ? 'history' : 'manage'),
  set: value => {
    const nextQuery = { ...route.query }
    if (value === 'history') nextQuery.tab = 'history'
    else delete nextQuery.tab
    router.replace({ query: nextQuery })
  },
})

const tabItems = computed(() => [
  {
    label: t('alerts.tabs.manage'),
    value: 'manage',
    slot: 'manage',
    icon: 'i-lucide-bell',
  },
  {
    label: t('alerts.tabs.history'),
    value: 'history',
    slot: 'history',
    icon: 'i-lucide-history',
  },
])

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
