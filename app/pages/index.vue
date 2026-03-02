<template>
  <div />
</template>

<script setup>
definePageMeta({
  layout: false
})

await navigateTo('/coming-soon', { replace: true, redirectCode: 302 })
</script>
