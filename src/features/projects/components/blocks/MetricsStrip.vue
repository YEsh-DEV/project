<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import gsap from "gsap";

import type { MetricsStripProps } from "../../types";

defineProps<MetricsStripProps>();

const wrapperRef = ref<HTMLElement | null>(null);
let ctx: gsap.Context | null = null;

onMounted(() => {
  const root = wrapperRef.value;
  if (!root) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ctx = gsap.context(() => {
    const cards = Array.from(root.querySelectorAll<HTMLElement>(".metrics-strip-card"));
    if (prefersReduced || cards.length === 0) {
      gsap.set(cards, { opacity: 1, y: 0, clearProps: "opacity,transform" });
      return;
    }
    gsap.fromTo(
      cards,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out",
        stagger: 0.08,
        scrollTrigger: {
          trigger: root,
          start: "top 88%",
          once: true,
        },
      },
    );
  }, root);
});

onUnmounted(() => {
  ctx?.revert();
  ctx = null;
});
</script>

<template>
  <section ref="wrapperRef" class="metrics-strip">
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

<style scoped lang="scss">
.metrics-strip {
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

  &-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: var(--space-md);
    width: 100%;
  }

  &-card {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 18px 20px;
    border-radius: var(--radius-xl);
    border: 1px solid rgba(129, 189, 216, 0.24);
    background-color: #162238;
    box-shadow: 0 12px 26px rgba(6, 12, 24, 0.28);
    overflow: hidden;

    &::before {
      content: "";
      position: absolute;
      inset: 0 0 auto 0;
      height: 2px;
      background: linear-gradient(90deg, #263c70, #0086bb, #81bdd8);
    }
  }

  &-value {
    font-family: var(--font-mono);
    font-size: clamp(22px, 2.6vw, 30px);
    font-weight: 700;
    line-height: 1.15;
    color: #eef4fa;
  }

  &-label {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #81bdd8;
  }

  &-detail {
    font-family: var(--font-body);
    font-size: 13px;
    line-height: 1.45;
    color: #9fb4cc;
    margin: 0;
  }
}
</style>
