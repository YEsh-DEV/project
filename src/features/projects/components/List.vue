<script setup lang="ts">
import { computed } from "vue";

export interface Props {
  title?: string;
  items: string[];
  size?: "sm" | "md" | "lg";
}

const props = defineProps<Props>();

const classes = computed(() => ["list", `list-size-${props.size ?? "md"}`]);
</script>

<template>
  <section :class="classes">
    <h3 v-if="props.title" class="list-title">{{ props.title }}</h3>
    <ul class="list-items">
      <li v-for="item in props.items" :key="item" class="list-item" v-html="item"></li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  grid-column: 1 / 13;
  padding: var(--space-lg) var(--space-xl);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(129, 189, 216, 0.22);
  background-color: rgba(255, 255, 255, 0.04);

  &-title {
    font-family: var(--font-sans);
    font-size: clamp(26px, 2.8vw, 38px);
    font-weight: 800;
    line-height: 1.1;
    color: var(--color-text-400);
    margin: 0;
  }

  &-items {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    max-width: 74ch;
    list-style: none;
    padding: 0;
    margin: 0;
  }

  &-item {
    position: relative;
    padding-left: 22px;
    font-family: var(--font-body);
    font-size: clamp(15px, 1.35vw, 17px);
    line-height: 1.65;
    color: var(--color-text-300);

    &::before {
      content: "";
      position: absolute;
      left: 2px;
      top: 0.68em;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background-color: #0086bb;
    }

    :deep(strong) {
      color: var(--color-text-400);
      font-weight: 600;
    }

    :deep(code) {
      font-family: var(--font-mono);
      font-size: 0.88em;
      padding: 2px 6px;
      border-radius: 6px;
      background-color: rgba(129, 189, 216, 0.14);
      color: #81bdd8;
    }
  }
}
</style>
