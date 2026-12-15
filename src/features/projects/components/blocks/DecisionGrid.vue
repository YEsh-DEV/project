<script setup lang="ts">
import type { DecisionGridProps } from "../../types";

defineProps<DecisionGridProps>();
</script>

<template>
  <section class="decision-grid">
    <h3 class="decision-grid-title">{{ title }}</h3>
    <div class="decision-grid-list">
      <article v-for="decision in decisions" :key="decision.challenge" class="decision-card">
        <div class="decision-card-head">
          <span class="decision-card-kicker">Trade-off</span>
          <h4 class="decision-card-title">{{ decision.challenge }}</h4>
        </div>

        <div class="decision-card-row">
          <span class="decision-card-label">Options Evaluated</span>
          <p class="decision-card-copy">{{ decision.options }}</p>
        </div>

        <div class="decision-card-row decision-card-chosen">
          <span class="decision-card-label">Chosen Architecture</span>
          <p class="decision-card-copy-strong">{{ decision.chosen }}</p>
        </div>

        <div class="decision-card-row">
          <span class="decision-card-label">Outcome</span>
          <p class="decision-card-copy">{{ decision.outcome }}</p>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
.decision-grid {
  grid-column: 1 / 13;
  display: flex;
  flex-direction: column;
  gap: var(--space-md);

  &-title {
    font-family: var(--font-sans);
    font-size: clamp(26px, 2.8vw, 38px);
    font-weight: 800;
    color: var(--color-text-400);
    margin: 0;
  }

  &-list {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-md);

    @include mixins.mq("md") {
      grid-template-columns: repeat(2, 1fr);
    }
  }
}

.decision-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 20px;
  border-radius: var(--radius-xl);
  border: 1px solid rgba(129, 189, 216, 0.24);
  background-color: #162238;

  &-head {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(129, 189, 216, 0.16);
  }

  &-kicker {
    font-family: var(--font-mono);
    font-size: 10.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #81bdd8;
  }

  &-title {
    margin: 0;
    font-family: var(--font-body);
    font-size: 16.5px;
    font-weight: 700;
    color: #eef4fa;
  }

  &-row {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  &-chosen {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    background-color: #1e3152;
    border-left: 3px solid #0086bb;
  }

  &-label {
    font-family: var(--font-mono);
    font-size: 10.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: #81bdd8;
  }

  &-copy {
    margin: 0;
    font-family: var(--font-body);
    font-size: 13.5px;
    line-height: 1.5;
    color: #9fb4cc;
  }

  &-copy-strong {
    margin: 0;
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 600;
    line-height: 1.45;
    color: #ffffff;
  }
}
</style>
