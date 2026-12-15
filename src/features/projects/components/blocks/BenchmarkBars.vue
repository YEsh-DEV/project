<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from "vue";
import gsap from "gsap";

import type { BenchmarkBarsProps } from "../../types";

const props = defineProps<BenchmarkBarsProps>();

const wrapperRef = ref<HTMLElement | null>(null);
let ctx: gsap.Context | null = null;

const maxValue = computed(() => Math.max(...props.rows.map((r) => r.value), 1));

const barWidth = (value: number) => {
  const pct = (value / maxValue.value) * 100;
  return `${Math.max(4, Math.min(100, +pct.toFixed(1)))}%`;
};

onMounted(() => {
  const root = wrapperRef.value;
  if (!root) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ctx = gsap.context(() => {
    const fills = Array.from(root.querySelectorAll<HTMLElement>(".bench-bar-fill"));
    if (prefersReduced || fills.length === 0) return;

    fills.forEach((fill, idx) => {
      const targetWidth = barWidth(props.rows[idx]?.value ?? 0);
      gsap.fromTo(
        fill,
        { width: "0%" },
        {
          width: targetWidth,
          duration: 0.7,
          delay: idx * 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top 88%",
            once: true,
          },
        },
      );
    });
  }, root);
});

onUnmounted(() => {
  ctx?.revert();
  ctx = null;
});
</script>

<template>
  <section ref="wrapperRef" class="bench-bars">
    <div class="bench-bars-head">
      <h3 class="bench-bars-title">{{ title }}</h3>
      <p v-if="subtitle" class="bench-bars-subtitle">{{ subtitle }}</p>
    </div>

    <div class="bench-bars-card">
      <div v-for="row in rows" :key="row.label" class="bench-row">
        <div class="bench-row-meta">
          <div class="bench-row-left">
            <span class="bench-row-label">{{ row.label }}</span>
            <span v-if="row.note" class="bench-row-note">{{ row.note }}</span>
          </div>
          <span :class="['bench-row-value', { 'bench-row-value-hi': row.highlight }]">
            {{ row.displayValue }}
          </span>
        </div>

        <div class="bench-bar-track" role="presentation">
          <div
            :class="['bench-bar-fill', { 'bench-bar-fill-hi': row.highlight }]"
            :style="{ width: barWidth(row.value) }"
          ></div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.bench-bars {
  grid-column: 1 / 13;
  display: flex;
  flex-direction: column;
  gap: var(--space-md);

  &-head {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &-title {
    font-family: var(--font-sans);
    font-size: clamp(26px, 2.8vw, 38px);
    font-weight: 800;
    color: var(--color-text-400);
    margin: 0;
  }

  &-subtitle {
    font-family: var(--font-body);
    font-size: 14px;
    color: var(--color-text-300);
    margin: 0;
  }

  &-card {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 20px;
    border-radius: var(--radius-xl);
    border: 1px solid rgba(129, 189, 216, 0.24);
    background-color: #162238;
  }
}

.bench-row {
  display: flex;
  flex-direction: column;
  gap: 8px;

  &-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }

  &-left {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 8px;
  }

  &-label {
    font-family: var(--font-body);
    font-size: 14.5px;
    font-weight: 700;
    color: #eef4fa;
  }

  &-note {
    font-family: var(--font-body);
    font-size: 12.5px;
    color: #9fb4cc;
  }

  &-value {
    font-family: var(--font-mono);
    font-size: 13.5px;
    font-weight: 700;
    color: #cbd8e6;

    &-hi {
      color: #81bdd8;
    }
  }
}

.bench-bar-track {
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background-color: #0e1726;
  overflow: hidden;
}

.bench-bar-fill {
  height: 100%;
  border-radius: 999px;
  background-color: #475569;

  &-hi {
    background: linear-gradient(90deg, #263c70, #0086bb, #81bdd8);
    box-shadow: 0 0 12px rgba(0, 134, 187, 0.45);
  }
}
</style>
