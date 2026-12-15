<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import gsap from "gsap";
import { useRouter } from "../../../composables/useRouter";
import { t } from "../../../i18n/utils/translate";

import type { ProjectPreview } from "../../../content/types";

const CARD_PALETTES = [
  {
    bg: "var(--color-beige-500)",
    border: "var(--color-beige-700)",
    text: "var(--color-text-400)",
    muted: "var(--color-text-300)",
  },
  {
    bg: "var(--color-beige-600)",
    border: "#a3b5c9",
    text: "var(--color-text-400)",
    muted: "var(--color-text-300)",
  },
  {
    bg: "#263c70",
    border: "#3b5696",
    text: "var(--color-beige-500)",
    muted: "#cfd9ef",
  },
  {
    bg: "var(--color-black-400)",
    border: "#2b374b",
    text: "var(--color-beige-500)",
    muted: "var(--color-beige-600)",
  },
] as const;

const props = defineProps<{
  preview: ProjectPreview;
  index: number;
  total: number;
}>();

const slotRef = ref<HTMLDivElement | null>(null);
const mediaInnerRef = ref<HTMLDivElement | null>(null);
let ctx: gsap.Context | null = null;

const router = useRouter();
const palette = computed(() => CARD_PALETTES[props.index % CARD_PALETTES.length]!);

const formattedIndex = computed(() => String(props.index + 1).padStart(2, "0"));

const navigateToProject = () => {
  router.push(`/project/${props.preview.slug}`);
};

onMounted(() => {
  if (!slotRef.value || !mediaInnerRef.value) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  ctx = gsap.context(() => {
    gsap.fromTo(
      mediaInnerRef.value,
      { scale: 2 },
      {
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: slotRef.value,
          start: "top bottom",
          end: "top top",
          scrub: true,
        },
      },
    );
  }, slotRef.value);
});

onUnmounted(() => {
  ctx?.revert();
  ctx = null;
});
</script>

<template>
  <div ref="slotRef" class="stack-slot" :style="{ '--stack-index': props.index }">
    <div
      class="stack-card cursor-target"
      role="link"
      tabindex="0"
      :aria-label="t('switch-to-project', { project: props.preview.title })"
      data-cursor-target
      :data-cursor-label="`${t('view-project')} →`"
      :data-cursor-tone="props.index % 4 >= 2 ? 'dark' : undefined"
      data-sound="click"
      :style="{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        color: palette.text,
        '--card-muted': palette.muted,
      }"
      @click="navigateToProject"
      @keydown.enter.prevent="navigateToProject"
      @keydown.space.prevent="navigateToProject"
    >
      <div class="stack-card-header">
        <span class="stack-card-index">{{ formattedIndex }}</span>
        <h3 class="stack-card-title">{{ props.preview.title }}</h3>
      </div>

      <div class="stack-card-body">
        <div class="stack-card-info">
          <p class="stack-card-description">{{ props.preview.description }}</p>
        </div>

        <div class="stack-card-media">
          <div ref="mediaInnerRef" class="stack-card-media-inner">
            <img :src="props.preview.thumbnail" :alt="props.preview.title" class="stack-card-image" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.stack-slot {
  --projects-slot-top: calc(var(--height-header) + clamp(64px, 6.2vw, 90px));
  min-height: calc(84svh - var(--projects-slot-top));
  display: flex;
  align-items: flex-start;
  justify-content: center;
  position: sticky;
  top: var(--projects-slot-top);
  width: 100%;
  padding: var(--space-sm) var(--space-outer) var(--space-lg);

  @include mixins.mq("md") {
    height: calc(100svh - var(--projects-slot-top));
    min-height: 500px;
    padding: var(--space-sm) var(--space-outer) var(--space-lg);
  }
}

.stack-card {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 1180px;
  min-height: 440px;
  border-radius: var(--radius-xl);
  border: 2px solid transparent;
  padding: var(--space-md);
  transform-origin: top center;
  will-change: transform;
  box-shadow: 0 18px 44px rgba(21, 28, 40, 0.14);
  overflow: hidden;
  top: calc(var(--stack-index, 0) * 10px);
  outline: none;

  &:focus-visible {
    outline: 2px solid #263c70;
    outline-offset: 4px;
  }

  @include mixins.mq("sm") {
    padding: var(--space-lg);
    min-height: 460px;
  }

  @include mixins.mq("md") {
    width: 94%;
    height: clamp(400px, 59svh, 580px);
    padding: var(--space-xl) var(--space-xxl);
    top: calc(var(--stack-index, 0) * 16px);
  }

  @include mixins.mq("lg") {
    width: 92%;
    height: clamp(410px, 60svh, 590px);
  }

  &-header {
    display: flex;
    align-items: baseline;
    gap: var(--space-sm);
    padding-bottom: var(--space-sm);
    border-bottom: 1px solid currentColor;
    border-color: color-mix(in srgb, currentColor 20%, transparent);
    flex-shrink: 0;

    @include mixins.mq("md") {
      gap: var(--space-md);
      padding-bottom: var(--space-md);
    }
  }

  &-index {
    font-family: var(--font-sans);
    font-variant-numeric: tabular-nums;
    font-size: var(--font-size-md);
    font-weight: 700;
    color: var(--card-muted);
    flex-shrink: 0;

    @include mixins.mq("md") {
      font-size: var(--font-size-xl);
    }
  }

  &-title {
    font-family: var(--font-sans);
    font-size: clamp(22px, 4.5vw, 34px);
    font-weight: 800;
    letter-spacing: -0.015em;
    line-height: 1.15;

    @include mixins.mq("md") {
      font-size: clamp(28px, 2.6vw, 40px);
    }
  }

  &-body {
    display: flex;
    flex-direction: column-reverse;
    flex: 1;
    min-height: 0;
    margin-top: var(--space-md);
    gap: var(--space-md);

    @include mixins.mq("md") {
      flex-direction: row;
      margin-top: var(--space-lg);
      gap: var(--space-xxl);
    }
  }

  &-info {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    gap: var(--space-md);

    @include mixins.mq("md") {
      width: 42%;
      justify-content: center;
      padding: var(--space-sm) 0;
    }
  }

  &-description {
    font-size: var(--font-size-lg);
    line-height: 1.45;
    color: var(--card-muted);

    @include mixins.mq("md") {
      font-size: clamp(20px, 1.65vw, 24px);
      line-height: 1.5;
    }
  }

  &-media {
    position: relative;
    width: 100%;
    height: 190px;
    border-radius: var(--radius-lg);
    overflow: hidden;
    display: block;
    flex-shrink: 0;

    @include mixins.mq("sm") {
      height: 230px;
    }

    @include mixins.mq("md") {
      width: 58%;
      height: 100%;
      flex-shrink: 1;
    }

    &-inner {
      width: 100%;
      height: 100%;
      will-change: transform;
    }
  }

  &-image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
</style>
