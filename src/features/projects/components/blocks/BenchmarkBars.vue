<script setup lang="ts">
import type { BenchmarkBarsProps } from "../../types";

defineProps<BenchmarkBarsProps>();
</script>

<template>
  <section class="benchmark-bars">
    <h3 class="benchmark-bars-title">{{ title }}</h3>
    <p v-if="subtitle" class="benchmark-bars-subtitle">{{ subtitle }}</p>
    <div class="benchmark-bars-rows">
      <div v-for="row in rows" :key="row.label" class="benchmark-bars-row">
        <span>{{ row.label }}</span>
        <span>{{ row.displayValue }}</span>
      </div>
    </div>
  </section>
</template>
