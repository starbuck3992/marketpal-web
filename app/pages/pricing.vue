<template>
  <div class="mx-auto w-full max-w-5xl px-4 py-8 sm:py-12">
    <div class="mb-8 text-center">
      <h1 class="text-2xl sm:text-3xl font-bold text-highlighted">
        {{ $t("pricing.title") }}
      </h1>
      <p class="mt-2 text-sm text-muted">
        {{ $t("pricing.subtitle") }}
      </p>
      <p class="mt-1 text-xs text-dimmed max-w-md mx-auto">
        {{ $t("pricing.tokensExplainer") }}
      </p>

      <!-- Pricing toggle: Standard / Chytrá Opice -->
      <div class="mt-6 flex flex-col items-center gap-3">
        <div
          class="inline-flex items-center rounded-full border border-muted bg-elevated p-1"
        >
          <button
            type="button"
            class="rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer"
            :class="
              !showPatreon
                ? 'bg-primary-500 text-white shadow-sm'
                : 'text-muted hover:text-toned'
            "
            @click="showPatreon = false"
          >
            {{ $t("pricing.standard") }}
          </button>
          <button
            type="button"
            class="flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer"
            :class="
              showPatreon
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-muted hover:text-toned'
            "
            @click="showPatreon = true"
          >
            <img
              src="/images/chytra-opice.jpg"
              alt="Chytrá Opice"
              width="16"
              height="16"
              class="size-4 rounded-full"
            >
            Chytrá Opice
          </button>
        </div>

        <p
          v-if="showPatreon && user?.patreonMember"
          class="text-xs text-amber-600 dark:text-amber-400"
        >
          {{ $t("pricing.patreonSaving") }}
        </p>
        <p
          v-else-if="showPatreon"
          class="text-xs text-amber-600 dark:text-amber-400"
        >
          {{ $t("pricing.patreonNote") }}
        </p>
      </div>
    </div>

    <!-- Active subscription banner -->
    <div
      v-if="hasStripeSubscription"
      class="mb-6 flex flex-col sm:flex-row items-center justify-center gap-3 rounded-xl border border-muted bg-elevated px-5 py-4"
    >
      <p class="text-sm text-toned">
        {{ $t('pricing.activeSubscription') }}
      </p>
      <UButton
        color="primary"
        variant="outline"
        icon="i-lucide-settings"
        size="sm"
        :loading="portalLoading"
        class="cursor-pointer"
        @click="openPortal"
      >
        {{ $t('user.managePlan') }}
      </UButton>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:items-stretch">
      <div
        v-for="tier in tiers"
        :key="tier.plan"
        class="relative flex flex-col items-center rounded-2xl border p-6 transition-all duration-200"
        :class="[
          'border-muted bg-elevated shadow-sm hover:shadow-md',
          isCurrentPlan(tier.plan) ? 'ring-2 ring-success-400' : '',
        ]"
      >
        <!-- Badges -->
        <span
          v-if="isCurrentPlan(tier.plan)"
          class="absolute -top-3 rounded-full bg-success-500 px-3 py-1 text-xs font-semibold text-white shadow-sm"
        >
          {{ $t("pricing.currentPlan") }}
        </span>

        <!-- Icon + name -->
        <UIcon
          :name="tier.icon"
          class="size-7 mb-1"
          :class="tier.iconColor"
        />
        <h2 class="text-base font-bold text-highlighted">
          {{ $t(`subscription.tier.${tier.plan}`) }}
        </h2>

        <!-- Price -->
        <div class="mt-4 flex items-baseline justify-center gap-1">
          <template v-if="showPatreon && tier.plan === 'Tier1'">
            <span class="text-lg text-muted line-through mr-1">{{
              tier.price
            }}</span>
            <span class="text-3xl font-extrabold text-success-500">{{
              $t("pricing.free")
            }}</span>
          </template>
          <template v-else-if="showPatreon && tier.patreonPrice">
            <span class="text-lg text-muted line-through mr-1">{{
              tier.price
            }}</span>
            <span class="text-3xl font-extrabold text-highlighted">{{
              tier.patreonPrice
            }}</span>
            <span class="text-sm text-muted font-medium">/ {{ $t("pricing.month") }}</span>
          </template>
          <template v-else>
            <span class="text-3xl font-extrabold text-highlighted">{{
              tier.price
            }}</span>
            <span class="text-sm text-muted font-medium">/ {{ $t("pricing.month") }}</span>
          </template>
        </div>

        <!-- Token count -->
        <div
          class="mt-4 w-full flex flex-col items-center rounded-xl py-5 bg-accented"
        >
          <span class="text-4xl font-black tracking-tight text-highlighted">
            {{ tier.tokens }}
          </span>
          <span
            class="text-xs text-muted mt-1 font-medium uppercase tracking-wider"
          >
            {{ $t("pricing.tokensPerMonth") }}
          </span>
        </div>

        <!-- CTA — pushed to bottom -->
        <div class="mt-auto pt-5 w-full">
          <UButton
            class="cursor-pointer"
            block
            size="lg"
            :color="isCurrentPlan(tier.plan) ? 'success' : 'primary'"
            :variant="isCurrentPlan(tier.plan) ? 'soft' : 'outline'"
            :loading="checkoutLoading === tier.plan"
            :disabled="
              !!checkoutLoading || portalLoading || isTierDisabled(tier.plan)
            "
            @click="handleTierClick(tier.plan)"
          >
            {{ getTierButtonLabel(tier.plan) }}
          </UButton>
        </div>
      </div>
    </div>

    <p class="mt-8 text-center text-xs text-dimmed">
      {{ $t("pricing.allPlansInclude") }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { SubscriptionPlan } from '~/types/api-models'
import { useAuthStore } from '~/stores/auth'

const { t } = useI18n()
const config = useRuntimeConfig()
const route = useRoute()
const authStore = useAuthStore()

const checkoutLoading = ref<SubscriptionPlan | null>(null)
const portalLoading = ref(false)
const showPatreon = ref(!!authStore.user?.patreonMember)

const user = computed(() => authStore.user)

const hasStripeSubscription = computed(() => {
  if (!user.value?.plan) return false
  if (user.value.patreonMember && user.value.plan === 'Tier1') return false
  return true
})

const isCurrentPlan = (plan: SubscriptionPlan) => user.value?.plan === plan

onMounted(async () => {
  if (route.query.success || route.query.portal_return) {
    await authStore.refreshUser()
  }
})

const tiers = [
  {
    plan: 'Tier1' as SubscriptionPlan,
    price: '240 Kč',
    patreonPrice: null,
    tokens: '200',
    featured: false,
    icon: 'i-lucide-zap',
    iconColor: 'text-primary-500',
  },
  {
    plan: 'Tier2' as SubscriptionPlan,
    price: '540 Kč',
    patreonPrice: '300 Kč',
    tokens: '1 000',
    featured: true,
    icon: 'i-lucide-sparkles',
    iconColor: 'text-primary-500',
  },
  {
    plan: 'Tier3' as SubscriptionPlan,
    price: '790 Kč',
    patreonPrice: '550 Kč',
    tokens: '2 000',
    featured: false,
    icon: 'i-lucide-crown',
    iconColor: 'text-primary-500',
  },
]

// Patreon-only Tier1 = current plan but not a Stripe sub, can still buy Tier2/Tier3
const isPatreonOnly = computed(
  () =>
    !!user.value?.patreonMember
    && user.value.plan === 'Tier1'
    && !hasStripeSubscription.value,
)

const tierOrder: Record<string, number> = { Tier1: 1, Tier2: 2, Tier3: 3 }

function isTierDisabled(plan: SubscriptionPlan): boolean {
  return isCurrentPlan(plan)
}

function getTierButtonLabel(plan: SubscriptionPlan): string {
  if (!authStore.isAuthenticated) return t('user.login')
  if (isCurrentPlan(plan) && isPatreonOnly.value)
    return t('pricing.patreonIncluded')
  if (isCurrentPlan(plan)) return t('pricing.currentPlan')
  if (hasStripeSubscription.value) {
    const current = tierOrder[user.value!.plan!]
    const target = tierOrder[plan]
    return target > current ? t('pricing.upgrade') : t('pricing.downgrade')
  }
  return t('pricing.subscribe')
}

async function openPortal() {
  portalLoading.value = true
  try {
    const { url } = await $fetch<{ url: string }>('/subscriptions/portal', {
      baseURL: config.public.apiBase,
      method: 'POST',
      credentials: 'include',
      body: {
        returnUrl: `${window.location.origin}/pricing?portal_return=true`,
      },
    })
    window.location.href = url
  } catch {
    portalLoading.value = false
  }
}

async function handleTierClick(plan: SubscriptionPlan) {
  if (!authStore.isAuthenticated) return

  // Existing subscriber → portal for plan changes
  if (hasStripeSubscription.value) {
    await openPortal()
    return
  }

  checkoutLoading.value = plan
  try {
    const { url } = await $fetch<{ url: string }>('/subscriptions/checkout', {
      baseURL: config.public.apiBase,
      method: 'POST',
      credentials: 'include',
      body: {
        plan,
        successUrl: `${window.location.origin}/pricing?success=true`,
        cancelUrl: `${window.location.origin}/pricing`,
      },
    })
    window.location.href = url
  } catch (err: unknown) {
    if (
      err
      && typeof err === 'object'
      && 'statusCode' in err
      && (err as { statusCode: number }).statusCode === 409
    ) {
      await openPortal()
    }
    checkoutLoading.value = null
  }
}

useSeoMeta({
  title: () => t('pricing.metaTitle'),
  description: () => t('pricing.metaDescription'),
})
</script>
