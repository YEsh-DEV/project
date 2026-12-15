<script setup lang="ts">
import type { DecisionGridProps } from "../../types";

defineProps<DecisionGridProps>();
</script>

<template>
  <section class="decision-grid">
    <h3 class="decision-grid-title">{{ title }}</h3>
    <div class="decision-grid-list">
      <article v-for="decision in decisions" :key="decision.challenge" class="decision-grid-card">
        <h4>{{ decision.challenge }}</h4>
        <p>{{ decision.options }}</p>
        <p>{{ decision.chosen }}</p>
        <p>{{ decision.outcome }}</p>
      </article>
    </div>
  </section>
</template>
