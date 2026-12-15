<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue';

const props = defineProps<{ show: boolean }>();

// ─── Refs ─────────────────────────────────────────────────────────────
const textRef     = ref<SVGTextElement | null>(null);
const dotRef      = ref<SVGCircleElement | null>(null);
const ringRef     = ref<SVGCircleElement | null>(null);
const flourishRef = ref<SVGPathElement | null>(null);
const flourishSvg = ref<SVGElement | null>(null);
const rafRef      = ref<number | null>(null);
const startRef    = ref<number | null>(null);
let flourishTimer: ReturnType<typeof setTimeout> | null = null;

// ─── Timing ───────────────────────────────────────────────────────────
// 1100ms — snappier to sync perfectly with 3D model reveal
const DURATION = 1100;

// ─── Easing: snappy start, smooth flowing, gentle finish ──────────────
function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// ─── Main drawing animation ───────────────────────────────────────────
function startAnim() {
  const textEl = textRef.value;
  const dotEl  = dotRef.value;
  const ringEl = ringRef.value;
  if (!textEl) return;

  // For SVG <text>, strokeDasharray must cover the FULL outline of all glyphs.
  // The glyph outline perimeter ≈ computedTextLength × 7.5 for cursive fonts.
  // We use a generous fixed value so it always covers — never guessing.
  const DASH_LEN = 22000;

  // Pre-compute character extents for accurate dot tracking
  // getExtentOfChar() is the correct API for <text> elements
  type Extent = { x: number; y: number; width: number; height: number };
  const extents: Extent[] = [];
  const n = textEl.getNumberOfChars();
  try {
    for (let i = 0; i < n; i++) {
      const r = textEl.getExtentOfChar(i);
      extents.push({ x: r.x, y: r.y, width: r.width, height: r.height });
    }
  } catch (_) {}

  // Set initial hidden state
  textEl.style.strokeDasharray  = `${DASH_LEN}`;
  textEl.style.strokeDashoffset = `${DASH_LEN}`;
  textEl.style.fillOpacity      = '0';
  // Force reflow so the initial hidden state registers before RAF
  textEl.getBoundingClientRect();

  startRef.value = performance.now();

  function tick(now: number) {
    const t = Math.min((now - (startRef.value ?? now)) / DURATION, 1);
    const e = ease(t);

    // ── 1. Reveal the stroke — this IS the writing effect ──────────────
    textEl!.style.strokeDashoffset = `${DASH_LEN * (1 - e)}`;

    // ── 2. Dot follows the current writing position ─────────────────────
    if (dotEl && extents.length > 0) {
      // Map animation progress → which character is being written
      const progress  = e * n;
      const charIdx   = Math.min(Math.floor(progress), n - 1);
      const charFrac  = progress - charIdx;
      const ext       = extents[charIdx];

      if (ext) {
        // X: left edge of char + fraction across its width
        const dotX = ext.x + charFrac * ext.width;
        // Y: sit at roughly the mid-height of the letter body (60% down from top)
        const dotY = ext.y + ext.height * 0.6;

        dotEl.setAttribute('cx', String(dotX));
        dotEl.setAttribute('cy', String(dotY));
        dotEl.style.opacity = t < 0.97 ? '1' : '0';

        if (ringEl) {
          ringEl.setAttribute('cx', String(dotX));
          ringEl.setAttribute('cy', String(dotY));
        }
      }
    }

    if (t < 1) {
      rafRef.value = requestAnimationFrame(tick);
    } else {
      // ── 3. Done — fade fill in beautifully ─────────────────────────────
      textEl!.style.transition   = 'fill-opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1)';
      textEl!.style.fillOpacity  = '1';

      // ── 4. Draw flourish underline 120ms after pen lifts ───────────────
      if (flourishTimer) clearTimeout(flourishTimer);
      flourishTimer = setTimeout(() => {
        const fl = flourishRef.value;
        const fs = flourishSvg.value;
        if (!fl) return;
        const len = fl.getTotalLength();
        fl.style.strokeDasharray  = `${len}`;
        fl.style.strokeDashoffset = `${len}`;
        if (fs) { fs.style.opacity = '1'; }
        fl.getBoundingClientRect();
        fl.style.transition       = 'stroke-dashoffset 1.0s cubic-bezier(0.22, 1, 0.36, 1)';
        fl.style.strokeDashoffset = '0';
      }, 120);
    }
  }

  rafRef.value = requestAnimationFrame(tick);
}

// ─── Trigger: wait for font load, then start ──────────────────────────
watch(() => props.show, (val) => {
  if (!val) return;
  const run = () => {
    // Two RAFs: first lets Vue finish DOM update, second ensures paint
    requestAnimationFrame(() => requestAnimationFrame(startAnim));
  };
  if (document.fonts) {
    document.fonts.load('700 120px "Dancing Script"').then(run).catch(run);
  } else {
    run();
  }
}, { immediate: true });

onBeforeUnmount(() => {
  if (rafRef.value) cancelAnimationFrame(rafRef.value);
  if (flourishTimer) clearTimeout(flourishTimer);
});
</script>

<template>
  <div v-if="show" class="hn-wrap" aria-label="Yeshwanth">

    <svg
      class="hn-svg"
      viewBox="0 0 600 130"
      xmlns="http://www.w3.org/2000/svg"
      overflow="visible"
      aria-hidden="true"
    >
      <!--
        SVG <text> with Dancing Script renders the ACTUAL cursive glyphs.
        stroke-dashoffset animation reveals them progressively — exactly like
        someone writing. Fill is hidden during drawing then fades in after.
      -->
      <text
        ref="textRef"
        x="8"
        y="100"
        :style="{
          fontFamily: '\'Dancing Script\', \'Brush Script MT\', cursive',
          fontWeight: '700',
          fontSize: '108px',
          fill: '#151c28',
          fillOpacity: '0',
          stroke: '#151c28',
          strokeWidth: '1.8px',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          paintOrder: 'stroke fill',
          strokeDasharray: '22000',
          strokeDashoffset: '22000',
        }"
      >Yeshwanth</text>

      <!-- Ink dot — positioned by tick() at the writing tip -->
      <circle
        ref="dotRef"
        r="5"
        fill="#151c28"
        class="hn-dot"
        style="opacity: 0; filter: drop-shadow(0 0 5px rgba(21,28,40,0.6));"
      />

      <!-- Expanding nib ring — follows dot via JS, not CSS position -->
      <circle
        ref="ringRef"
        r="5"
        fill="none"
        stroke="#151c28"
        stroke-width="1"
        class="hn-ring"
        style="opacity: 0;"
      />
    </svg>

    <!-- Signature underline flourish -->
    <svg
      ref="flourishSvg"
      class="hn-flourish-svg"
      viewBox="0 0 600 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      overflow="visible"
      aria-hidden="true"
      style="opacity: 0;"
    >
      <path
        ref="flourishRef"
        d="M 8 22 C 75 7, 165 32, 255 17 C 345 2, 425 28, 505 15 C 543 8, 566 20, 578 13 Q 591 6, 596 11 Q 601 15, 597 21 Q 593 27, 586 23"
        stroke="#263c70"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        style="stroke-dasharray: 9999; stroke-dashoffset: 9999;"
      />
    </svg>

  </div>
</template>

<style scoped>
.hn-wrap {
  position: relative;
  display: block;
  overflow: visible;
  margin-bottom: 0.4rem;
}

.hn-svg {
  display: block;
  width: 100%;
  max-width: 560px;
  height: auto;
  overflow: visible;
  filter: drop-shadow(0 5px 18px rgba(21, 28, 40, 0.14));
}

.hn-dot {
  pointer-events: none;
  transition: opacity 0.3s ease;
}

/* Nib pulse ring — expands outward from the ink dot */
.hn-ring {
  pointer-events: none;
  animation: hn-ring-pulse 1.0s ease-out infinite;
}

@keyframes hn-ring-pulse {
  0%   { r: 5;  opacity: 0.5; }
  100% { r: 18; opacity: 0;   }
}

.hn-flourish-svg {
  display: block;
  width: 100%;
  max-width: 560px;
  height: 28px;
  margin-top: -6px;
  overflow: visible;
  filter: drop-shadow(0 3px 10px rgba(38, 60, 112, 0.16));
}

/* ── Responsive ─────────────────────────────────────────────────────── */
@media (max-width: 480px) {
  .hn-svg,
  .hn-flourish-svg {
    max-width: 320px;
  }
}

@media (min-width: 1280px) {
  .hn-svg,
  .hn-flourish-svg {
    max-width: 620px;
  }
}
</style>
