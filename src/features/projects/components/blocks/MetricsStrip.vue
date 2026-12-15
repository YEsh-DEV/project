<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import gsap from "gsap";

import type { MetricsStripProps } from "../../types";

defineProps<MetricsStripProps>();

const wrapperRef = ref<HTMLDivElement | null>(null);
let ctx: gsap.Context | null = null;

onMounted(() => {
  if (!wrapperRef.value) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ctx = gsap.context(() => {
    const cards = Array.from(wrapperRef.value.querySelectorAll<HTMLElement>(".metrics-strip-card"));
    gsap.set(wrapperRef.value, { opacity: 1 });
    if (prefersReduced || cards.length === 0) {
      gsap.set(cards, { opacity: 1, y: 0, clearProps: "opacity,y" });
      return;
    }
    gsap.fromTo(
      cards,
      { opacity: 0, y: 22 },
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        ease: "power2.out",
        stagger: 0.1,
        scrollTrigger: {
          trigger: wrapperRef.value,
          start: "top 88%",
          toggleActions: "play none none reverse",
        },
      },
    );
  }, wrapperRef.value);
});

onUnmounted(() => {
  ctx?.revert();
  ctx = null;
});
</script>

<template>
  <section class="metrics-strip" ref="wrapperRef">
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
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.metrics-strip-title {
  font-family: var(--font-sans);
  font-size: clamp(18px, 1.6vw, 24px);
  font-weight: 800;
  letter-spacing: -0.01em;
  color: #151c28;
  margin: 0;
}

.metrics-strip-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-md);
  width: 100%;

  @include mixins.mq("sm") {
    grid-template-columns: repeat(4, 1fr);
  }
}

.metrics-strip-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  padding: var(--space-md) var(--space-lg);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-beige-700);
  background-color: #ffffff;
  box-shadow: 0 10px 24px rgba(21, 28, 40, 0.06);
  opacity: 0;
  will-change: opacity, transform;

  .metrics-strip-value {
    font-family: var(--font-mono);
    font-size: clamp(22px, 3vw, 32px);
    font-weight: 700;
    line-height: 1.1;
    color: #151c28;
    letter-spacing: -0.02em;
  }

  .metrics-strip-label {
    font-family: var(--font-body);
    font-size: var(--font-size-xs);
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #475569;
  }

  .metrics-strip-detail {
    font-family: var(--font-body);
    font-size: var(--font-size-xs);
    line-height: 1.4;
    color: #475569;
    margin: 0;
  }
}

// Dark theme project pages.
:deep(.project-content-components-dark) {
  .metrics-strip-title {
    color: #e2e9f0;
  }
  .metrics-strip-card {
    border-color: rgba(181, 196, 212, 0.25);
    background-color: #151c28;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
  }
  .metrics-strip-value {
    color: #e2e9f0;
  }
  .metrics-strip-label {
    color: #81bdd8;
  }
  .metrics-strip-detail {
    color: #b5c4d4;
  }
}
</style>
