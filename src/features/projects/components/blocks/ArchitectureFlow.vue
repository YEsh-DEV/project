<script setup lang="ts">
import type { ArchitectureFlowProps } from "../../types";

defineProps<ArchitectureFlowProps>();
</script>

<template>
  <section class="arch-flow">
    <h3 class="arch-flow-title">{{ title }}</h3>
    <p v-if="subtitle" class="arch-flow-subtitle">{{ subtitle }}</p>
    <div class="arch-flow-nodes">
      <div v-for="node in nodes" :key="node.id" class="arch-flow-node">
        <span class="arch-flow-layer">{{ node.layer }}</span>
        <h4 class="arch-flow-node-title">{{ node.title }}</h4>
        <p class="arch-flow-detail">{{ node.detail }}</p>
      </div>
    </div>
  </section>
</template>
