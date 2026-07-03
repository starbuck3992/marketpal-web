<template>
  <div class="overflow-hidden">
    <!-- Header row (mirrors the UTable thead) -->
    <div class="flex items-center gap-2 px-2.5 py-2.5 border-b border-default">
      <span class="w-4 shrink-0" />
      <USkeleton class="h-2.5 w-14" />
      <span class="flex-1" />
      <USkeleton class="h-2.5 w-12 shrink-0" />
      <USkeleton class="hidden sm:block h-2.5 w-14 shrink-0" />
      <USkeleton class="hidden md:block h-2.5 w-14 shrink-0" />
      <USkeleton class="hidden md:block h-2.5 w-12 shrink-0" />
      <USkeleton class="hidden lg:block h-2.5 w-16 shrink-0" />
      <USkeleton class="hidden xl:block h-2.5 w-14 shrink-0" />
      <USkeleton class="hidden xl:block h-2.5 w-14 shrink-0" />
      <USkeleton class="hidden xl:block h-2.5 w-12 shrink-0" />
      <USkeleton class="hidden lg:block h-2.5 w-16 shrink-0" />
    </div>

    <div class="divide-y divide-default">
      <div
        v-for="n in rows"
        :key="n"
        class="flex items-center gap-2 px-2.5 py-2.5"
      >
        <!-- expand chevron + logo + identity -->
        <USkeleton class="size-4 rounded shrink-0" />
        <USkeleton class="size-7 rounded-full shrink-0" />
        <div class="min-w-0 flex-1 space-y-1.5">
          <USkeleton class="h-3.5 w-14" />
          <USkeleton class="h-2.5 w-28" />
        </div>
        <!-- % portfolio · activity · value · vs-buy · shares · avg-buy · rep. price · price · vs-rep -->
        <USkeleton class="h-4 w-12 shrink-0" />
        <USkeleton class="hidden sm:block h-3.5 w-16 shrink-0" />
        <USkeleton class="hidden md:block h-4 w-14 shrink-0" />
        <USkeleton class="hidden md:block h-3.5 w-12 shrink-0" />
        <USkeleton class="hidden lg:block h-3.5 w-16 shrink-0" />
        <USkeleton class="hidden xl:block h-3.5 w-14 shrink-0" />
        <USkeleton class="hidden xl:block h-3.5 w-14 shrink-0" />
        <USkeleton class="hidden xl:block h-3.5 w-12 shrink-0" />
        <USkeleton class="hidden lg:block h-4 w-12 shrink-0" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ rows?: number }>(), { rows: 8 })
</script>
