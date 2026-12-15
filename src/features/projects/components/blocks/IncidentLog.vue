<script setup lang="ts">
import type { IncidentLogProps } from "../../types";

defineProps<IncidentLogProps>();
</script>

<template>
  <section class="incident-log">
    <h3 class="incident-log-title">{{ title }}</h3>
    <p v-if="subtitle" class="incident-log-subtitle">{{ subtitle }}</p>
    <div class="incident-log-entries">
      <article v-for="entry in entries" :key="entry.id" class="incident-log-entry">
        <h4>{{ entry.id }} · {{ entry.issue }}</h4>
        <p>{{ entry.symptom }}</p>
        <p>{{ entry.rootCause }}</p>
        <p>{{ entry.fix }}</p>
        <p>{{ entry.verifiedBy }}</p>
      </article>
    </div>
  </section>
</template>
