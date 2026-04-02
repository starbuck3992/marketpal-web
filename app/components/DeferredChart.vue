<template>
  <div ref="containerRef" :style="{ height }">
    <template v-if="visible">
      <ClientOnly>
        <VChart
          :option="option"
          autoresize
          :style="{ height }"
        />
      </ClientOnly>
    </template>
    <div
      v-else
      class="flex items-center justify-center h-full"
    >
      <USkeleton class="w-full h-full rounded" />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  option: ECOption
  height?: string
}>(), {
  height: '280px',
})

const containerRef = ref<HTMLElement | null>(null)
const visible = ref(false)

let observer: IntersectionObserver | null = null

onMounted(() => {
  if (!containerRef.value) return
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        visible.value = true
        observer?.disconnect()
        observer = null
      }
    },
    { rootMargin: '100px' },
  )
  observer.observe(containerRef.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>
