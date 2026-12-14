<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import { lerp } from "../utils/math";
import gsap from "gsap";
import ArrowRightLong from "./icons/ArrowRightLong.vue";
import { path, projectId } from "../composables/useRouteObserver";
import { raycast } from "../three/utils/raycast";

type CursorMode = "default" | "circle-black" | "circle-white" | "arrow" | "arrow-external";

interface SpringState {
  x: number;
  v: number;
}

const CORNER_ANGLES = [0, 90, 180, 270];
const QUARTER = Math.PI / 2;
const TARGET_SELECTOR = "[data-cursor-target], .cursor-target";
const TARGET_CORNER_SIZE = 16;
const TARGET_THICKNESS = 3;
const TARGET_PADDING = 8;
const TARGET_HOVER_DURATION = 0.2;

const springStep = (state: SpringState, goal: number, stiffness: number, damping: number, dt: number) => {
  const steps = 2;
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    state.v += (stiffness * (goal - state.x) - damping * state.v) * h;
    state.x += state.v * h;
  }
};

const dotRef = ref<HTMLElement | null>(null);
const ringRef = ref<HTMLElement | null>(null);
const targetLayerRef = ref<HTMLElement | null>(null);
const targetLabelRef = ref<HTMLElement | null>(null);
const targetCornerRefs = ref<(HTMLElement | null)[]>([]);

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

let lockedTarget: HTMLElement | null = null;
let targetRadius = 0;
let targetQuarter = 0;
let targetLabelText = "";
let lastFrameTime = 0;

const tCenterX: SpringState = { x: 0, v: 0 };
const tCenterY: SpringState = { x: 0, v: 0 };
const tHalfW: SpringState = { x: 18, v: 0 };
const tHalfH: SpringState = { x: 18, v: 0 };
const tRadius: SpringState = { x: 4, v: 0 };
const tTurn: SpringState = { x: 0, v: 0 };
const tLock: SpringState = { x: 0, v: 0 };
const tPress: SpringState = { x: 0, v: 0 };

const setCornerRef = (el: unknown, idx: number) => {
  targetCornerRefs.value[idx] = el instanceof HTMLElement ? el : null;
};

const checkCursorContext = (
  element: Element | null,
): { mode: CursorMode; light: boolean; target: HTMLElement | null } => {
  const target = (element?.closest?.(TARGET_SELECTOR) as HTMLElement | null) ?? null;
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

const lockTarget = (next: HTMLElement | null) => {
  if (next === lockedTarget) return;
  const wasNull = lockedTarget === null;
  lockedTarget = next;
  hasTarget.value = next !== null;

  if (next) {
    if (wasNull) {
      // Seed target springs from the current dot location so corners burst outward smoothly from cursor
      tCenterX.x = dotX;
      tCenterY.x = dotY;
      tCenterX.v = 0;
      tCenterY.v = 0;
      tHalfW.x = 18;
      tHalfH.x = 18;
      tHalfW.v = 0;
      tHalfH.v = 0;
      tTurn.x = -0.35;
      tTurn.v = 0;
    }
    targetQuarter = Math.round(tTurn.x / QUARTER);
    targetRadius = parseFloat(getComputedStyle(next).borderTopLeftRadius) || 0;
    targetLabelText = next.getAttribute("data-cursor-label") || "";
  } else {
    targetLabelText = "";
  }
};

const tick = () => {
  const now = performance.now();
  const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 1 / 60;
  lastFrameTime = now;

  if (lockedTarget && !lockedTarget.isConnected) {
    lockTarget(null);
  }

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

  // TargetCursor corner spring kinematics (inspired by React Bits TargetCursor)
  const rect = lockedTarget && isInViewport.value ? lockedTarget.getBoundingClientRect() : null;
  const locked = Boolean(rect && isInViewport.value);
  const snapW = 4.6 / TARGET_HOVER_DURATION;
  const snapK = snapW * snapW;
  const snapC = 2 * 0.62 * snapW;

  springStep(tLock, locked ? 1 : 0, snapK, 2 * snapW, dt);
  springStep(tPress, isPressed.value ? 1 : 0, 900, 40, dt);

  let goalX = dotX;
  let goalY = dotY;
  let goalW = 16;
  let goalH = 16;
  let goalR = 4;

  if (rect && locked) {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const lean = prefersReducedMotion ? 0 : 0.05;
    goalX = cx + (pointerX - cx) * lean;
    goalY = cy + (pointerY - cy) * lean;
    const odd = Math.abs(targetQuarter) % 2 === 1;
    const w = rect.width / 2 + TARGET_PADDING;
    const h = rect.height / 2 + TARGET_PADDING;
    goalW = odd ? h : w;
    goalH = odd ? w : h;
    goalR = Math.min(targetRadius + TARGET_PADDING, TARGET_CORNER_SIZE);
  }

  const followK = locked ? snapK : 2200;
  const followC = locked ? snapC : 2 * Math.sqrt(2200);
  if (prefersReducedMotion && locked) {
    tCenterX.x = goalX;
    tCenterY.x = goalY;
    tHalfW.x = goalW;
    tHalfH.x = goalH;
    tRadius.x = goalR;
    tTurn.x = targetQuarter * QUARTER;
  } else {
    springStep(tCenterX, goalX, followK, followC, dt);
    springStep(tCenterY, goalY, followK, followC, dt);
    springStep(tHalfW, goalW, snapK, snapC, dt);
    springStep(tHalfH, goalH, snapK, snapC, dt);
    springStep(tRadius, goalR, snapK, 2 * snapW, dt);
    springStep(tTurn, locked ? targetQuarter * QUARTER : 0, snapK, snapC, dt);
  }

  // Precision center dot
  if (dotRef.value) {
    const pressScale = 1 - tPress.x * 0.35;
    const isArrowOrb = !locked && (activeMode.value === "arrow" || activeMode.value === "arrow-external");
    const hideDot = isArrowOrb ? 0 : 1;
    dotRef.value.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) scale(${pressScale * hideDot})`;
    dotRef.value.style.opacity = isInViewport.value ? String(hideDot) : "0";
  }

  // Roaming orbital halo (fades out cleanly while TargetCursor brackets lock onto a card)
  if (ringRef.value) {
    const pressScale = 1 - tPress.x * 0.14;
    const isOrb = activeMode.value === "arrow" || activeMode.value === "arrow-external";
    const sx = (isOrb ? 1 : 1 + velocity) * pressScale;
    const sy = (isOrb ? 1 : 1 - velocity * 0.38) * pressScale;
    const rot = isOrb || velocity < 0.015 ? 0 : angle;
    const ringVisibility = isInViewport.value ? Math.max(0, 1 - tLock.x * 1.4) : 0;

    ringRef.value.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) rotate(${rot}deg) scale(${sx}, ${sy})`;
    ringRef.value.style.opacity = ringVisibility.toFixed(3);
  }

  // TargetCursor 4 snapping brackets + optional label
  if (targetLayerRef.value) {
    const squeeze = 1 - tPress.x * 0.04;
    const cos = Math.cos(tTurn.x);
    const sin = Math.sin(tTurn.x);
    const hw = Math.max(0, tHalfW.x) * squeeze;
    const hh = Math.max(0, tHalfH.x) * squeeze;
    const localCorners: readonly [number, number][] = [
      [-hw, -hh],
      [hw, -hh],
      [hw, hh],
      [-hw, hh],
    ];
    const cornerRadius = Math.max(0, Math.min(tRadius.x, TARGET_CORNER_SIZE));
    const degrees = (tTurn.x * 180) / Math.PI;
    let minLeft = Infinity;
    let minTop = Infinity;

    targetCornerRefs.value.forEach((corner, i) => {
      if (!corner) return;
      const [lx, ly] = localCorners[i]!;
      const x = tCenterX.x + lx * cos - ly * sin;
      const y = tCenterY.x + lx * sin + ly * cos;
      minLeft = Math.min(minLeft, x);
      minTop = Math.min(minTop, y);
      corner.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(CORNER_ANGLES[i]! + degrees).toFixed(2)}deg)`;
      corner.style.width = `${TARGET_CORNER_SIZE}px`;
      corner.style.height = `${TARGET_CORNER_SIZE}px`;
      corner.style.borderWidth = `${TARGET_THICKNESS}px 0 0 ${TARGET_THICKNESS}px`;
      corner.style.borderTopLeftRadius = `${cornerRadius.toFixed(2)}px`;
    });

    const targetOpacity = isInViewport.value ? Math.max(0, Math.min(1, tLock.x)) : 0;
    targetLayerRef.value.style.opacity = targetOpacity.toFixed(3);

    if (targetLabelRef.value) {
      const shown = targetLabelText && locked ? Math.max(0, Math.min(1, tLock.x)) : 0;
      if (targetLabelText && targetLabelRef.value.textContent !== targetLabelText) {
        targetLabelRef.value.textContent = targetLabelText;
      }
      targetLabelRef.value.style.transform = `translate3d(${minLeft.toFixed(2)}px, ${(minTop - 10).toFixed(2)}px, 0) translateY(-100%) translateY(${((1 - shown) * 4).toFixed(2)}px)`;
      targetLabelRef.value.style.opacity = shown.toFixed(3);
    }
  }
};

const syncFromPoint = (targetEl: Element | null) => {
  const ctx = checkCursorContext(targetEl);
  detectedMode.value = ctx.mode;
  isLightSurface.value = ctx.light;
  lockTarget(ctx.target);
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
  const el = document.elementFromPoint(pointerX, pointerY);
  syncFromPoint(el);
};

const handleMouseLeave = () => {
  isInViewport.value = false;
  isPressed.value = false;
  lockTarget(null);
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
  pointerX = cx;
  pointerY = cy;
  dotX = cx;
  dotY = cy;
  ringX = cx;
  ringY = cy;
  tCenterX.x = cx;
  tCenterY.x = cy;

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
    lockTarget(null);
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
    <!-- React Bits TargetCursor 4 corner brackets + optional badge -->
    <div
      ref="targetLayerRef"
      class="target-cursor"
      :class="{ 'target-cursor-light': isLightSurface }"
    >
      <div
        v-for="(angle, i) in CORNER_ANGLES"
        :key="angle"
        :ref="(el) => setCornerRef(el, i)"
        class="target-cursor-corner"
      />
      <div ref="targetLabelRef" class="target-cursor-label"></div>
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

.target-cursor {
  --tc-color: #263c70;
  --tc-badge-bg: #263c70;
  --tc-badge-text: #ffffff;
  position: fixed;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  will-change: opacity;

  &-light {
    --tc-color: #81bdd8;
    --tc-badge-bg: #e2e9f0;
    --tc-badge-text: #151c28;
  }

  &-corner {
    position: absolute;
    top: 0;
    left: 0;
    box-sizing: border-box;
    border-style: solid;
    border-color: var(--tc-color);
    transform-origin: 0 0;
    will-change: transform;
    filter: drop-shadow(0 2px 6px rgba(21, 28, 40, 0.16));
  }

  &-label {
    position: absolute;
    top: 0;
    left: 0;
    padding: 5px 12px;
    border-radius: 999px;
    background: var(--tc-badge-bg);
    color: var(--tc-badge-text);
    font-family: var(--font-sans);
    font-size: 14px;
    font-weight: 700;
    line-height: 1.1;
    white-space: nowrap;
    box-shadow: 0 8px 20px -8px rgba(21, 28, 40, 0.35);
    opacity: 0;
    will-change: transform, opacity;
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
