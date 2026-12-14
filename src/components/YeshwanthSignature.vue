<script setup lang="ts">
import { ref, watch, onBeforeUnmount, nextTick } from "vue";
import gsap from "gsap";

const props = withDefaults(
  defineProps<{
    show?: boolean;
    inkColor?: string;
    underlineColor?: string;
    flourishOpacity?: number;
  }>(),
  {
    show: true,
    inkColor: "#151c28",
    underlineColor: "#263c70",
    flourishOpacity: 1,
  },
);

interface PenStroke {
  d: string;
  width: number;
  speed: number;
  gapAfter: number;
  ease: string;
}

const wrapRef = ref<HTMLDivElement | null>(null);
const textRef = ref<SVGTextElement | null>(null);
const maskPathsRef = ref<SVGPathElement[]>([]);
const flourishMaskPathRef = ref<SVGPathElement | null>(null);
const strokePlans = ref<PenStroke[]>([]);
const isReady = ref(false);

const maskId = `sig-ink-mask-${Math.random().toString(36).slice(2, 8)}`;
const flourishMaskId = `sig-flourish-mask-${Math.random().toString(36).slice(2, 8)}`;

let ctx: gsap.Context | null = null;
let hasStarted = false;

const REF_X = 8;
const REF_W = 461.6;

const buildFlourishRibbon = (endX: number) => {
  const x0 = 10;
  const x1 = endX + 12;
  const span = x1 - x0;
  const midX = x0 + span * 0.48;
  const peakX = x0 + span * 0.78;
  return (
    `M ${x0} 122 ` +
    `C ${x0 + span * 0.16} 113, ${x0 + span * 0.34} 126, ${midX} 118 ` +
    `C ${x0 + span * 0.64} 111, ${peakX} 121, ${x1} 114 ` +
    `Q ${x1 + 10} 112, ${x1 + 4} 117 ` +
    `C ${peakX} 124.5, ${x0 + span * 0.64} 114.2, ${midX} 121.4 ` +
    `C ${x0 + span * 0.34} 129.6, ${x0 + span * 0.16} 115.2, ${x0} 123.2 Z`
  );
};

const buildFlourishGuide = (endX: number) => {
  const x0 = 6;
  const x1 = endX + 18;
  const span = x1 - x0;
  return (
    `M ${x0} 122.5 ` +
    `C ${x0 + span * 0.16} 114, ${x0 + span * 0.34} 127.5, ${x0 + span * 0.48} 119.5 ` +
    `C ${x0 + span * 0.64} 112.5, ${x0 + span * 0.78} 122.5, ${x1} 114.5`
  );
};

const flourishRibbonD = ref(buildFlourishRibbon(470));
const flourishGuideD = ref(buildFlourishGuide(470));

const buildPenStrokes = (boxX: number, boxW: number): PenStroke[] => {
  const sx = (px: number) => +(boxX + ((px - REF_X) / REF_W) * boxW).toFixed(1);
  const p = (px: number, py: number) => `${sx(px)} ${py}`;

  return [
    {
      d: `M ${p(20, 44)} C ${p(14, 34)}, ${p(22, 23)}, ${p(30, 24)} C ${p(35, 32)}, ${p(32, 54)}, ${p(34, 66)} C ${p(38, 75)}, ${p(56, 65)}, ${p(80, 24)}`,
      width: 25,
      speed: 520,
      gapAfter: 0.04,
      ease: "power1.inOut",
    },
    {
      d: `M ${p(82, 23)} C ${p(71, 52)}, ${p(62, 82)}, ${p(51, 104)} C ${p(43, 118)}, ${p(26, 118)}, ${p(26, 102)}`,
      width: 25,
      speed: 560,
      gapAfter: 0.07,
      ease: "power1.inOut",
    },
    {
      d:
        `M ${p(85, 86)} C ${p(98, 76)}, ${p(110, 65)}, ${p(103, 58)} ` +
        `C ${p(92, 57)}, ${p(86, 72)}, ${p(90, 90)} ` +
        `C ${p(96, 99)}, ${p(114, 94)}, ${p(124, 78)} ` +
        `C ${p(132, 66)}, ${p(141, 57)}, ${p(143, 66)} ` +
        `C ${p(144, 78)}, ${p(136, 97)}, ${p(124, 94)} ` +
        `C ${p(121, 88)}, ${p(136, 96)}, ${p(156, 86)} ` +
        `C ${p(176, 62)}, ${p(195, 34)}, ${p(196, 22)} ` +
        `C ${p(189, 22)}, ${p(178, 48)}, ${p(165, 96)} ` +
        `C ${p(176, 74)}, ${p(191, 61)}, ${p(197, 64)} ` +
        `C ${p(194, 84)}, ${p(198, 96)}, ${p(210, 86)} ` +
        `C ${p(217, 74)}, ${p(220, 60)}, ${p(219, 78)} ` +
        `C ${p(218, 94)}, ${p(228, 97)}, ${p(244, 62)} ` +
        `C ${p(242, 82)}, ${p(244, 97)}, ${p(256, 94)} ` +
        `C ${p(264, 84)}, ${p(268, 62)}, ${p(265, 76)} ` +
        `C ${p(270, 82)}, ${p(282, 72)}, ${p(298, 59)} ` +
        `C ${p(309, 58)}, ${p(290, 58)}, ${p(281, 78)} ` +
        `C ${p(279, 93)}, ${p(292, 97)}, ${p(302, 86)} ` +
        `C ${p(308, 76)}, ${p(312, 62)}, ${p(310, 84)} ` +
        `C ${p(310, 96)}, ${p(318, 96)}, ${p(328, 84)} ` +
        `C ${p(336, 65)}, ${p(342, 60)}, ${p(341, 78)} ` +
        `C ${p(338, 92)}, ${p(337, 96)}, ${p(348, 76)} ` +
        `C ${p(357, 61)}, ${p(366, 60)}, ${p(366, 82)} ` +
        `C ${p(366, 96)}, ${p(372, 96)}, ${p(382, 84)} ` +
        `C ${p(390, 64)}, ${p(398, 36)}, ${p(396, 40)} ` +
        `C ${p(390, 66)}, ${p(385, 93)}, ${p(396, 95)} ` +
        `C ${p(410, 86)}, ${p(428, 62)}, ${p(447, 23)} ` +
        `C ${p(441, 22)}, ${p(430, 50)}, ${p(417, 96)} ` +
        `C ${p(428, 74)}, ${p(442, 61)}, ${p(448, 64)} ` +
        `C ${p(445, 84)}, ${p(449, 97)}, ${p(465, 80)}`,
      width: 28,
      speed: 780,
      gapAfter: 0.09,
      ease: "power1.inOut",
    },
    {
      d: `M ${p(380, 64)} C ${p(392, 62)}, ${p(402, 61)}, ${p(412, 60)}`,
      width: 13,
      speed: 480,
      gapAfter: 0.1,
      ease: "power2.out",
    },
  ];
};

const runAnimation = async () => {
  if (hasStarted) return;
  const textEl = textRef.value;
  if (!textEl) return;
  hasStarted = true;

  try {
    if (document.fonts) {
      await document.fonts.load('700 108px "Dancing Script"');
    }
  } catch {
    // Fallback cleanly if fonts API rejects
  }

  let boxX = REF_X;
  let boxW = REF_W;
  try {
    const bbox = textEl.getBBox();
    if (bbox.width > 50) {
      boxX = bbox.x;
      boxW = bbox.width;
      const endX = Math.round(bbox.x + bbox.width);
      flourishRibbonD.value = buildFlourishRibbon(endX);
      flourishGuideD.value = buildFlourishGuide(endX);
    }
  } catch {
    // Keep reference coordinates
  }

  strokePlans.value = buildPenStrokes(boxX, boxW);
  await nextTick();

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const maskEls = maskPathsRef.value;
  const flEl = flourishMaskPathRef.value;

  if (prefersReduced) {
    maskEls.forEach((p) => gsap.set(p, { strokeDasharray: "none", strokeDashoffset: 0, strokeOpacity: 1 }));
    if (flEl) gsap.set(flEl, { strokeDasharray: "none", strokeDashoffset: 0, strokeOpacity: 1 });
    isReady.value = true;
    return;
  }

  ctx?.revert();
  ctx = gsap.context(() => {
    const tl = gsap.timeline({ delay: 0.18 });

    maskEls.forEach((pathEl, idx) => {
      const plan = strokePlans.value[idx];
      if (!plan) return;
      const len = pathEl.getTotalLength();
      const duration = Math.max(0.11, len / plan.speed);

      gsap.set(pathEl, {
        strokeDasharray: len,
        strokeDashoffset: len,
        strokeOpacity: 0,
      });

      tl.to(pathEl, { strokeOpacity: 1, duration: 0.015 }, `stroke-${idx}`);
      tl.to(
        pathEl,
        {
          strokeDashoffset: 0,
          duration,
          ease: plan.ease,
        },
        `stroke-${idx}`,
      );

      if (plan.gapAfter > 0) {
        tl.to({}, { duration: plan.gapAfter });
      }
    });

    if (flEl) {
      const flLen = flEl.getTotalLength();
      gsap.set(flEl, {
        strokeDasharray: flLen,
        strokeDashoffset: flLen,
        strokeOpacity: 0,
      });
      tl.to(flEl, { strokeOpacity: 1, duration: 0.015 }, "flourish");
      tl.to(
        flEl,
        {
          strokeDashoffset: 0,
          duration: 0.58,
          ease: "power3.out",
        },
        "flourish",
      );
    }
  }, wrapRef.value ?? undefined);

  isReady.value = true;
};

watch(
  () => props.show,
  (visible) => {
    if (!visible) return;
    requestAnimationFrame(() => requestAnimationFrame(runAnimation));
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  ctx?.revert();
});
</script>

<template>
  <div ref="wrapRef" class="sig-wrap" role="img" aria-label="Yeshwanth">
    <svg
      class="sig-svg"
      viewBox="0 0 495 142"
      xmlns="http://www.w3.org/2000/svg"
      overflow="visible"
      aria-hidden="true"
    >
      <title>Yeshwanth</title>
      <defs>
        <mask :id="maskId" maskUnits="userSpaceOnUse">
          <rect x="-40" y="-40" width="600" height="220" fill="black" />
          <path
            v-for="(stroke, idx) in strokePlans"
            :key="idx"
            ref="maskPathsRef"
            :d="stroke.d"
            fill="none"
            stroke="white"
            stroke-opacity="0"
            :stroke-width="stroke.width"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </mask>

        <mask :id="flourishMaskId" maskUnits="userSpaceOnUse">
          <rect x="-40" y="-40" width="600" height="220" fill="black" />
          <path
            ref="flourishMaskPathRef"
            :d="flourishGuideD"
            fill="none"
            stroke="white"
            stroke-opacity="0"
            stroke-width="20"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </mask>
      </defs>

      <!-- Hidden anchor text measured for exact Dancing Script width -->
      <text
        ref="textRef"
        x="8"
        y="98"
        :style="{
          fontFamily: '\'Dancing Script\', \'Brush Script MT\', cursive',
          fontWeight: '700',
          fontSize: '108px',
          opacity: '0',
          pointerEvents: 'none',
        }"
      >Yeshwanth</text>

      <!-- Signature word revealed stroke-by-stroke with zero pre-reveal dots -->
      <text
        x="8"
        y="98"
        class="sig-text"
        :mask="`url(#${maskId})`"
        :style="{
          fontFamily: '\'Dancing Script\', \'Brush Script MT\', cursive',
          fontWeight: '700',
          fontSize: '108px',
          fill: props.inkColor,
          stroke: props.inkColor,
          strokeWidth: '1.6px',
          strokeLinejoin: 'round',
          paintOrder: 'stroke fill',
          opacity: isReady ? '1' : '0',
        }"
      >Yeshwanth</text>

      <!-- Tapered calligraphic underline flourish -->
      <path
        :d="flourishRibbonD"
        :fill="props.underlineColor"
        :mask="`url(#${flourishMaskId})`"
        class="sig-flourish"
        :style="{ opacity: isReady ? props.flourishOpacity : 0 }"
      />
    </svg>
  </div>
</template>

<style scoped>
.sig-wrap {
  position: relative;
  display: block;
  width: min(100%, 580px);
  overflow: visible;
  filter: drop-shadow(0 4px 10px rgba(21, 28, 40, 0.1));
}

.sig-svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.sig-text {
  transition: fill 0.25s ease, stroke 0.25s ease;
}

.sig-flourish {
  transition: fill 0.25s ease, opacity 0.12s linear;
}
</style>
