<template>
  <div class="p-4 sm:p-6">
    <!-- Detail is premium-only. Free users (and logged-out visitors) get the
         locked state and the content component is never mounted, so no request
         is sent. -->
    <NotableDetail
      v-if="isPremium"
      :slug="slug"
    />
    <NotableLockedState v-else />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const route = useRoute()
const slug = computed(() => route.params.slug as string)

const premiumGate = usePremiumGate()
const isPremium = computed(() => premiumGate.isPremium())
</script>
