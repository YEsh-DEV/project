<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import gsap from "gsap";
import { lerp } from "../../../utils/math";

const dotRef = ref<HTMLElement | null>(null);
const ringRef = ref<HTMLElement | null>(null);
const projectBadgeRef = ref<HTMLElement | null>(null);

const isActive = ref(false);
const isVisible = ref(false);
const isInteractive = ref(false);
const isProjectHover = ref(false);
const isPressed = ref(false);

let finePointerMq: MediaQueryList | null = null;
let reducedMotion = false;
let pointerX = 0;
let pointerY = 0;
let dotX = 0;
let dotY = 0;
let ringX = 0;
let ringY = 0;

const inspectTarget = (el: Element | null) => {
  if (!el) {
    isInteractive.value = false;
    isProjectHover.value = false;
    return;
  }
  const projectRow = el.closest("[data-project-cursor]");
  // If hovering a secondary external link inside the row, use normal interactive ring
  const secondaryAction = el.closest("[data-cursor-secondary]");
  if (projectRow && !secondaryAction) {
    isProjectHover.value = true;
    isInteractive.value = true;
    return;
  }
  isProjectHover.value = false;
  isInteractive.value = Boolean(el.closest("a, button, [role='button'], [role='switch']"));
};

const tick = () => {
  if (!isActive.value) return;

  const dotEase = reducedMotion ? 1 : 0.5;
  const ringEase = reducedMotion ? 1 : 0.16;

  dotX = lerp(dotX, pointerX, dotEase);
  dotY = lerp(dotY, pointerY, dotEase);
  ringX = lerp(ringX, pointerX, ringEase);
  ringY = lerp(ringY, pointerY, ringEase);

  const dx = pointerX - ringX;
  const dy = pointerY - ringY;
  const velocity = reducedMotion ? 0 : Math.min(Math.hypot(dx, dy) * 0.012, 0.25);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  const pressScale = isPressed.value ? 0.84 : 1;

  if (dotRef.value) {
    const showDot = isVisible.value && !isProjectHover.value ? 1 : 0;
    dotRef.value.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) scale(${pressScale})`;
    dotRef.value.style.opacity = String(showDot);
  }

  if (ringRef.value) {
    const showRing = isVisible.value && !isProjectHover.value ? 1 : 0;
    const sx = (1 + velocity) * pressScale;
    const sy = (1 - velocity * 0.35) * pressScale;
    const rot = velocity < 0.015 ? 0 : angle;
    ringRef.value.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) rotate(${rot}deg) scale(${sx}, ${sy})`;
    ringRef.value.style.opacity = String(showRing);
  }

  if (projectBadgeRef.value) {
    const showBadge = isVisible.value && isProjectHover.value ? 1 : 0;
    const scale = isProjectHover.value ? pressScale : 0.65;
    projectBadgeRef.value.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) scale(${scale})`;
    projectBadgeRef.value.style.opacity = String(showBadge);
  }
};

const onPointerMove = (e: PointerEvent) => {
  if (e.pointerType && e.pointerType !== "mouse") return;
  if (!isVisible.value) {
    isVisible.value = true;
    dotX = e.clientX;
    dotY = e.clientY;
    ringX = e.clientX;
    ringY = e.clientY;
  }
  pointerX = e.clientX;
  pointerY = e.clientY;
  inspectTarget(e.target as Element | null);
};

const onScroll = () => {
  if (!isVisible.value) return;
  inspectTarget(document.elementFromPoint(pointerX, pointerY));
};

const onLeave = () => {
  isVisible.value = false;
  isPressed.value = false;
  isProjectHover.value = false;
};

const onDown = (e: PointerEvent) => {
  if (e.pointerType && e.pointerType !== "mouse") return;
  isPressed.value = true;
};

const onUp = () => {
  isPressed.value = false;
};

const syncCursorCapability = () => {
  const enabled = Boolean(finePointerMq?.matches && !reducedMotion);
  isActive.value = enabled;
  document.documentElement.classList.toggle("has-custom-cursor", enabled);
};

onMounted(() => {
  reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  finePointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");
  syncCursorCapability();
  finePointerMq.addEventListener("change", syncCursorCapability);

  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  pointerX = dotX = ringX = cx;
  pointerY = dotY = ringY = cy;

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true, capture: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  window.addEventListener("blur", onLeave);
  gsap.ticker.add(tick);
});

onBeforeUnmount(() => {
  document.documentElement.classList.remove("has-custom-cursor");
  finePointerMq?.removeEventListener("change", syncCursorCapability);
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerdown", onDown);
  window.removeEventListener("pointerup", onUp);
  window.removeEventListener("scroll", onScroll, { capture: true });
  document.documentElement.removeEventListener("pointerleave", onLeave);
  window.removeEventListener("blur", onLeave);
  gsap.ticker.remove(tick);
});
</script>

<template>
  <div v-if="isActive" class="rc-layer" aria-hidden="true">
    <!-- Default center dot (matches main site) -->
    <div ref="dotRef" class="rc-dot" :class="{ 'is-interactive': isInteractive }" />

    <!-- Default lagging orbital ring (matches main site) -->
    <div ref="ringRef" class="rc-ring" :class="{ 'is-interactive': isInteractive }" />

    <!-- Circular spinning "VIEW PROJECT" cursor badge -->
    <div ref="projectBadgeRef" class="rc-project-badge">
      <svg class="rc-badge-spin" viewBox="0 0 100 100" width="92" height="92">
        <defs>
          <path id="rc-circle-text-path" d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
        </defs>
        <text class="rc-badge-text">
          <textPath href="#rc-circle-text-path" startOffset="0%">
            VIEW PROJECT · VIEW PROJECT ·
          </textPath>
        </text>
      </svg>
      <span class="rc-badge-arrow">↗</span>
    </div>
  </div>
</template>

<style scoped>
.rc-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9999;
}

.rc-dot {
  position: fixed;
  top: 0;
  left: 0;
  width: 7px;
  height: 7px;
  margin: -3.5px 0 0 -3.5px;
  border-radius: 50%;
  background-color: var(--ink);
  will-change: transform, opacity;
  transition: width 0.16s ease, height 0.16s ease, margin 0.16s ease, background-color 0.16s ease;
}

.rc-dot.is-interactive {
  width: 5px;
  height: 5px;
  margin: -2.5px 0 0 -2.5px;
  background-color: var(--accent);
}

.rc-ring {
  position: fixed;
  top: 0;
  left: 0;
  width: 28px;
  height: 28px;
  margin: -14px 0 0 -14px;
  border-radius: 50%;
  border: 1.5px solid var(--ink);
  will-change: transform, opacity;
  transition: width 0.2s ease, height 0.2s ease, margin 0.2s ease, border-color 0.2s ease;
}

.rc-ring.is-interactive {
  width: 40px;
  height: 40px;
  margin: -20px 0 0 -20px;
  border-color: var(--accent);
}

.rc-project-badge {
  position: fixed;
  top: 0;
  left: 0;
  width: 92px;
  height: 92px;
  margin: -46px 0 0 -46px;
  border-radius: 50%;
  background-color: var(--accent);
  border: 1.5px solid var(--ink);
  color: #141414;
  display: grid;
  place-items: center;
  opacity: 0;
  will-change: transform, opacity;
  transition: opacity 0.2s ease;
}

.rc-badge-spin {
  width: 92px;
  height: 92px;
  animation: rc-rotate 9s linear infinite;
}

.rc-badge-text {
  font-family: var(--font-code);
  font-size: 9.2px;
  font-weight: 600;
  letter-spacing: 0.12em;
  fill: #141414;
  text-transform: uppercase;
}

.rc-badge-arrow {
  position: absolute;
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 700;
  color: #141414;
  line-height: 1;
}

@keyframes rc-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .rc-layer {
    display: none;
  }
}
</style>
