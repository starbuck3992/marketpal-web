<template>
  <!-- Content-aligned skeleton for the stock-detail Investors tab (tracked
       mode): header stat row, ownership-trend chart card, buyers-vs-sellers
       activity box, biggest-holders table. -->
  <div class="space-y-5">
    <!-- Title + % held stat + tracked/all toggle -->
    <div class="flex items-center justify-between gap-2 flex-wrap">
      <USkeleton class="h-4 w-48" />
      <div class="flex items-center gap-3">
        <USkeleton class="h-3.5 w-44" />
        <div class="flex items-center gap-1 bg-elevated rounded-md p-0.5">
          <USkeleton class="h-6 w-16 rounded" />
          <USkeleton class="h-6 w-14 rounded" />
        </div>
      </div>
    </div>

    <!-- Ownership-trend chart card -->
    <div class="rounded-xl bg-elevated p-4">
      <div class="flex items-center justify-between gap-2 mb-3">
        <USkeleton class="h-3 w-40" />
        <USkeleton class="h-6 w-28 rounded" />
      </div>
      <USkeleton class="h-[240px] w-full rounded" />
    </div>

    <!-- Buyers-vs-sellers activity box -->
    <div class="rounded-xl bg-elevated p-4">
      <USkeleton class="h-3 w-40 mb-3" />
      <USkeleton class="h-2.5 w-full rounded-full mb-3" />
      <div class="flex flex-wrap gap-x-4 gap-y-1.5">
        <USkeleton
          v-for="s in 4"
          :key="s"
          class="h-3 w-20"
        />
      </div>
    </div>

    <!-- Biggest-holders table rows -->
    <div class="divide-y divide-default">
      <div
        v-for="n in rows"
        :key="n"
        class="flex items-center gap-3 px-2.5 py-3"
      >
        <USkeleton class="size-8 rounded-full shrink-0" />
        <div class="min-w-0 flex-1 space-y-1.5">
          <USkeleton class="h-3.5 w-32" />
          <USkeleton class="h-2.5 w-44" />
        </div>
        <USkeleton class="hidden sm:block h-3.5 w-16 shrink-0" />
        <USkeleton class="h-3.5 w-16 shrink-0" />
        <USkeleton class="h-3.5 w-14 shrink-0" />
        <USkeleton class="h-3.5 w-12 shrink-0" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ rows?: number }>(), { rows: 6 })
</script>
