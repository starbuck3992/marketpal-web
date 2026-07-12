<template>
  <div class="space-y-8">
    <DashboardHighlightsEarnings />
    <DashboardHighlightsInsider />
    <DashboardHighlightsFilings />
  </div>
</template>

<script setup lang="ts">
// Overview = the three highlights strips. The shared source selector + sub-nav
// live in the parent dashboard.vue; earnings/insider read the source themselves,
// while the 13F filings strip is global (source-independent). Filings go last —
// they are portfolio-independent, so the user's own earnings/insider come first.
</script>
