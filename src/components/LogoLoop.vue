<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

export interface LogoItem {
  src?: string;
  alt?: string;
  href?: string;
  title?: string;
  text?: string;
  icon?: any; // For passing Vue components directly
}

const props = withDefaults(defineProps<{
  logos: LogoItem[];
  speed?: number;
  direction?: 'left' | 'right' | 'up' | 'down';
  width?: number | string;
  logoHeight?: number;
  gap?: number;
  pauseOnHover?: boolean;
  hoverSpeed?: number;
  fadeOut?: boolean;
  fadeOutColor?: string;
  scaleOnHover?: boolean;
  ariaLabel?: string;
}>(), {
  speed: 120,
  direction: 'left',
  width: '100%',
  logoHeight: 48,
  gap: 64,
  pauseOnHover: undefined,
  hoverSpeed: undefined,
  fadeOut: false,
  fadeOutColor: undefined,
  scaleOnHover: false,
  ariaLabel: 'Partner logos'
});

const containerRef = ref<HTMLDivElement | null>(null);
const trackRef = ref<HTMLDivElement | null>(null);
const seqRef = ref<HTMLUListElement | null>(null);

const seqWidth = ref(0);
const seqHeight = ref(0);
const copyCount = ref(2);
const isHovered = ref(false);

const ANIMATION_CONFIG = {
  SMOOTH_TAU: 0.25,
  MIN_COPIES: 2,
  COPY_HEADROOM: 2
};

const isVertical = computed(() => props.direction === 'up' || props.direction === 'down');

const effectiveHoverSpeed = computed(() => {
  if (props.hoverSpeed !== undefined) return props.hoverSpeed;
  if (props.pauseOnHover === true) return 0;
  if (props.pauseOnHover === false) return undefined;
  return 0;
});

const targetVelocity = computed(() => {
  const magnitude = Math.abs(props.speed);
  let directionMultiplier = 1;
  if (isVertical.value) {
    directionMultiplier = props.direction === 'up' ? 1 : -1;
  } else {
    directionMultiplier = props.direction === 'left' ? 1 : -1;
  }
  const speedMultiplier = props.speed < 0 ? -1 : 1;
  return magnitude * directionMultiplier * speedMultiplier;
});

const updateDimensions = () => {
  if (!containerRef.value || !seqRef.value) return;
  const containerRect = containerRef.value.getBoundingClientRect();
  const sequenceRect = seqRef.value.getBoundingClientRect();
  
  if (isVertical.value) {
    const parentHeight = containerRef.value.parentElement?.clientHeight || 0;
    if (parentHeight > 0) {
      containerRef.value.style.height = `${parentHeight}px`;
    }
    if (sequenceRect.height > 0) {
      seqHeight.value = Math.ceil(sequenceRect.height);
      const viewport = containerRect.height || parentHeight || sequenceRect.height;
      const copiesNeeded = Math.ceil(viewport / sequenceRect.height) + ANIMATION_CONFIG.COPY_HEADROOM;
      copyCount.value = Math.max(ANIMATION_CONFIG.MIN_COPIES, copiesNeeded);
    }
  } else {
    if (sequenceRect.width > 0) {
      seqWidth.value = Math.ceil(sequenceRect.width);
      const copiesNeeded = Math.ceil(containerRect.width / sequenceRect.width) + ANIMATION_CONFIG.COPY_HEADROOM;
      copyCount.value = Math.max(ANIMATION_CONFIG.MIN_COPIES, copiesNeeded);
    }
  }
};

let rafId: number | null = null;
let lastTimestamp: number | null = null;
let offset = 0;
let velocity = 0;

const animate = (timestamp: number) => {
  if (lastTimestamp === null) lastTimestamp = timestamp;
  const deltaTime = Math.max(0, timestamp - lastTimestamp) / 1000;
  lastTimestamp = timestamp;

  const target = isHovered.value && effectiveHoverSpeed.value !== undefined ? effectiveHoverSpeed.value : targetVelocity.value;
  const easingFactor = 1 - Math.exp(-deltaTime / ANIMATION_CONFIG.SMOOTH_TAU);
  velocity += (target - velocity) * easingFactor;

  const seqSize = isVertical.value ? seqHeight.value : seqWidth.value;

  if (seqSize > 0 && trackRef.value) {
    let nextOffset = offset + velocity * deltaTime;
    nextOffset = ((nextOffset % seqSize) + seqSize) % seqSize;
    offset = nextOffset;

    const transformValue = isVertical.value
      ? `translate3d(0, ${-offset}px, 0)`
      : `translate3d(${-offset}px, 0, 0)`;
    trackRef.value.style.transform = transformValue;
  }

  rafId = requestAnimationFrame(animate);
};

let observer: ResizeObserver | null = null;

onMounted(() => {
  // Setup Resize Observer
  if (window.ResizeObserver && containerRef.value && seqRef.value) {
    observer = new ResizeObserver(updateDimensions);
    observer.observe(containerRef.value);
    observer.observe(seqRef.value);
  } else {
    window.addEventListener('resize', updateDimensions);
  }

  // Handle Image Loads for dynamic dimension recalculation
  const images = seqRef.value?.querySelectorAll('img') || [];
  let remaining = images.length;
  const onLoad = () => {
    remaining--;
    if (remaining <= 0) updateDimensions();
  };
  
  if (remaining === 0) {
    updateDimensions();
  } else {
    images.forEach(img => {
      if (img.complete) onLoad();
      else {
        img.addEventListener('load', onLoad, { once: true });
        img.addEventListener('error', onLoad, { once: true });
      }
    });
  }

  // Start Loop
  rafId = requestAnimationFrame(animate);
});

onUnmounted(() => {
  if (observer) observer.disconnect();
  window.removeEventListener('resize', updateDimensions);
  if (rafId !== null) cancelAnimationFrame(rafId);
});

const handleMouseEnter = () => {
  if (effectiveHoverSpeed.value !== undefined) isHovered.value = true;
};
const handleMouseLeave = () => {
  if (effectiveHoverSpeed.value !== undefined) isHovered.value = false;
};

// Fix ref mapping loop issues by dynamically evaluating ref based on index
const setSeqRef = (el: any, index: number) => {
  if (index === 1) {
    seqRef.value = el;
  }
};
</script>

<template>
  <div 
    ref="containerRef"
    class="logoloop"
    :class="{
      'logoloop--vertical': isVertical,
      'logoloop--horizontal': !isVertical,
      'logoloop--fade': fadeOut,
      'logoloop--scale-hover': scaleOnHover
    }"
    :style="{
      '--logoloop-gap': `${gap}px`,
      '--logoloop-logoHeight': `${logoHeight}px`,
      ...(fadeOutColor ? { '--logoloop-fadeColor': fadeOutColor } : {}),
      width: isVertical && width === '100%' ? undefined : (typeof width === 'number' ? `${width}px` : width)
    }"
    role="region"
    :aria-label="ariaLabel"
  >
    <div 
      ref="trackRef" 
      class="logoloop__track"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
      <ul 
        v-for="i in copyCount" 
        :key="i"
        class="logoloop__list"
        role="list"
        :aria-hidden="i > 1"
        :ref="(el) => setSeqRef(el, i)"
      >
        <li 
          v-for="(item, idx) in logos"
          :key="idx"
          class="logoloop__item"
          role="listitem"
        >
          <a v-if="item.href" :href="item.href" class="logoloop__link" target="_blank" rel="noreferrer noopener" :aria-label="item.alt || item.title || 'logo link'">
            <img v-if="item.src" :src="item.src" :alt="item.alt || ''" :title="item.title" draggable="false" loading="lazy" decoding="async" />
            <span v-else-if="item.text" class="logoloop__node">{{ item.text }}</span>
            <component v-else-if="item.icon" :is="item.icon" class="logoloop__node" />
          </a>
          <template v-else>
            <img v-if="item.src" :src="item.src" :alt="item.alt || ''" :title="item.title" draggable="false" loading="lazy" decoding="async" />
            <span v-else-if="item.text" class="logoloop__node">{{ item.text }}</span>
            <component v-else-if="item.icon" :is="item.icon" class="logoloop__node" />
          </template>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.logoloop {
  position: relative;
  --logoloop-fadeColorAuto: var(--color-beige-400); /* Adjusted for site colors */
  overflow: hidden; /* Important for containing the sliding track */
}

.logoloop--vertical {
  height: 100%;
  display: inline-block;
}

.logoloop--scale-hover {
  padding-top: calc(var(--logoloop-logoHeight) * 0.1);
  padding-bottom: calc(var(--logoloop-logoHeight) * 0.1);
}

.logoloop__track {
  display: flex;
  width: max-content;
  will-change: transform;
  user-select: none;
  position: relative;
  z-index: 0;
}

.logoloop--vertical .logoloop__track {
  flex-direction: column;
  height: max-content;
  width: 100%;
}

.logoloop__list {
  display: flex;
  align-items: center;
  margin: 0;
  padding: 0;
  list-style: none;
}

.logoloop--vertical .logoloop__list {
  flex-direction: column;
}

.logoloop__item {
  flex: 0 0 auto;
  margin-right: var(--logoloop-gap);
  font-size: var(--logoloop-logoHeight);
  line-height: 1;
}

.logoloop--vertical .logoloop__item {
  margin-right: 0;
  margin-bottom: var(--logoloop-gap);
}

.logoloop__item:last-child {
  margin-right: var(--logoloop-gap);
}

.logoloop--vertical .logoloop__item:last-child {
  margin-right: 0;
  margin-bottom: var(--logoloop-gap);
}

.logoloop__node {
  display: inline-flex;
  align-items: center;
  font-family: var(--font-primary, sans-serif);
  font-weight: 800;
  color: var(--color-text-400, #333);
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.logoloop__item img {
  height: var(--logoloop-logoHeight);
  width: auto;
  display: block;
  object-fit: contain;
  image-rendering: -webkit-optimize-contrast;
  -webkit-user-drag: none;
  pointer-events: none;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.logoloop--scale-hover .logoloop__item {
  overflow: visible;
}

.logoloop--scale-hover .logoloop__item:hover img,
.logoloop--scale-hover .logoloop__item:hover .logoloop__node {
  transform: scale(1.2);
  transform-origin: center center;
}

.logoloop--scale-hover .logoloop__node {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.logoloop__link {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  border-radius: 4px;
  transition: opacity 0.2s ease;
}

.logoloop__link:hover {
  opacity: 0.8;
}

.logoloop__link:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.logoloop--fade::before,
.logoloop--fade::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: clamp(24px, 15%, 160px);
  pointer-events: none;
  z-index: 10;
}

.logoloop--fade::before {
  left: 0;
  background: linear-gradient(
    to right,
    var(--logoloop-fadeColor, var(--logoloop-fadeColorAuto)) 0%,
    rgba(0, 0, 0, 0) 100%
  );
}

.logoloop--fade::after {
  right: 0;
  background: linear-gradient(
    to left,
    var(--logoloop-fadeColor, var(--logoloop-fadeColorAuto)) 0%,
    rgba(0, 0, 0, 0) 100%
  );
}

.logoloop--vertical.logoloop--fade::before,
.logoloop--vertical.logoloop--fade::after {
  left: 0;
  right: 0;
  width: 100%;
  height: clamp(24px, 8%, 120px);
}

.logoloop--vertical.logoloop--fade::before {
  top: 0;
  bottom: auto;
  background: linear-gradient(
    to bottom,
    var(--logoloop-fadeColor, var(--logoloop-fadeColorAuto)) 0%,
    rgba(0, 0, 0, 0) 100%
  );
}

.logoloop--vertical.logoloop--fade::after {
  bottom: 0;
  top: auto;
  background: linear-gradient(
    to top,
    var(--logoloop-fadeColor, var(--logoloop-fadeColorAuto)) 0%,
    rgba(0, 0, 0, 0) 100%
  );
}

@media (prefers-reduced-motion: reduce) {
  .logoloop__track {
    transform: translate3d(0, 0, 0) !important;
  }

  .logoloop__item img,
  .logoloop__node {
    transition: none !important;
  }
}
</style>
