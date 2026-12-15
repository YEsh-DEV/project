<script setup lang="ts">
import type { MetricsStripProps } from "../../types";

defineProps<MetricsStripProps>();
</script>

<template>
  <section class="metrics-strip">
    <h3 v-if="title" class="metrics-strip-title">{{ title }}</h3>
    <div class="metrics-strip-grid">
      <div v-for="item in items" :key="item.label" class="metrics-strip-card">
        <span class="metrics-strip-value">{{ item.value }}</span>
        <span class="metrics-strip-label">{{ item.label }}</span>
        <p v-if="item.detail" class="metrics-strip-detail">{{ item.detail }}</p>
      </div>
    </div>
  </section>
</template>
