<template>
  <!-- No stock id yet (quote loading) → read-only with a tooltip. -->
  <UTooltip
    v-if="stockId === null"
    :text="$t('watchlist.edit.quoteLoading')"
  >
    <span class="inline-flex items-center gap-1.5 opacity-50 cursor-not-allowed">
      <UBadge
        v-if="field === 'reason' && stock.reason"
        :color="REASON_BADGE_COLORS[stock.reason]"
        variant="subtle"
        size="sm"
      >
        {{ $t(`watchlist.reason.${stock.reason}`) }}
      </UBadge>
      <span
        v-else-if="!isEmpty"
        class="text-sm tabular-nums"
        :class="field === 'note' ? 'block max-w-40 truncate text-left text-muted' : 'text-toned'"
      >{{ displayValue }}</span>
      <span
        v-else
        class="inline-flex items-center gap-1 text-xs text-dimmed border border-dashed border-accented rounded-md px-2 py-1 whitespace-nowrap"
      >
        <UIcon
          name="i-lucide-plus"
          class="size-3"
        />
        {{ $t('watchlist.edit.add') }}
      </span>
    </span>
  </UTooltip>

  <UPopover
    v-else
    :open="isOpen"
    @update:open="handleOpenChange"
  >
    <button
      class="group/edit inline-flex items-center gap-1.5 max-w-full rounded-md cursor-pointer"
      :class="isEmpty ? '' : 'px-2 py-1 -mx-2 -my-1 hover:bg-accented transition-colors'"
      @click.stop
    >
      <UBadge
        v-if="field === 'reason' && stock.reason"
        :color="REASON_BADGE_COLORS[stock.reason]"
        variant="subtle"
        size="sm"
      >
        {{ $t(`watchlist.reason.${stock.reason}`) }}
      </UBadge>
      <span
        v-else-if="!isEmpty"
        class="text-sm tabular-nums"
        :class="field === 'note' ? 'block max-w-40 truncate text-left text-muted' : 'text-toned'"
      >{{ displayValue }}</span>
      <!-- Empty value → explicit "add" affordance instead of '--'. -->
      <span
        v-else
        class="inline-flex items-center gap-1 text-xs text-dimmed border border-dashed border-accented rounded-md px-2 py-1 whitespace-nowrap group-hover/edit:text-highlighted group-hover/edit:border-inverted/40 transition-colors"
      >
        <UIcon
          name="i-lucide-plus"
          class="size-3"
        />
        {{ $t('watchlist.edit.add') }}
      </span>
      <!-- Pencil stays visible so the cell reads as editable at a glance. -->
      <UIcon
        v-if="!isEmpty"
        name="i-lucide-pencil"
        class="size-3 shrink-0 text-dimmed group-hover/edit:text-highlighted transition-colors"
      />
    </button>

    <template #content>
      <!-- Buy / sell target editor -->
      <div
        v-if="field === 'buyTarget' || field === 'sellTarget'"
        class="p-3 w-56 space-y-2"
      >
        <!-- Presets prefill from the current price; user confirms with Save. -->
        <div
          v-if="price != null"
          class="flex items-center gap-1"
        >
          <button
            v-for="presetPercent in TARGET_PRESET_PERCENTS"
            :key="presetPercent"
            class="flex-1 text-[11px] font-medium px-1.5 py-1 rounded-md bg-elevated text-muted hover:text-highlighted hover:bg-accented transition-colors cursor-pointer whitespace-nowrap"
            @click="applyTargetPreset(presetPercent)"
          >
            {{ field === 'sellTarget' ? '+' : '−' }}{{ presetPercent }} %
          </button>
        </div>
        <UInput
          v-model="draftValue"
          type="number"
          min="0"
          step="0.01"
          autofocus
          size="sm"
          class="w-full"
          :placeholder="$t('watchlist.edit.targetPlaceholder')"
          @keydown.enter.prevent="saveTarget"
        />
        <div class="flex items-center justify-end gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            size="xs"
            class="cursor-pointer"
            @click="closeEditor"
          >
            {{ $t('watchlist.edit.cancel') }}
          </UButton>
          <UButton
            color="primary"
            size="xs"
            class="cursor-pointer"
            :loading="isSaving"
            @click="saveTarget"
          >
            {{ $t('watchlist.edit.save') }}
          </UButton>
        </div>
      </div>

      <!-- Note editor -->
      <div
        v-else-if="field === 'note'"
        class="p-3 w-72 space-y-2"
      >
        <UTextarea
          v-model="draftValue"
          :rows="3"
          :maxlength="1000"
          autofocus
          size="sm"
          class="w-full"
          :placeholder="$t('watchlist.edit.notePlaceholder')"
        />
        <div class="flex items-center justify-end gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            size="xs"
            class="cursor-pointer"
            @click="closeEditor"
          >
            {{ $t('watchlist.edit.cancel') }}
          </UButton>
          <UButton
            color="primary"
            size="xs"
            class="cursor-pointer"
            :loading="isSaving"
            @click="saveNote"
          >
            {{ $t('watchlist.edit.save') }}
          </UButton>
        </div>
      </div>

      <!-- Reason picker — clicking an option saves immediately. -->
      <div
        v-else
        class="p-1 min-w-40"
      >
        <button
          v-for="reasonOption in REASON_OPTIONS"
          :key="reasonOption"
          class="w-full flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-md hover:bg-accented text-muted hover:text-highlighted cursor-pointer disabled:opacity-50"
          :disabled="isSaving"
          @click="saveReason(reasonOption)"
        >
          <UBadge
            :color="REASON_BADGE_COLORS[reasonOption]"
            variant="subtle"
            size="sm"
          >
            {{ $t(`watchlist.reason.${reasonOption}`) }}
          </UBadge>
          <UIcon
            v-if="stock.reason === reasonOption"
            name="i-lucide-check"
            class="size-4 text-primary"
          />
        </button>
        <template v-if="stock.reason !== null">
          <hr class="border-muted my-1">
          <button
            class="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accented text-muted hover:text-highlighted cursor-pointer disabled:opacity-50"
            :disabled="isSaving"
            @click="saveReason(null)"
          >
            <UIcon
              name="i-lucide-x"
              class="size-4"
            />
            {{ $t('watchlist.edit.clear') }}
          </button>
        </template>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import type {
  UpdateWatchlistStockRequest,
  WatchlistReason,
  WatchlistStock,
} from '~/types/api-models'
import { WatchlistReason as WatchlistReasonValues } from '~/types/api-models'

export type EditableWatchlistField = 'buyTarget' | 'sellTarget' | 'note' | 'reason'

const props = defineProps<{
  field: EditableWatchlistField
  stock: WatchlistStock
  // Stock GUID for the PUT route — null until the quote loads.
  stockId: string | null
  currency?: string
  // Current price — basis for the ±% presets; null hides them.
  price?: number | null
  // Function prop so the cell can await the PUT and stay open on failure.
  updateStock: (
    stockId: string,
    request: UpdateWatchlistStockRequest,
  ) => Promise<WatchlistStock>
}>()

const { t } = useI18n()
const toast = useToast()
const { formatPrice } = useFormatters()

const REASON_OPTIONS: WatchlistReason[] = Object.values(WatchlistReasonValues)

const REASON_BADGE_COLORS: Record<
  WatchlistReason,
  'success' | 'error' | 'neutral' | 'info'
> = {
  Buy: 'success',
  Sell: 'error',
  Hold: 'neutral',
  Watch: 'info',
}

// Sell presets go above the current price, buy presets below.
const TARGET_PRESET_PERCENTS = [5, 10, 15, 20]

const isOpen = ref(false)
const isSaving = ref(false)
// Draft as a string (native input value); parsed on save.
const draftValue = ref('')

const isEmpty = computed(() => props.stock[props.field] === null)

const displayValue = computed(() => {
  if (props.field === 'buyTarget' || props.field === 'sellTarget') {
    return formatPrice(props.stock[props.field], props.currency)
  }
  return props.stock.note ?? ''
})

function handleOpenChange(open: boolean) {
  if (!open) {
    isOpen.value = false
    return
  }
  // Seed the draft from the current row value on every open.
  if (props.field === 'buyTarget' || props.field === 'sellTarget') {
    const currentTarget = props.stock[props.field]
    draftValue.value = currentTarget === null ? '' : String(currentTarget)
  } else if (props.field === 'note') {
    draftValue.value = props.stock.note ?? ''
  }
  isOpen.value = true
}

function closeEditor() {
  isOpen.value = false
}

function applyTargetPreset(presetPercent: number) {
  if (props.price == null) return
  const direction = props.field === 'sellTarget' ? 1 : -1
  const presetTarget = props.price * (1 + (direction * presetPercent) / 100)
  draftValue.value = presetTarget.toFixed(2)
}

// BE requires a full replace — merge the edit over the current row so the
// other three fields are never wiped.
async function saveEdit(editedValue: Partial<UpdateWatchlistStockRequest>) {
  if (props.stockId === null || isSaving.value) return
  isSaving.value = true
  try {
    await props.updateStock(props.stockId, {
      sellTarget: props.stock.sellTarget,
      buyTarget: props.stock.buyTarget,
      note: props.stock.note,
      reason: props.stock.reason,
      ...editedValue,
    })
    isOpen.value = false
  } catch (caughtError) {
    const statusCode = (caughtError as { response?: { status?: number } })
      ?.response?.status
    toast.add({
      title:
        statusCode === 400
          ? t('watchlist.edit.errors.invalidValue')
          : t('watchlist.edit.errors.saveFailed'),
      color: 'error',
      icon: 'i-lucide-alert-triangle',
    })
  } finally {
    isSaving.value = false
  }
}

function saveTarget() {
  const trimmedDraft = draftValue.value.trim()
  // Empty input clears the target.
  if (trimmedDraft === '') {
    saveEdit(props.field === 'buyTarget' ? { buyTarget: null } : { sellTarget: null })
    return
  }
  const parsedTarget = Number(trimmedDraft)
  if (Number.isNaN(parsedTarget) || parsedTarget < 0) {
    toast.add({
      title: t('watchlist.edit.errors.invalidValue'),
      color: 'error',
      icon: 'i-lucide-alert-triangle',
    })
    return
  }
  saveEdit(props.field === 'buyTarget' ? { buyTarget: parsedTarget } : { sellTarget: parsedTarget })
}

function saveNote() {
  const trimmedDraft = draftValue.value.trim()
  saveEdit({ note: trimmedDraft === '' ? null : draftValue.value })
}

function saveReason(reasonValue: WatchlistReason | null) {
  saveEdit({ reason: reasonValue })
}
</script>
