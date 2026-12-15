<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import gsap from "gsap";

import type { ArchitectureFlowProps } from "../../types";

const props = defineProps<ArchitectureFlowProps>();

const wrapperRef = ref<HTMLElement | null>(null);
const selectedNodeId = ref<string | null>(null);
let ctx: gsap.Context | null = null;

const titleById = computed(() => {
  const map = new Map<string, string>();
  props.nodes.forEach((node) => map.set(node.id, node.title));
  return map;
});

const connectedNodeIds = computed(() => {
  const id = selectedNodeId.value;
  if (!id) return new Set<string>();
  const set = new Set<string>([id]);
  props.flows.forEach((edge) => {
    if (edge.from === id || edge.to === id) {
      set.add(edge.from);
      set.add(edge.to);
    }
  });
  return set;
});

const isNodeActive = (id: string) => {
  if (!selectedNodeId.value) return false;
  return connectedNodeIds.value.has(id);
};

const isFlowHighlighted = (from: string, to: string) => {
  if (!selectedNodeId.value) return false;
  return from === selectedNodeId.value || to === selectedNodeId.value;
};

const toggleNode = (id: string) => {
  selectedNodeId.value = selectedNodeId.value === id ? null : id;
};

onMounted(() => {
  const root = wrapperRef.value;
  if (!root) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ctx = gsap.context(() => {
    const cards = Array.from(root.querySelectorAll<HTMLElement>(".arch-node"));
    if (prefersReduced || cards.length === 0) {
      gsap.set(cards, { opacity: 1, y: 0, clearProps: "opacity,transform" });
      return;
    }
    gsap.fromTo(
      cards,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: "power2.out",
        stagger: 0.06,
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
  <section ref="wrapperRef" class="arch-flow">
    <header class="arch-flow-head">
      <div>
        <h3 class="arch-flow-title">{{ title }}</h3>
        <p v-if="subtitle" class="arch-flow-subtitle">{{ subtitle }}</p>
      </div>
      <span class="arch-flow-hint">Click any component to trace its connections</span>
    </header>

    <div class="arch-node-grid">
      <button
        v-for="(node, idx) in nodes"
        :key="node.id"
        type="button"
        :class="[
          'arch-node',
          {
            'arch-node-selected': selectedNodeId === node.id,
            'arch-node-linked': selectedNodeId && selectedNodeId !== node.id && isNodeActive(node.id),
            'arch-node-dimmed': selectedNodeId && !isNodeActive(node.id),
          },
        ]"
        @click="toggleNode(node.id)"
      >
        <div class="arch-node-top">
          <span class="arch-node-step">{{ String(idx + 1).padStart(2, "0") }}</span>
          <span class="arch-node-layer">{{ node.layer }}</span>
        </div>
        <h4 class="arch-node-title">{{ node.title }}</h4>
        <p class="arch-node-detail">{{ node.detail }}</p>
        <span v-if="node.metric" class="arch-node-metric">{{ node.metric }}</span>
      </button>
    </div>

    <div v-if="flows.length" class="arch-edges" aria-label="System data flow sequence">
      <p class="arch-edges-heading">Signal &amp; Data Flows</p>
      <div class="arch-edges-list">
        <div
          v-for="(edge, idx) in flows"
          :key="`${edge.from}-${edge.to}-${idx}`"
          :class="[
            'arch-edge-item',
            { 'arch-edge-item-active': isFlowHighlighted(edge.from, edge.to) },
          ]"
        >
          <span class="arch-edge-node">{{ titleById.get(edge.from) ?? edge.from }}</span>
          <span class="arch-edge-arrow" aria-hidden="true">→</span>
          <span v-if="edge.label" class="arch-edge-label">{{ edge.label }}</span>
          <span class="arch-edge-arrow" aria-hidden="true">→</span>
          <span class="arch-edge-node">{{ titleById.get(edge.to) ?? edge.to }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.arch-flow {
  grid-column: 1 / 13;
  display: flex;
  flex-direction: column;
  gap: var(--space-md);

  &-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-sm);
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
    margin: 4px 0 0;
  }

  &-hint {
    font-family: var(--font-mono);
    font-size: 11px;
    color: #81bdd8;
    opacity: 0.85;
  }
}

.arch-node-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: var(--space-sm);
}

.arch-node {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  gap: 8px;
  padding: 16px;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(129, 189, 216, 0.22);
  background-color: #162238;
  color: #eef4fa;
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, opacity 0.2s ease, background-color 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: #0086bb;
  }

  &-selected {
    border-color: #81bdd8;
    background-color: #1e3152;
    box-shadow: 0 12px 28px rgba(0, 134, 187, 0.25);
  }

  &-linked {
    border-color: rgba(129, 189, 216, 0.7);
    background-color: #1a2944;
  }

  &-dimmed {
    opacity: 0.45;
  }

  &-top {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  &-step {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    color: #9fb4cc;
  }

  &-layer {
    font-family: var(--font-mono);
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 2px 8px;
    border-radius: 999px;
    background-color: rgba(0, 134, 187, 0.16);
    color: #81bdd8;
  }

  &-title {
    margin: 0;
    font-family: var(--font-body);
    font-size: 15px;
    font-weight: 700;
    line-height: 1.3;
    color: #eef4fa;
  }

  &-detail {
    margin: 0;
    font-family: var(--font-body);
    font-size: 13px;
    line-height: 1.5;
    color: #9fb4cc;
  }

  &-metric {
    margin-top: auto;
    font-family: var(--font-mono);
    font-size: 11.5px;
    font-weight: 600;
    color: #81bdd8;
  }
}

.arch-edges {
  padding: 16px 18px;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(129, 189, 216, 0.2);
  background-color: #0e1726;

  &-heading {
    margin: 0 0 10px;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #81bdd8;
  }

  &-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
}

.arch-edge-item {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: var(--radius-md);
  border: 1px solid rgba(129, 189, 216, 0.16);
  background-color: #162238;
  font-family: var(--font-body);
  font-size: 12px;
  color: #cbd8e6;
  transition: border-color 0.2s ease, background-color 0.2s ease;

  &-active {
    border-color: #81bdd8;
    background-color: #1e3152;
    color: #ffffff;
  }
}

.arch-edge-node {
  font-weight: 600;
}

.arch-edge-arrow {
  color: #0086bb;
  font-family: var(--font-mono);
}

.arch-edge-label {
  font-family: var(--font-mono);
  font-size: 11px;
  color: #81bdd8;
  padding: 1px 6px;
  border-radius: 4px;
  background-color: rgba(129, 189, 216, 0.12);
}
</style>
