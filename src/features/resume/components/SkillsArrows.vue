<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MARQUEE_ROW_BOTTOM, MARQUEE_ROW_TOP } from "../data/resumeData";

gsap.registerPlugin(ScrollTrigger);

// High-signal subset positioned cleanly along the two opposing wavy tracks
const topLogos = MARQUEE_ROW_TOP.slice(0, 6).map((logo, idx, arr) => ({
  ...logo,
  // Right -> Left
  x: 88 - (idx * 76) / Math.max(1, arr.length - 1),
  y: idx % 2 === 0 ? 27 : 73,
}));

const bottomLogos = MARQUEE_ROW_BOTTOM.slice(0, 6).map((logo, idx, arr) => ({
  ...logo,
  // Left -> Right
  x: 12 + (idx * 76) / Math.max(1, arr.length - 1),
  y: idx % 2 === 0 ? 27 : 73,
}));

const sectionRef = ref<HTMLElement | null>(null);
const pathTopRef = ref<SVGPathElement | null>(null);
const arrowTopRef = ref<SVGPolylineElement | null>(null);
const pathBottomRef = ref<SVGPathElement | null>(null);
const arrowBottomRef = ref<SVGPolylineElement | null>(null);

let ctx: gsap.Context | null = null;

onMounted(() => {
  const root = sectionRef.value;
  if (!root) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  ctx = gsap.context(() => {
    const topPath = pathTopRef.value!;
    const topArrow = arrowTopRef.value!;
    const bottomPath = pathBottomRef.value!;
    const bottomArrow = arrowBottomRef.value!;
    const topIcons = Array.from(root.querySelectorAll<HTMLElement>(".nb-wave-icon-top"));
    const bottomIcons = Array.from(root.querySelectorAll<HTMLElement>(".nb-wave-icon-bottom"));

    if (prefersReduced) {
      gsap.set([topPath, bottomPath], { strokeDasharray: "none", strokeDashoffset: 0 });
      gsap.set([topArrow, bottomArrow], { opacity: 1 });
      gsap.set([...topIcons, ...bottomIcons], { scale: 1, opacity: 1 });
      return;
    }

    const topLen = topPath.getTotalLength();
    const bottomLen = bottomPath.getTotalLength();

    gsap.set(topPath, { strokeDasharray: topLen, strokeDashoffset: topLen });
    gsap.set(bottomPath, { strokeDasharray: bottomLen, strokeDashoffset: bottomLen });
    gsap.set([topArrow, bottomArrow], { opacity: 0 });
    gsap.set([...topIcons, ...bottomIcons], { scale: 0, opacity: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: "top 85%",
        end: "center 52%",
        scrub: 1,
      },
    });

    tl.to(topPath, { strokeDashoffset: 0, ease: "none", duration: 1 }, 0)
      .to(topArrow, { opacity: 1, duration: 0.12 }, 0.88)
      .to(
        topIcons,
        {
          scale: 1,
          opacity: 1,
          stagger: { each: 0.08, from: "start" },
          duration: 0.35,
          ease: "back.out(1.5)",
        },
        0,
      );

    tl.to(bottomPath, { strokeDashoffset: 0, ease: "none", duration: 1 }, 0.08)
      .to(bottomArrow, { opacity: 1, duration: 0.12 }, 0.96)
      .to(
        bottomIcons,
        {
          scale: 1,
          opacity: 1,
          stagger: { each: 0.08, from: "start" },
          duration: 0.35,
          ease: "back.out(1.5)",
        },
        0.08,
      );
  }, root);
});

onBeforeUnmount(() => {
  ctx?.revert();
  ctx = null;
});
</script>

<template>
  <div ref="sectionRef" class="nb-arrows-stack" aria-label="Primary engineering stack visual timeline">
    <!-- Top arrow track: Right -> Left -->
    <div class="nb-wave-track">
      <div class="nb-wave-meta">
        <span>← Right to Left</span>
        <span>SDE, Distributed Systems &amp; Cloud</span>
      </div>
      <div class="nb-wave-canvas">
        <svg class="nb-wave-svg" viewBox="0 0 1000 180" preserveAspectRatio="none" aria-hidden="true">
          <path
            ref="pathTopRef"
            d="M 1000 90 C 800 140, 600 40, 500 90 C 400 140, 200 40, 20 90"
            fill="none"
            stroke="var(--ink)"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <polyline
            ref="arrowTopRef"
            points="38 76, 14 90, 38 104"
            fill="none"
            stroke="var(--accent)"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>

        <div
          v-for="logo in topLogos"
          :key="`top-${logo.name}`"
          class="nb-wave-node nb-wave-icon-top"
          :style="{ left: `${logo.x}%`, top: `${logo.y}%` }"
        >
          <img :src="logo.icon" :alt="logo.name" width="22" height="22" decoding="async" class="nb-wave-img" />
          <span class="nb-wave-label">{{ logo.name }}</span>
        </div>
      </div>
    </div>

    <!-- Bottom arrow track: Left -> Right (Reverse) -->
    <div class="nb-wave-track">
      <div class="nb-wave-meta nb-wave-meta-rev">
        <span>AI, ML, GraphRAG &amp; Edge Vision</span>
        <span>Left to Right →</span>
      </div>
      <div class="nb-wave-canvas">
        <svg class="nb-wave-svg" viewBox="0 0 1000 180" preserveAspectRatio="none" aria-hidden="true">
          <path
            ref="pathBottomRef"
            d="M 0 90 C 200 40, 400 140, 500 90 C 600 40, 800 140, 980 90"
            fill="none"
            stroke="var(--ink)"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <polyline
            ref="arrowBottomRef"
            points="962 76, 986 90, 962 104"
            fill="none"
            stroke="var(--accent)"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>

        <div
          v-for="logo in bottomLogos"
          :key="`bot-${logo.name}`"
          class="nb-wave-node nb-wave-icon-bottom"
          :style="{ left: `${logo.x}%`, top: `${logo.y}%` }"
        >
          <img :src="logo.icon" :alt="logo.name" width="22" height="22" decoding="async" class="nb-wave-img" />
          <span class="nb-wave-label">{{ logo.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nb-arrows-stack {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding-bottom: 24px;
  border-bottom: 1.5px solid color-mix(in srgb, var(--ink) 22%, transparent);
}

.nb-wave-track {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nb-wave-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-family: var(--font-code);
  font-size: 0.75rem;
  color: var(--muted);
}

.nb-wave-canvas {
  position: relative;
  width: 100%;
  height: 158px;
}

.nb-wave-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.nb-wave-node {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 44px;
  height: 44px;
  background-color: var(--paper);
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.nb-wave-node:hover {
  z-index: 5;
  transform: translate(-50%, -50%) translate(-2px, -2px);
  box-shadow: 3px 3px 0 var(--ink);
}

.nb-wave-img {
  width: 22px;
  height: 22px;
  object-fit: contain;
}

.nb-wave-label {
  position: absolute;
  top: -28px;
  left: 50%;
  transform: translateX(-50%);
  background-color: var(--ink);
  color: var(--paper);
  padding: 2px 7px;
  border-radius: 2px;
  font-family: var(--font-code);
  font-size: 0.6875rem;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.16s ease;
}

.nb-wave-node:hover .nb-wave-label {
  opacity: 1;
}

@media (max-width: 640px) {
  .nb-wave-canvas {
    height: 132px;
  }

  .nb-wave-node {
    width: 34px;
    height: 34px;
  }

  .nb-wave-img {
    width: 17px;
    height: 17px;
  }
}

@media print {
  .nb-arrows-stack {
    display: none !important;
  }
}
</style>
