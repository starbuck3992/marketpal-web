<template>
  <div />
</template>

<script setup>
definePageMeta({
  layout: false
})

await navigateTo('/stocks/AAPL', { replace: true, redirectCode: 302 })
</script>
