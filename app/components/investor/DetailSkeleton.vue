<template>
  <div class="space-y-6">
    <!-- Breadcrumb -->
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

    <!-- Overview band: allocation | performance -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div
        v-for="c in 2"
        :key="c"
        class="rounded-xl border border-default bg-elevated p-4 space-y-3"
      >
        <USkeleton class="h-4 w-32" />
        <USkeleton class="h-48 w-full rounded-lg" />
      </div>
    </div>

    <!-- Holdings list -->
    <InvestorListSkeleton />
  </div>
</template>
