<template>
  <div class="relative min-w-0">
    <div
      v-if="showLeft"
      class="absolute left-0 top-0 bottom-0 z-2 flex items-center pr-1 pointer-events-none"
      style="background: linear-gradient(to right, var(--ui-bg-elevated) 70%, transparent)"
    >
      <UButton
        icon="i-lucide-chevron-left"
        variant="ghost"
        color="neutral"
        size="xs"
        class="rounded-full pointer-events-auto"
        @click="scrollBy(-120)"
      />
    </div>

    <div
      ref="scrollRef"
      class="flex items-center gap-2 overflow-x-auto scrollbar-hide scroll-smooth"
      @scroll="update"
    >
      <slot />
    </div>

    <div
      v-if="showRight"
      class="absolute right-0 top-0 bottom-0 z-2 flex items-center pl-1 pointer-events-none"
      style="background: linear-gradient(to left, var(--ui-bg-elevated) 70%, transparent)"
    >
      <UButton
        icon="i-lucide-chevron-right"
        variant="ghost"
        color="neutral"
        size="xs"
        class="rounded-full pointer-events-auto"
        @click="scrollBy(120)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const scrollRef = ref<HTMLElement | null>(null)
const showLeft = ref(false)
const showRight = ref(false)

function update() {
  const el = scrollRef.value
  if (!el) return
  const overflows = el.scrollWidth > el.clientWidth + 1
  showLeft.value = overflows && el.scrollLeft > 4
  showRight.value = overflows && el.scrollLeft + el.clientWidth < el.scrollWidth - 4
}

function scrollBy(px: number) {
  scrollRef.value?.scrollBy({ left: px, behavior: 'smooth' })
}

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  update()
  if (scrollRef.value) {
    resizeObserver = new ResizeObserver(update)
    resizeObserver.observe(scrollRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>
