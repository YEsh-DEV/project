<script setup lang="ts">
import { computed } from "vue";

export interface Props {
  title?: string;
  text?: string;
}

const props = defineProps<Props>();

const classes = computed(() => ({
  text: true,
  "text-with-title": !!props.title,
}));
</script>

<template>
  <article :class="classes" v-if="props.title">
    <h3 class="text-title">{{ props.title }}</h3>
    <div class="text-content" v-html="props.text"></div>
  </article>
  <div v-else class="text text-content" v-html="props.text"></div>
</template>

<style scoped lang="scss">
.text {
  grid-column: 1 / 13;

  &-with-title {
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
    padding: var(--space-lg) var(--space-xl);
    border-radius: var(--radius-xl);
    border: 1px solid rgba(129, 189, 216, 0.22);
    background-color: rgba(255, 255, 255, 0.04);
  }

  &-title {
    font-family: var(--font-sans);
    font-size: clamp(26px, 2.8vw, 38px);
    font-weight: 800;
    line-height: 1.1;
    color: var(--color-text-400);
    margin: 0;
  }

  &-content {
    max-width: 74ch;
    font-family: var(--font-body);
    font-size: clamp(15.5px, 1.4vw, 17.5px);
    line-height: 1.75;
    color: var(--color-text-300);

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
