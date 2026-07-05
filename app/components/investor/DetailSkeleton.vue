<template>
  <div class="space-y-6">
    <!-- Breadcrumb + heading (grouped like the real page) -->
    <div class="space-y-3">
      <USkeleton class="h-4 w-44" />

      <!-- Heading: avatar + name, big value, pills -->
      <div class="flex flex-col gap-3">
        <div class="flex items-center gap-3">
          <USkeleton class="size-12 sm:size-14 rounded-full shrink-0" />
          <div class="space-y-2">
            <USkeleton class="h-7 w-56" />
            <USkeleton class="h-3.5 w-40" />
          </div>
        </div>
        <USkeleton class="h-9 w-40" />
        <USkeleton class="h-5 w-32" />
        <div class="flex flex-wrap gap-2">
          <USkeleton
            v-for="p in 5"
            :key="p"
            class="h-8 w-24 rounded-xl"
          />
        </div>
      </div>
    </div>

    <!-- Overview band: allocation (donut + legend) | performance (chart) —
         mirrors Overview.vue's own pending skeletons so nothing jumps when
         the profile resolves and Overview takes over. -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="rounded-xl border border-default bg-elevated p-4 space-y-3">
        <USkeleton class="h-4 w-32" />
        <USkeleton class="h-44 w-full rounded-lg" />
        <div class="space-y-1.5">
          <USkeleton
            v-for="l in 4"
            :key="l"
            class="h-3 w-full"
          />
        </div>
      </div>
      <div class="rounded-xl border border-default bg-elevated p-4 space-y-3">
        <USkeleton class="h-4 w-32" />
        <USkeleton class="h-[300px] w-full rounded-lg" />
        <USkeleton class="h-3 w-3/4" />
      </div>
    </div>

    <!-- Tabs bar + holdings control row (quarter picker | sort) -->
    <div class="space-y-3">
      <div class="flex items-center gap-4 border-b border-default pb-2">
        <USkeleton class="h-5 w-24" />
        <USkeleton class="h-5 w-20" />
      </div>
      <div class="flex items-center justify-between gap-2 py-2">
        <USkeleton class="h-8 w-40 rounded-md" />
        <USkeleton class="h-8 w-36 rounded-md" />
      </div>

      <!-- Holdings list -->
      <InvestorListSkeleton />
    </div>
  </div>
</template>
