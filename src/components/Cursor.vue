<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import { lerp } from "../utils/math";
import gsap from "gsap";
import ArrowRightLong from "./icons/ArrowRightLong.vue";
import { path, projectId } from "../composables/useRouteObserver";
import { raycast } from "../three/utils/raycast";

type CursorMode = "default" | "circle-black" | "circle-white" | "arrow" | "arrow-external";

const TARGET_SELECTOR = "[data-cursor-target], .cursor-target";

const dotRef = ref<HTMLElement | null>(null);
const ringRef = ref<HTMLElement | null>(null);
const projectBadgeRef = ref<HTMLElement | null>(null);

const isInViewport = ref(false);
const isPressed = ref(false);
const isLightSurface = ref(false);
const hasTarget = ref(false);
const detectedMode = ref<CursorMode>("default");
const activeMode = ref<CursorMode>("default");

let pointerX = 0;
let pointerY = 0;
let dotX = 0;
let dotY = 0;
let ringX = 0;
let ringY = 0;
let prefersReducedMotion = false;
let finePointerMq: MediaQueryList | null = null;

const checkCursorContext = (
  element: Element | null,
): { mode: CursorMode; light: boolean; target: boolean } => {
  const rawTarget = element?.closest?.(TARGET_SELECTOR) ?? null;
  const onSecondaryLink = Boolean(element?.closest?.("a"));
  const target = Boolean(rawTarget && !onSecondaryLink);

  let current: Element | null = element;
  let mode: CursorMode = "default";
  let light = false;

  while (current) {
    if (current instanceof HTMLElement) {
      const attr = current.dataset.cursor;
      if (
        mode === "default" &&
        (attr === "circle-black" || attr === "circle-white" || attr === "arrow" || attr === "arrow-external")
      ) {
        mode = attr;
        if (attr === "circle-white") light = true;
      }

      if (mode === "default" && !target) {
        const tag = current.tagName;
        if (tag === "A" || tag === "BUTTON" || current.getAttribute("role") === "button") {
          mode = "circle-black";
        }
      }

      if (
        !light &&
        (current.id === "about" ||
          current.classList.contains("t-about") ||
          current.classList.contains("header-dark") ||
          current.classList.contains("project-resume") ||
          current.dataset.cursorTone === "dark")
      ) {
        light = true;
      }
    }
    current = current.parentElement;
  }

  return { mode, light, target };
};

const tick = () => {
  const hoveringBox = raycast.getHoveringBox();
  activeMode.value = hoveringBox ? "circle-black" : detectedMode.value;

  const dotEase = prefersReducedMotion ? 1 : 0.5;
  const ringEase = prefersReducedMotion ? 1 : 0.16;

  dotX = lerp(dotX, pointerX, dotEase);
  dotY = lerp(dotY, pointerY, dotEase);
  ringX = lerp(ringX, pointerX, ringEase);
  ringY = lerp(ringY, pointerY, ringEase);

  const dx = pointerX - ringX;
  const dy = pointerY - ringY;
  const velocity = prefersReducedMotion ? 0 : Math.min(Math.hypot(dx, dy) * 0.012, 0.28);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  const pressScale = isPressed.value ? 0.86 : 1;

  const locked = hasTarget.value && isInViewport.value;

  if (dotRef.value) {
    const isArrowOrb = activeMode.value === "arrow" || activeMode.value === "arrow-external";
    const showDot = isInViewport.value && !locked && !isArrowOrb ? 1 : 0;
    dotRef.value.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) scale(${pressScale})`;
    dotRef.value.style.opacity = String(showDot);
  }

  if (ringRef.value) {
    const isOrb = activeMode.value === "arrow" || activeMode.value === "arrow-external";
    const sx = (isOrb ? 1 : 1 + velocity) * pressScale;
    const sy = (isOrb ? 1 : 1 - velocity * 0.38) * pressScale;
    const rot = isOrb || velocity < 0.015 ? 0 : angle;
    const ringOpacity = isInViewport.value && !locked ? 1 : 0;

    ringRef.value.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) rotate(${rot}deg) scale(${sx}, ${sy})`;
    ringRef.value.style.opacity = String(ringOpacity);
  }

  if (projectBadgeRef.value) {
    const badgeScale = locked ? pressScale : 0.65;
    projectBadgeRef.value.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) scale(${badgeScale})`;
    projectBadgeRef.value.style.opacity = locked ? "1" : "0";
  }
};

const syncFromPoint = (targetEl: Element | null) => {
  const ctx = checkCursorContext(targetEl);
  detectedMode.value = ctx.mode;
  isLightSurface.value = ctx.light;
  hasTarget.value = ctx.target;
};

const handlePointerMove = (e: PointerEvent) => {
  if (e.pointerType && e.pointerType !== "mouse") return;
  if (!isInViewport.value) {
    isInViewport.value = true;
    dotX = e.clientX;
    dotY = e.clientY;
    ringX = e.clientX;
    ringY = e.clientY;
  }
  pointerX = e.clientX;
  pointerY = e.clientY;
  syncFromPoint(e.target as Element | null);
};

const handleScroll = () => {
  if (!isInViewport.value) return;
  syncFromPoint(document.elementFromPoint(pointerX, pointerY));
};

const handleMouseLeave = () => {
  isInViewport.value = false;
  isPressed.value = false;
  hasTarget.value = false;
};

const handlePointerDown = (e: PointerEvent) => {
  if (e.pointerType && e.pointerType !== "mouse") return;
  isPressed.value = true;
};

const handlePointerUp = () => {
  isPressed.value = false;
};

const syncCustomCursorClass = () => {
  if (finePointerMq?.matches) {
    document.documentElement.classList.add("has-custom-cursor");
  } else {
    document.documentElement.classList.remove("has-custom-cursor");
  }
};

onMounted(() => {
  prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  finePointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");
  syncCustomCursorClass();
  finePointerMq.addEventListener("change", syncCustomCursorClass);

  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  pointerX = dotX = ringX = cx;
  pointerY = dotY = ringY = cy;

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerdown", handlePointerDown, { passive: true });
  window.addEventListener("pointerup", handlePointerUp, { passive: true });
  window.addEventListener("scroll", handleScroll, { passive: true, capture: true });
  document.documentElement.addEventListener("pointerleave", handleMouseLeave);
  window.addEventListener("blur", handleMouseLeave);
  gsap.ticker.add(tick);
});

watch(
  () => path.value,
  () => {
    detectedMode.value = "default";
    activeMode.value = "default";
    hasTarget.value = false;
  },
);

onUnmounted(() => {
  document.documentElement.classList.remove("has-custom-cursor");
  finePointerMq?.removeEventListener("change", syncCustomCursorClass);
  window.removeEventListener("pointermove", handlePointerMove);
  window.removeEventListener("pointerdown", handlePointerDown);
  window.removeEventListener("pointerup", handlePointerUp);
  window.removeEventListener("scroll", handleScroll, { capture: true });
  document.documentElement.removeEventListener("pointerleave", handleMouseLeave);
  window.removeEventListener("blur", handleMouseLeave);
  gsap.ticker.remove(tick);
});
</script>

<template>
  <div
    class="cursor-layer"
    :class="{ [`project-${projectId}`]: projectId !== null }"
    aria-hidden="true"
  >
    <!-- Circular spinning "VIEW PROJECT" cursor badge on project cards -->
    <div
      ref="projectBadgeRef"
      class="cursor-project-badge"
      :class="{ 'cursor-project-badge-light': isLightSurface }"
    >
      <svg class="cursor-badge-spin" viewBox="0 0 100 100" width="96" height="96">
        <defs>
          <path id="main-cursor-circle-path" d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" />
        </defs>
        <text class="cursor-badge-text">
          <textPath href="#main-cursor-circle-path" startOffset="0%">
            VIEW PROJECT · VIEW PROJECT ·
          </textPath>
        </text>
      </svg>
      <span class="cursor-badge-arrow">↗</span>
    </div>

    <!-- Default roaming orbital halo & arrow orb -->
    <div
      ref="ringRef"
      class="cursor-ring"
      :class="[
        `cursor-ring-${activeMode}`,
        { 'cursor-ring-light': isLightSurface && activeMode !== 'arrow' && activeMode !== 'arrow-external' },
      ]"
    >
      <ArrowRightLong
        v-if="activeMode === 'arrow' || activeMode === 'arrow-external'"
        :class="['cursor-orb-arrow', { 'cursor-orb-arrow-ext': activeMode === 'arrow-external' }]"
      />
    </div>

    <!-- Precision center dot -->
    <div
      ref="dotRef"
      class="cursor-dot"
      :class="{
        'cursor-dot-interactive': activeMode === 'circle-black' || activeMode === 'circle-white' || hasTarget,
        'cursor-dot-light': isLightSurface,
      }"
    />
  </div>
</template>

<style scoped lang="scss">
.cursor-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9999;
  display: none;

  @include mixins.hover {
    display: block;
  }
}

.cursor-project-badge {
  --cb-bg: #263c70;
  --cb-fg: #ffffff;
  --cb-border: #151c28;
  position: fixed;
  top: 0;
  left: 0;
  width: 96px;
  height: 96px;
  margin: -48px 0 0 -48px;
  border-radius: 50%;
  background-color: var(--cb-bg);
  border: 1.5px solid var(--cb-border);
  box-shadow: 0 10px 26px -8px rgba(21, 28, 40, 0.45);
  display: grid;
  place-items: center;
  opacity: 0;
  will-change: transform, opacity;
  transition: opacity 0.2s ease;

  &-light {
    --cb-bg: #81bdd8;
    --cb-fg: #151c28;
    --cb-border: #ffffff;
  }
}

.cursor-badge-spin {
  width: 96px;
  height: 96px;
  animation: cursor-badge-rotate 9s linear infinite;
}

.cursor-badge-text {
  font-family: "JetBrains Mono", var(--font-mono, monospace);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.12em;
  fill: var(--cb-fg);
  text-transform: uppercase;
}

.cursor-badge-arrow {
  position: absolute;
  font-family: var(--font-body);
  font-size: 20px;
  font-weight: 700;
  color: var(--cb-fg);
  line-height: 1;
}

@keyframes cursor-badge-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cursor-badge-spin {
    animation: none;
  }
}

.cursor-ring {
  position: fixed;
  top: -17px;
  left: -17px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1.5px solid rgba(38, 60, 112, 0.55);
  background: rgba(226, 233, 240, 0.14);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  will-change: transform, opacity;
  transition:
    width 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    height 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    top 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    left 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.22s ease;

  &-circle-black,
  &-circle-white {
    top: -23px;
    left: -23px;
    width: 46px;
    height: 46px;
    border-width: 2px;
    border-color: #263c70;
    background: rgba(38, 60, 112, 0.08);
    box-shadow: 0 0 18px -4px rgba(38, 60, 112, 0.3);
  }

  &-light {
    border-color: rgba(255, 255, 255, 0.85);
    background: rgba(255, 255, 255, 0.12);
    box-shadow: 0 0 18px -4px rgba(129, 189, 216, 0.45);
  }

  &-arrow,
  &-arrow-external {
    top: -27px;
    left: -27px;
    width: 54px;
    height: 54px;
    border-color: transparent;
    background-color: var(--color-accent-400, #263c70);
    box-shadow: 0 12px 26px -8px rgba(38, 60, 112, 0.55);
  }
}

.cursor-orb-arrow {
  width: 22px;
  color: var(--color-accent-text-400, #ffffff);
  --icon-color: var(--color-accent-text-400, #ffffff);
  transition: transform 0.2s ease;

  &-ext {
    transform: rotate(-45deg);
  }
}

.cursor-dot {
  position: fixed;
  top: -4px;
  left: -4px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #151c28;
  opacity: 0;
  will-change: transform, opacity;
  transition:
    background-color 0.2s ease,
    width 0.2s ease,
    height 0.2s ease,
    top 0.2s ease,
    left 0.2s ease,
    opacity 0.15s ease;

  &-interactive {
    top: -3px;
    left: -3px;
    width: 6px;
    height: 6px;
    background-color: #263c70;
  }

  &-light {
    background-color: #ffffff;
  }
}
</style>
