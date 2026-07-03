<template>
  <div class="space-y-8">
    <DashboardHighlightsFilings />
    <DashboardHighlightsEarnings />
    <DashboardHighlightsInsider />
  </div>
</template>

<script setup lang="ts">
// Overview = the three highlights strips. The shared source selector + sub-nav
// live in the parent dashboard.vue; earnings/insider read the source themselves,
// while the 13F filings strip is global (source-independent). Filings go first —
// they are the most time-sensitive.
</script>
