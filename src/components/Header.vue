<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { t } from "../i18n/utils/translate";
import { useHeaderTheme } from "../composables/useHeaderTheme";
import { isResume, projectId, projectVisible } from "../composables/useRouteObserver";
import { isTransitioning } from "../composables/useProjectTransition";
import { preloaderVisible } from "../composables/usePreloader";
import { lenis } from "../composables/useScroll";
import ButtonRound from "./ButtonRound.vue";
import ArrowRight from "./icons/ArrowRight.vue";
import SoundsToggle from "./SoundsToggle.vue";
import YeshwanthSignature from "./YeshwanthSignature.vue";
import { isFeatureEnabled } from "../utils/features";
import { useRouter } from "../composables/useRouter";
import { useFirstRoute } from "../composables/useFirstRoute";

const router = useRouter();
const { isFirstRoute } = useFirstRoute();

const navNameSlotRef = ref<HTMLDivElement | null>(null);
const floatingSignatureRef = ref<HTMLDivElement | null>(null);
const isSignatureDocked = ref(false);
const isMobileScrolled = ref(false);
const flourishOpacity = ref(1);
let dockCtx: gsap.Context | null = null;

const updateMobileScroll = () => {
  const scrollPos = lenis.value?.scroll ?? (typeof window !== "undefined" ? window.scrollY : 0);
  isMobileScrolled.value = scrollPos > 12;
};

const scrolledPastHeroVisible = ref(false);
const { isDarkTheme } = useHeaderTheme({
  onUpdate: (element, boundingClientRect, hasScrolledIntoView) => {
    if (!element || !boundingClientRect) {
      scrolledPastHeroVisible.value = false;
      return;
    }

    scrolledPastHeroVisible.value = hasScrolledIntoView;
  },
});

const signatureInkColor = computed(() =>
  isDarkTheme.value && isSignatureDocked.value ? "#ffffff" : "#151c28",
);
const signatureUnderlineColor = computed(() =>
  isDarkTheme.value && isSignatureDocked.value ? "#81bdd8" : "#263c70",
);
const hideFloatingSignature = computed(() => projectId.value !== null || isTransitioning.value);

// Read layout-box coordinates unaffected by GSAP transforms or current scroll offset
const getLayoutPosition = (el: HTMLElement) => {
  let x = 0;
  let y = 0;
  let cur: HTMLElement | null = el;
  while (cur) {
    x += cur.offsetLeft;
    y += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  return { x, y, width: el.offsetWidth, height: el.offsetHeight };
};

const computeDockMetrics = () => {
  const heroSlot = document.getElementById("hero-signature-slot");
  const navSlot = navNameSlotRef.value;
  if (!heroSlot || !navSlot) {
    return { startX: 16, startY: 220, endX: 16, endY: 20, startW: 510, endScale: 0.28 };
  }

  const origin = getLayoutPosition(heroSlot);
  const target = navSlot.getBoundingClientRect();
  const startW = Math.max(200, origin.width);
  const startH = origin.height || startW * (142 / 495);
  const endScale = Math.min(target.width / startW, target.height / startH);

  return {
    startX: origin.x,
    startY: origin.y,
    endX: target.left,
    endY: target.top + (target.height - startH * endScale) / 2,
    startW,
    endScale,
  };
};

const handleDockedNameClick = () => {
  if (!isSignatureDocked.value) return;
  if (lenis.value) {
    lenis.value.scrollTo(0);
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

const setupDockScrollTrigger = () => {
  const floatEl = floatingSignatureRef.value;
  const heroEl = document.getElementById("hero");
  const heroSlot = document.getElementById("hero-signature-slot");
  if (!floatEl || !heroEl || !heroSlot) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const syncDockState = (progress: number) => {
    isSignatureDocked.value = progress > 0.78;
    flourishOpacity.value = 1 - Math.min(1, Math.max(0, (progress - 0.12) / 0.45));
  };

  dockCtx?.revert();
  dockCtx = gsap.context(() => {
    const m = computeDockMetrics();
    gsap.set(floatEl, {
      width: m.startW,
      x: m.startX,
      y: m.startY,
      scale: 1,
    });

    const dockEnd = () => Math.min(340, Math.max(220, Math.round(heroEl.offsetHeight * 0.38)));

    gsap.fromTo(
      floatEl,
      {
        width: () => computeDockMetrics().startW,
        x: () => computeDockMetrics().startX,
        y: () => computeDockMetrics().startY,
        scale: 1,
      },
      {
        width: () => computeDockMetrics().startW,
        x: () => computeDockMetrics().endX,
        y: () => computeDockMetrics().endY,
        scale: () => computeDockMetrics().endScale,
        ease: "power2.out",
        scrollTrigger: {
          trigger: heroEl,
          start: "top top",
          end: () => `+=${dockEnd()}`,
          scrub: prefersReduced ? true : 0.3,
          invalidateOnRefresh: true,
          onRefresh: (self) => syncDockState(self.progress),
          onUpdate: (self) => syncDockState(self.progress),
        },
      },
    );
  });
};

onMounted(() => {
  nextTick(() => {
    setupDockScrollTrigger();
    updateMobileScroll();
  });
  window.addEventListener("scroll", updateMobileScroll, { passive: true });
});

watch(
  lenis,
  (instance, prev) => {
    prev?.off("scroll", updateMobileScroll);
    instance?.on("scroll", updateMobileScroll);
    updateMobileScroll();
  },
  { immediate: true },
);

watch(
  [preloaderVisible, projectVisible],
  ([loading, projOpen]) => {
    if (!loading && !projOpen) {
      queueMicrotask(() => ScrollTrigger.refresh());
    }
  },
  { flush: "post" },
);

onBeforeUnmount(() => {
  dockCtx?.revert();
  lenis.value?.off("scroll", updateMobileScroll);
  window.removeEventListener("scroll", updateMobileScroll);
});

const handleBackClick = () => {
  // If it's the first route the user visited, navigate to home and reset scroll to top
  // Otherwise, go back in browser history
  if (isFirstRoute.value) {
    router.push("/");
    queueMicrotask(() => {
      lenis.value?.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
    });
  } else {
    router.back();
  }
};

const classNames = computed(() => {
  return {
    header: true,
    "header-dark": isDarkTheme.value,
    "header-scrolled": scrolledPastHeroVisible.value,
    "header-mobile-glass": isMobileScrolled.value || isSignatureDocked.value || projectId.value !== null,
    [`project-${projectId.value}`]: projectId.value !== null,
  };
});
</script>

<template>
  <div
    ref="floatingSignatureRef"
    :class="[
      'header-floating-signature',
      {
        'header-floating-signature-docked': isSignatureDocked && !hideFloatingSignature,
        'header-floating-signature-hidden': hideFloatingSignature || preloaderVisible,
      },
    ]"
    :role="isSignatureDocked && !hideFloatingSignature ? 'button' : undefined"
    :tabindex="isSignatureDocked && !hideFloatingSignature ? 0 : undefined"
    :aria-label="isSignatureDocked && !hideFloatingSignature ? 'Back to top' : undefined"
    @click="handleDockedNameClick"
    @keydown.enter="handleDockedNameClick"
  >
    <YeshwanthSignature
      :show="!preloaderVisible"
      :ink-color="signatureInkColor"
      :underline-color="signatureUnderlineColor"
      :flourish-opacity="flourishOpacity"
    />
  </div>

  <header :class="classNames">
    <div class="header-left">
      <div
        ref="navNameSlotRef"
        class="header-name-slot"
        aria-hidden="true"
      ></div>
      <ButtonRound
        v-if="projectId !== null"
        variant="accent"
        @click="handleBackClick"
        :aria-label="t('back-to-home')"
        :class="{ 'header-back': true, 'header-back-isProjectPage': projectId !== null }"
        data-cursor="circle-white"
        data-sound="click"
        data-hoversound="hover"
      >
        <ArrowRight class="header-back-icon" />
      </ButtonRound>
    </div>
    <div class="header-right">
      <button
        v-if="!isResume"
        type="button"
        @click="router.push('/resume')"
        class="header-resume-btn"
        :class="{ 'header-resume-btn-dark': isDarkTheme }"
        data-cursor="circle-white"
        data-sound="click"
        data-hoversound="hover"
      >
        Resume &amp; Stats
      </button>
      <SoundsToggle class="header-sounds-toggle" :isDarkTheme="isDarkTheme" v-if="isFeatureEnabled('sounds')" />
    </div>
  </header>
</template>

<style scoped lang="scss">
.header {
  position: fixed;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  left: 50%;
  transform: translateX(-50%);
  width: var(--breakpoint-xxxl);
  padding: 0 var(--space-outer);
  max-width: 100%;
  z-index: var(--z-index-header);
  height: var(--height-header);
  pointer-events: none;
  transition:
    background-color 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.25s ease;

  --scrolled: 0;

  @media (max-width: 1023px) {
    border-bottom: 1px solid transparent;

    &-mobile-glass {
      background-color: color-mix(in srgb, var(--color-background-400) 74%, transparent);
      backdrop-filter: blur(16px) saturate(160%);
      -webkit-backdrop-filter: blur(16px) saturate(160%);
      border-bottom-color: color-mix(in srgb, var(--color-text-400) 12%, transparent);
      box-shadow: 0 8px 24px -12px rgba(21, 28, 40, 0.16);
    }

    &-dark#{&}-mobile-glass {
      background-color: rgba(7, 30, 76, 0.72);
      border-bottom-color: rgba(129, 189, 216, 0.22);
      box-shadow: 0 8px 24px -12px rgba(0, 0, 0, 0.45);
    }
  }

  &-scrolled {
    --scrolled: 1;
  }

  &-back {
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease-in-out;
    transition-delay: 0.1s;

    &-icon {
      width: 100%;
      transform: rotate(180deg);
    }

    &-isProjectPage {
      pointer-events: auto;
      opacity: 1;
    }
  }

  &-left {
    position: absolute;
    left: var(--space-outer);
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
  }

  &-name-slot {
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 112px;
    height: 32px;
    pointer-events: none;

    @include mixins.mq("md") {
      width: 146px;
      height: 42px;
    }
  }

  &-floating-signature {
    position: fixed;
    top: 0;
    left: 0;
    transform-origin: top left;
    z-index: calc(var(--z-index-header) + 1);
    pointer-events: none;
    will-change: transform;
    transition: opacity 0.2s ease;

    &-docked {
      pointer-events: auto;
      cursor: pointer;
    }

    &-hidden {
      opacity: 0;
      pointer-events: none;
    }
  }

  &-right {
    position: absolute;
    right: var(--space-outer);
    top: 50%;
    transform: translateY(-50%);
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: var(--space-xs);

    @include mixins.mq("sm") {
      gap: var(--space-md);
    }
  }

  &-resume-btn {
    border: none;
    font-family: var(--font-sans);
    font-weight: 700;
    font-size: 15px;
    letter-spacing: 0.02em;
    text-decoration: none;
    padding: 6px 14px;
    border-radius: 20px;
    background-color: #263c70;
    color: #ffffff;
    transition: background-color 0.2s ease-in-out, color 0.2s ease-in-out;
    pointer-events: auto;

    @include mixins.mq("sm") {
      font-size: 17px;
      padding: 7px 18px;
    }

    &:hover {
      background-color: var(--color-black-400);
      color: var(--color-white-400);
    }

    &-dark {
      background-color: var(--color-white-400);
      color: #263c70;

      &:hover {
        background-color: var(--color-beige-500);
        color: #162547;
      }
    }
  }

  &-dark {
    color: var(--color-white-400);
    --icon-color: var(--color-white-400);
  }
}
</style>
