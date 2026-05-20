<template>
  <div class="w-full max-w-2xl mx-auto">
    <h3 class="mb-2 text-lg font-semibold text-white text-center">
      {{ $t("landing.pricingTitle") }}
    </h3>
    <p class="mb-5 text-xs text-primary-200/40 text-center max-w-sm mx-auto">
      {{ $t("pricing.tokensExplainer") }}
    </p>

    <!-- Toggle -->
    <div class="mb-2 flex justify-center">
      <div
        class="inline-flex items-center rounded-full border border-white/10 bg-white/5 p-1"
      >
        <button
          type="button"
          class="rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer"
          :class="
            !showPatreon
              ? 'bg-white/15 text-white shadow-sm'
              : 'text-primary-200/40 hover:text-primary-200/60'
          "
          @click="showPatreon = false"
        >
          {{ $t("pricing.standard") }}
        </button>
        <button
          type="button"
          class="flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer"
          :class="
            showPatreon
              ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30'
              : 'text-primary-200/40 hover:text-primary-200/60'
          "
          @click="showPatreon = true"
        >
          <img
            src="/images/chytra-opice.jpg"
            alt="Chytrá Opice"
            width="16"
            height="16"
            class="size-4 rounded-full ring-1 ring-white/20"
          >
          Chytrá Opice
        </button>
      </div>
    </div>

    <p
      class="mb-5 text-center text-xs transition-opacity"
      :class="showPatreon ? 'text-amber-300/70 opacity-100' : 'opacity-0'"
    >
      {{ $t("pricing.patreonNote") }}
    </p>

    <!-- Tier cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      <div
        v-for="tier in tiers"
        :key="tier.plan"
        class="flex flex-col items-center rounded-xl border p-4 sm:p-5"
        :class="
          tier.featured
            ? 'border-primary-400/30 bg-primary-900/30'
            : 'border-white/5 bg-white/3'
        "
      >
        <UIcon
          :name="tier.icon"
          class="size-5 mb-1"
          :class="tier.iconColor"
        />
        <h3 class="text-sm font-bold text-white">
          {{ $t(`subscription.tier.${tier.plan}`) }}
        </h3>

        <!-- Price -->
        <div class="mt-3 flex items-baseline justify-center gap-1">
          <template v-if="showPatreon && tier.plan === 'Tier1'">
            <span class="text-xs text-primary-200/30 line-through mr-1">{{
              tier.price
            }}</span>
            <span class="text-xl sm:text-2xl font-extrabold text-amber-300">{{
              $t("pricing.free")
            }}</span>
          </template>
          <template v-else-if="showPatreon && tier.patreonPrice">
            <span class="text-xs text-primary-200/30 line-through mr-1">{{
              tier.price
            }}</span>
            <span class="text-xl sm:text-2xl font-extrabold text-white">{{
              tier.patreonPrice
            }}</span>
          </template>
          <template v-else>
            <span class="text-xl sm:text-2xl font-extrabold text-white">{{
              tier.price
            }}</span>
          </template>
        </div>
        <span
          class="text-[11px] text-primary-200/40"
          :class="showPatreon && tier.plan === 'Tier1' ? 'invisible' : ''"
        >/ {{ $t("pricing.month") }}</span>

        <!-- Tokens -->
        <div class="mt-3 rounded-lg bg-white/5 w-full py-2 text-center">
          <span class="text-base sm:text-lg font-black text-primary-300">{{
            tier.tokens
          }}</span>
          <span class="ml-1 text-[10px] text-primary-200/40">{{
            $t("pricing.tokens")
          }}</span>
        </div>
      </div>
    </div>

    <p class="mt-4 text-center text-[11px] text-primary-200/20">
      {{ $t("pricing.allPlansInclude") }}
    </p>
  </div>
</template>

<script setup lang="ts">
const showPatreon = ref(false)

const tiers = [
  {
    plan: 'Tier1',
    price: '240 Kč',
    patreonPrice: null,
    tokens: '200',
    featured: false,
    icon: 'i-lucide-zap',
    iconColor: 'text-amber-400/70',
  },
  {
    plan: 'Tier2',
    price: '540 Kč',
    patreonPrice: '300 Kč',
    tokens: '1 000',
    featured: true,
    icon: 'i-lucide-sparkles',
    iconColor: 'text-primary-400',
  },
  {
    plan: 'Tier3',
    price: '790 Kč',
    patreonPrice: '550 Kč',
    tokens: '2 000',
    featured: false,
    icon: 'i-lucide-crown',
    iconColor: 'text-amber-400/70',
  },
]
</script>
