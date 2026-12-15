<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import gsap from "gsap";

import type { IncidentLogProps } from "../../types";

defineProps<IncidentLogProps>();

const wrapperRef = ref<HTMLElement | null>(null);
let ctx: gsap.Context | null = null;

onMounted(() => {
  const root = wrapperRef.value;
  if (!root) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ctx = gsap.context(() => {
    const entries = Array.from(root.querySelectorAll<HTMLElement>(".incident-entry"));
    if (prefersReduced || entries.length === 0) {
      gsap.set(entries, { opacity: 1, x: 0, clearProps: "opacity,transform" });
      return;
    }
    gsap.fromTo(
      entries,
      { opacity: 0, x: -16 },
      {
        opacity: 1,
        x: 0,
        duration: 0.45,
        ease: "power2.out",
        stagger: 0.1,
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
  <section ref="wrapperRef" class="incident-log">
    <div class="incident-log-head">
      <h3 class="incident-log-title">{{ title }}</h3>
      <p v-if="subtitle" class="incident-log-subtitle">{{ subtitle }}</p>
    </div>

    <div class="incident-log-timeline">
      <article
        v-for="entry in entries"
        :key="entry.id"
        class="incident-entry"
      >
        <div class="incident-entry-top">
          <div class="incident-entry-badges">
            <span class="incident-entry-id">{{ entry.id }}</span>
            <span :class="['incident-entry-sev', `incident-entry-sev-${entry.severity}`]">
              {{ entry.severity }}
            </span>
          </div>
          <h4 class="incident-entry-title">{{ entry.issue }}</h4>
        </div>

        <dl class="incident-entry-grid">
          <div class="incident-entry-cell">
            <dt>Symptom</dt>
            <dd>{{ entry.symptom }}</dd>
          </div>
          <div class="incident-entry-cell">
            <dt>Root Cause</dt>
            <dd>{{ entry.rootCause }}</dd>
          </div>
          <div class="incident-entry-cell">
            <dt>Fix Applied</dt>
            <dd>{{ entry.fix }}</dd>
          </div>
          <div class="incident-entry-cell">
            <dt>Verification</dt>
            <dd class="incident-entry-verified">{{ entry.verifiedBy }}</dd>
          </div>
        </dl>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
.incident-log {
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

  &-timeline {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
    padding-left: 18px;
    border-left: 2px solid rgba(0, 134, 187, 0.45);
  }
}

.incident-entry {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  padding: 18px 20px;
  border-radius: var(--radius-xl);
  border: 1px solid rgba(129, 189, 216, 0.24);
  background-color: #162238;
  box-shadow: 0 12px 26px rgba(6, 12, 24, 0.26);

  &::before {
    content: "";
    position: absolute;
    left: -25px;
    top: 24px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: 2px solid #81bdd8;
    background-color: #0c1422;
  }

  &-top {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &-badges {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &-id {
    font-family: var(--font-mono);
    font-size: 11.5px;
    font-weight: 700;
    color: #81bdd8;
    padding: 2px 8px;
    border-radius: 6px;
    background-color: rgba(129, 189, 216, 0.14);
  }

  &-sev {
    font-family: var(--font-mono);
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 2px 8px;
    border-radius: 999px;

    &-critical {
      background-color: rgba(248, 113, 113, 0.18);
      color: #fecaca;
      border: 1px solid rgba(248, 113, 113, 0.45);
    }

    &-high {
      background-color: rgba(251, 191, 36, 0.16);
      color: #fde68a;
      border: 1px solid rgba(251, 191, 36, 0.4);
    }

    &-medium {
      background-color: rgba(56, 189, 248, 0.16);
      color: #bae6fd;
      border: 1px solid rgba(56, 189, 248, 0.4);
    }
  }

  &-title {
    margin: 0;
    font-family: var(--font-body);
    font-size: clamp(16px, 1.5vw, 19px);
    font-weight: 700;
    color: #eef4fa;
  }

  &-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
    margin: 0;

    @include mixins.mq("md") {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  &-cell {
    padding: 12px 14px;
    border-radius: var(--radius-md);
    background-color: #0e1726;
    border: 1px solid rgba(129, 189, 216, 0.14);

    dt {
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #81bdd8;
      margin-bottom: 4px;
    }

    dd {
      margin: 0;
      font-family: var(--font-body);
      font-size: 13.5px;
      line-height: 1.55;
      color: #cbd8e6;
    }
  }

  &-verified {
    color: #d6eef8 !important;
  }
}
</style>
