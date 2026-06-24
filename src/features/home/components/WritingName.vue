<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';

const props = defineProps<{
  show: boolean;
}>();

const INK = '#282624';
const INK2 = '#593322';

// Use refs to get DOM elements
const svgRef = ref<SVGElement | null>(null);
const textRef = ref<SVGTextElement | null>(null);
const dotRef = ref<SVGCircleElement | null>(null);
const flourishRef = ref<SVGPathElement | null>(null);
const ringRef = ref<SVGCircleElement | null>(null);

const rafRef = ref<number | null>(null);
const syncRafRef = ref<number | null>(null);
const startTimeRef = ref<number | null>(null);
const totalLenRef = ref<number>(8000);
const fontReadyRef = ref<boolean>(false);
const DURATION_MS = 3000;

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const startDrawing = () => {
  const textEl = textRef.value;
  const dotEl = dotRef.value;
  const svgEl = svgRef.value;
  if (!textEl || !svgEl) return;

  const bbox = textEl.getBBox();
  startTimeRef.value = performance.now();

  const tick = (now: number) => {
    const elapsed = now - (startTimeRef.value || 0);
    const raw = Math.min(elapsed / DURATION_MS, 1);
    const eased = easeInOutCubic(raw);

    // 1. Update stroke-dashoffset
    const total = totalLenRef.value;
    textEl.style.strokeDashoffset = `${total * (1 - eased)}`;

    // 2. Move the ink-dot cursor
    if (dotEl) {
      const x = bbox.x + eased * bbox.width;
      const y = bbox.y + bbox.height * 0.62 + Math.sin(eased * Math.PI * 6) * (bbox.height * 0.18);

      try {
        dotEl.setAttribute('cx', x.toString());
        dotEl.setAttribute('cy', y.toString());
        dotEl.style.opacity = raw < 0.97 ? '1' : '0';
      } catch (_) {}
    }

    if (raw < 1) {
      rafRef.value = requestAnimationFrame(tick);
    } else {
      // 3. Stroke complete -> fade fill in
      textEl.style.transition = 'fill-opacity 0.95s ease';
      textEl.style.fillOpacity = '1';

      // 4. Draw flourish after a short pause
      setTimeout(() => {
        const path = flourishRef.value;
        if (!path) return;
        const pLen = path.getTotalLength();
        path.style.strokeDasharray = `${pLen}`;
        path.style.strokeDashoffset = `${pLen}`;
        path.getBoundingClientRect(); // force reflow
        path.style.transition = 'stroke-dashoffset 1.3s cubic-bezier(0.22, 1, 0.36, 1)';
        path.style.strokeDashoffset = '0';
        if (path.parentElement) {
          path.parentElement.style.opacity = '1';
          path.parentElement.style.transition = 'opacity 0.1s';
        }
      }, 220);
    }
  };

  rafRef.value = requestAnimationFrame(tick);
};

onMounted(() => {
  if (document.fonts) {
    document.fonts
      .load('700 120px "Dancing Script"')
      .then(() => {
        fontReadyRef.value = true;
        const textEl = textRef.value;
        if (textEl && textEl.isConnected) {
          const len = textEl.getComputedTextLength();
          totalLenRef.value = Math.max(len * 3.5, 4000);
          textEl.style.strokeDasharray = `${totalLenRef.value}`;
          textEl.style.strokeDashoffset = `${totalLenRef.value}`;
        }
      })
      .catch(() => { fontReadyRef.value = true; });
  } else {
    fontReadyRef.value = true;
  }
  
  const sync = () => {
    if (dotRef.value && ringRef.value) {
      ringRef.value.setAttribute('cx', dotRef.value.getAttribute('cx') || '0');
      ringRef.value.setAttribute('cy', dotRef.value.getAttribute('cy') || '0');
    }
    syncRafRef.value = requestAnimationFrame(sync);
  };
  sync();
});

const init = () => {
  const textEl = textRef.value;
  if (!textEl) return;
  const len = textEl.getComputedTextLength();
  totalLenRef.value = Math.max(len * 3.5, 4000);
  textEl.style.strokeDasharray = `${totalLenRef.value}`;
  textEl.style.strokeDashoffset = `${totalLenRef.value}`;
  requestAnimationFrame(startDrawing);
};

watch(() => props.show, (newVal) => {
  if (!newVal) return;
  if (fontReadyRef.value) {
    requestAnimationFrame(init);
  } else {
    if (document.fonts) {
      document.fonts.load('700 120px "Dancing Script"').then(init).catch(init);
    } else {
      init();
    }
  }
}, { immediate: true });

onBeforeUnmount(() => {
  if (rafRef.value) cancelAnimationFrame(rafRef.value);
  if (syncRafRef.value) cancelAnimationFrame(syncRafRef.value);
});
</script>

<template>
  <div v-if="show" class="hn-wrap" aria-label="Yeshwanth">
    <svg
      ref="svgRef"
      class="hn-svg"
      viewBox="0 0 680 140"
      xmlns="http://www.w3.org/2000/svg"
      overflow="visible"
      aria-hidden="true"
    >
      <text
        ref="textRef"
        x="6"
        y="108"
        class="hn-text-path"
        :style="{
          fontFamily: '&quot;Dancing Script&quot;, &quot;Brush Script MT&quot;, cursive',
          fontWeight: 700,
          fontSize: '120px',
          fill: INK,
          fillOpacity: 0,
          stroke: INK,
          strokeWidth: '1.4px',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          paintOrder: 'stroke fill',
          strokeDasharray: 8000,
          strokeDashoffset: 8000,
        }"
      >
        Yeshwanth
      </text>

      <circle
        ref="dotRef"
        r="4.5"
        :fill="INK"
        style="filter: drop-shadow(0 0 4px rgba(40,38,36,0.60)); transition: opacity 0.25s ease;"
      />
      <circle
        ref="ringRef"
        class="hn-dot-ring"
        r="8"
        fill="none"
        :stroke="INK"
        stroke-width="1"
        style="opacity: 0;"
      />
    </svg>

    <svg
      class="hn-flourish-svg"
      viewBox="0 0 680 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      overflow="visible"
      aria-hidden="true"
      style="opacity: 0;"
    >
      <path
        ref="flourishRef"
        d="M 6 26 C 75 10, 155 36, 235 20 C 315 4,  395 30, 475 16 C 520 9,  555 26, 580 15 Q 600 8  608 12 Q 614 16 610 21"
        :stroke="INK2"
        stroke-width="1.85"
        stroke-linecap="round"
        stroke-linejoin="round"
        fill="none"
        style="stroke-dasharray: 9999; stroke-dashoffset: 9999;"
      />
    </svg>
  </div>
</template>

<style scoped>
.hn-wrap {
  position: relative;
  display: block;
  margin-bottom: 0.8rem;
  overflow: visible;
}

.hn-svg {
  display: block;
  width: 100%;
  max-width: 580px;
  height: auto;
  overflow: visible;
}

.hn-text-path {
  paint-order: stroke fill;
  pointer-events: none;
}

.hn-dot-ring {
  opacity: 0;
  animation: hn-ring-pulse 0.9s ease-out infinite;
}

@keyframes hn-ring-pulse {
  0%   { r: 6;  opacity: 0.55; }
  100% { r: 14; opacity: 0; }
}

.hn-flourish-svg {
  display: block;
  width: 100%;
  max-width: 580px;
  height: 32px;
  margin-top: -6px;
  overflow: visible;
}

.hn-svg,
.hn-flourish-svg {
  filter: drop-shadow(0 8px 20px rgba(40, 38, 36, 0.10));
}
</style>
