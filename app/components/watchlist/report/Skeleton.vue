<template>
  <div class="space-y-4">
    <div class="rounded-xl bg-elevated p-4 space-y-2">
      <USkeleton class="h-4 w-1/3" />
      <USkeleton class="h-3 w-full" />
      <USkeleton class="h-3 w-11/12" />
      <USkeleton class="h-3 w-10/12" />
    </div>

    <div
      v-for="i in 3"
      :key="i"
      class="rounded-xl bg-elevated p-4 space-y-3"
    >
      <div class="flex items-center gap-3">
        <USkeleton class="size-10 rounded-md" />
        <div class="flex-1 space-y-1">
          <USkeleton class="h-4 w-24" />
          <USkeleton class="h-3 w-40" />
        </div>
        <USkeleton class="h-6 w-20 rounded-full" />
      </div>
      <USkeleton class="h-3 w-full" />
      <USkeleton class="h-3 w-10/12" />
      <USkeleton class="h-3 w-9/12" />
    </div>
  </div>
</template>
