<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import gsap from "gsap";

import type { ArchitectureFlowProps } from "../../types";

defineProps<ArchitectureFlowProps>();

const wrapperRef = ref<HTMLDivElement | null>(null);
const surfaceRef = ref<HTMLDivElement | null>(null);
const lineRefs = ref<(SVGLineElement | null)[]>([]);
let ctx: gsap.Context | null = null;

const nodeIndexById = computed(() => {
  const map = new Map<string, number>();
  props.nodes.forEach((n, i) => map.set(n.id, i));
  return map;
});

const columnLayout = computed(() => {
  const width = surfaceRef.value?.clientWidth ?? window.innerWidth;
  return width < 840;
});

const positions = computed(() => {
  const nodes = props.nodes;
  const column = columnLayout.value;
  const layers: string[] = [];
  nodes.forEach((n) => {
    if (!layers.includes(n.layer)) layers.push(n.layer);
  });
  const perLayer = new Map<string, number>();
  nodes.forEach((n) => perLayer.set(n.layer, (perLayer.get(n.layer) ?? 0) + 1));
  const seen = new Map<string, number>();
  return nodes.map((n, i) => {
    const layer = n.layer;
    const layerIndex = layers.indexOf(layer);
    const indexInLayer = (seen.get(layer) ?? 0);
    seen.set(layer, indexInLayer + 1);
    const totalInLayer = Math.max(perLayer.get(layer) ?? 1, 1);
    let left: number;
    let top: number;
    if (column) {
      left = 50;
      top = nodes.length === 1 ? 50 : +(12 + (i * 76) / Math.max(nodes.length - 1, 1)).toFixed(1);
    } else {
      left = layers.length === 1 ? 50 : +(22 + (layerIndex * 56) / Math.max(layers.length - 1, 1)).toFixed(1);
      top = +(((indexInLayer + 1) / (totalInLayer + 1)) * 76 + 12).toFixed(1);
    }
    return { left, top };
  });
});

const edges = computed(() => {
  return props.flows.map((edge) => {
    const from = positions.value[nodeIndexById.value.get(edge.from)! ?? 0];
    const to = positions.value[nodeIndexById.value.get(edge.to)! ?? 0];
    const column = columnLayout.value;
    return {
      x1: from.left,
      y1: from.top,
      x2: column ? from.left : to.left,
      y2: column ? to.top : to.top,
      label: edge.label,
    };
  });
});

const edgeLengths = computed(() => {
  return edges.value.map((e) => {
    const dx = e.x2 - e.x1;
    const dy = e.y2 - e.y1;
    return Math.hypot(dx, dy);
  });
});

onMounted(() => {
  if (!wrapperRef.value) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ctx = gsap.context(() => {
    const nodes = Array.from(wrapperRef.value.querySelectorAll<HTMLElement>(".arch-flow-node"));
    const labels = Array.from(wrapperRef.value.querySelectorAll<HTMLElement>(".arch-flow-edge-label"));
    const lines = lineRefs.value.filter(Boolean) as SVGLineElement[];

    if (prefersReduced) {
      gsap.set(nodes, { opacity: 1, y: 0, clearProps: "opacity,y" });
      gsap.set(lines, { strokeDashoffset: 0, opacity: 1 });
      gsap.set(labels, { opacity: 1 });
      return;
    }

    gsap.set(lines, (el, i) => {
      const len = edgeLengths.value[i] || 120;
      return { strokeDasharray: len, strokeDashoffset: len, opacity: 0 };
    });
    gsap.set(labels, { opacity: 0 });
    gsap.set(nodes, { opacity: 0, y: 18 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapperRef.value,
        start: "top 88%",
        toggleActions: "play none none reverse",
      },
    });
    tl.to(nodes, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", stagger: 0.1 }, 0);
    tl.to(
      lines,
      { strokeDashoffset: 0, opacity: 1, duration: 0.6, ease: "power2.out", stagger: 0.08 },
      0,
    );
    tl.to(labels, { opacity: 1, duration: 0.4, stagger: 0.08 }, 0);
  }, wrapperRef.value);
});

onUnmounted(() => {
  ctx?.revert();
  ctx = null;
});
</script>

<template>
  <section class="arch-flow" ref="wrapperRef">
    <h3 class="arch-flow-title">{{ title }}</h3>
    <p v-if="subtitle" class="arch-flow-subtitle">{{ subtitle }}</p>
    <div class="arch-flow-surface" ref="surfaceRef">
      <svg class="arch-flow-svg" viewBox="0 0 100 100" preserveAspectRatio="none" pointer-events="none">
        <defs>
          <marker
            id="arch-flow-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="3"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <polygon points="0 0, 6 3, 0 6" fill="#263c70" />
          </marker>
        </defs>
        <line
          v-for="(edge, i) in edges"
          :key="i"
          ref="el => (lineRefs.value[i] = el)"
          class="arch-flow-edge"
          :x1="edge.x1"
          :y1="edge.y1"
          :x2="edge.x2"
          :y2="edge.y2"
          marker-end="url(#arch-flow-arrow)"
        />
        <text
          v-for="(edge, i) in edges"
          :key="i + '-label'"
          v-if="edge.label"
          class="arch-flow-edge-label"
          :x="+( ((edge.x1 + edge.x2) / 2) ).toFixed(1)"
          :y="+( ((edge.y1 + edge.y2) / 2 - 5) ).toFixed(1)"
          fill="#475569"
          font-size="11px"
          font-family="var(--font-mono)"
          text-anchor="middle"
        >
          {{ edge.label }}
        </text>
      </svg>
      <div
        v-for="(node, i) in props.nodes"
        :key="node.id"
        class="arch-flow-node"
        :style="{ left: positions.value[i].left + '%', top: positions.value[i].top + '%' }"
      >
        <span class="arch-flow-layer">{{ node.layer }}</span>
        <h4 class="arch-flow-node-title">{{ node.title }}</h4>
        <p class="arch-flow-detail">{{ node.detail }}</p>
        <span v-if="node.metric" class="arch-flow-metric">{{ node.metric }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.arch-flow {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.arch-flow-title {
  font-family: var(--font-sans);
  font-size: clamp(18px, 1.6vw, 24px);
  font-weight: 800;
  letter-spacing: -0.01em;
  color: #151c28;
  margin: 0;
}

.arch-flow-subtitle {
  font-family: var(--font-body);
  font-size: var(--font-size-sm);
  line-height: 1.4;
  color: #475569;
  margin: 0;
}

.arch-flow-surface {
  position: relative;
  width: 100%;
  min-height: 260px;
}

.arch-flow-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.arch-flow-edge {
  stroke: #94a3b8;
  stroke-width: 2;
  fill: none;
}

.arch-flow-edge-label {
  fill: #475569;
}

.arch-flow-node {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  width: clamp(150px, 22vw, 210px);
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-beige-700);
  background-color: #ffffff;
  box-shadow: 0 10px 24px rgba(21, 28, 40, 0.08);
}

.arch-flow-layer {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #0086bb;
}

.arch-flow-node-title {
  font-family: var(--font-body);
  font-size: var(--font-size-sm);
  font-weight: 700;
  line-height: 1.25;
  color: #151c28;
  margin: 0;
}

.arch-flow-detail {
  font-family: var(--font-body);
  font-size: var(--font-size-xs);
  line-height: 1.4;
  color: #475569;
  margin: 0;
}

.arch-flow-metric {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  font-weight: 700;
  color: #263c70;
}

// Dark theme project pages.
:deep(.project-content-components-dark) {
  .arch-flow-title {
    color: #e2e9f0;
  }
  .arch-flow-subtitle {
    color: #b5c4d4;
  }
  .arch-flow-edge {
    stroke: rgba(181, 196, 212, 0.35);
  }
  .arch-flow-edge-label {
    fill: #81bdd8;
  }
  .arch-flow-layer {
    color: #0086bb;
  }
  .arch-flow-node-title {
    color: #e2e9f0;
  }
  .arch-flow-detail {
    color: #b5c4d4;
  }
  .arch-flow-metric {
    color: #81bdd8;
  }
  .arch-flow-node {
    border-color: rgba(181, 196, 212, 0.25);
    background-color: #151c28;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
  }
}
</style>
