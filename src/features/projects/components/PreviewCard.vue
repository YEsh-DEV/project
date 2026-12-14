<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import gsap from "gsap";
import Link from "../../../components/Link.vue";
import { useRouter } from "../../../composables/useRouter";
import { t } from "../../../i18n/utils/translate";

import type { ProjectPreview } from "../../../content/types";

const CARD_PALETTES = [
  {
    bg: "var(--color-beige-500)",
    border: "var(--color-beige-700)",
    text: "var(--color-text-400)",
    muted: "var(--color-text-300)",
    ctaBg: "#263c70",
    ctaText: "#ffffff",
  },
  {
    bg: "var(--color-beige-600)",
    border: "#a3b5c9",
    text: "var(--color-text-400)",
    muted: "var(--color-text-300)",
    ctaBg: "var(--color-black-400)",
    ctaText: "#ffffff",
  },
  {
    bg: "#263c70",
    border: "#3b5696",
    text: "var(--color-beige-500)",
    muted: "#cfd9ef",
    ctaBg: "var(--color-beige-500)",
    ctaText: "#263c70",
  },
  {
    bg: "var(--color-black-400)",
    border: "#2b374b",
    text: "var(--color-beige-500)",
    muted: "var(--color-beige-600)",
    ctaBg: "var(--color-beige-500)",
    ctaText: "var(--color-black-400)",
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

const handleCardClick = (e: MouseEvent) => {
  if ((e.target as HTMLElement | null)?.closest("a")) return;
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
      data-cursor-target
      :data-cursor-label="`${t('view-project')} →`"
      :data-cursor-tone="props.index % 4 >= 2 ? 'dark' : undefined"
      data-sound="click"
      :style="{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        color: palette.text,
        '--card-muted': palette.muted,
        '--card-cta-bg': palette.ctaBg,
        '--card-cta-text': palette.ctaText,
      }"
      @click="handleCardClick"
    >
      <div class="stack-card-header">
        <span class="stack-card-index">{{ formattedIndex }}</span>
        <h3 class="stack-card-title">{{ props.preview.title }}</h3>
      </div>

      <div class="stack-card-body">
        <div class="stack-card-info">
          <p class="stack-card-description">{{ props.preview.description }}</p>
          <Link
            :to="`/project/${props.preview.slug}`"
            :aria-label="t('switch-to-project', { project: props.preview.title })"
            class="stack-card-link"
            data-sound="click"
            data-hoversound="hover"
          >
            <span>{{ t("view-project") }}</span>
            <svg width="20" height="12" viewBox="0 0 22 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                d="M21.5303 6.53033C21.8232 6.23744 21.8232 5.76256 21.5303 5.46967L16.7574 0.696699C16.4645 0.403806 15.9896 0.403806 15.6967 0.696699C15.4038 0.989592 15.4038 1.46447 15.6967 1.75736L19.9393 6L15.6967 10.2426C15.4038 10.5355 15.4038 11.0104 15.6967 11.3033C15.9896 11.5962 16.4645 11.5962 16.7574 11.3033L21.5303 6.53033ZM0 6.75L21 6.75V5.25L0 5.25L0 6.75Z"
                fill="currentColor"
              />
            </svg>
          </Link>
        </div>

        <Link
          :to="`/project/${props.preview.slug}`"
          :aria-label="t('switch-to-project', { project: props.preview.title })"
          class="stack-card-media"
          data-sound="click"
          data-hoversound="hover"
        >
          <div ref="mediaInnerRef" class="stack-card-media-inner">
            <img :src="props.preview.thumbnail" :alt="props.preview.title" class="stack-card-image" />
          </div>
        </Link>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.stack-slot {
  min-height: 82svh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: sticky;
  top: 0;
  width: 100%;
  padding: calc(var(--height-header) + var(--space-xs)) var(--space-outer) var(--space-lg);

  @include mixins.mq("md") {
    height: 100svh;
    min-height: 620px;
    padding: calc(var(--height-header) + var(--space-sm)) var(--space-outer) var(--space-xl);
  }
}

.stack-card {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 1180px;
  min-height: 460px;
  border-radius: var(--radius-xl);
  border: 2px solid transparent;
  padding: var(--space-md);
  transform-origin: top center;
  will-change: transform;
  box-shadow: 0 18px 44px rgba(21, 28, 40, 0.14);
  overflow: hidden;
  top: calc(var(--stack-index, 0) * 12px);

  @include mixins.mq("sm") {
    padding: var(--space-lg);
    min-height: 500px;
  }

  @include mixins.mq("md") {
    width: 94%;
    height: clamp(500px, 66svh, 640px);
    padding: var(--space-xl) var(--space-xxl);
    top: calc(-1.5vh + var(--stack-index, 0) * 26px);
  }

  @include mixins.mq("lg") {
    width: 92%;
    height: clamp(540px, 68svh, 660px);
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
    justify-content: space-between;
    gap: var(--space-md);

    @include mixins.mq("md") {
      width: 42%;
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

  &-link {
    display: inline-flex;
    align-items: center;
    gap: var(--space-xs);
    width: fit-content;
    padding: 10px 22px;
    border-radius: 999px;
    background-color: var(--card-cta-bg);
    color: var(--card-cta-text);
    font-family: var(--font-sans);
    font-size: var(--font-size-lg);
    font-weight: 700;
    letter-spacing: 0.02em;
    text-decoration: none;
    transition: opacity 0.2s ease, transform 0.2s ease;

    svg {
      transition: transform 0.2s ease;
    }

    &:hover {
      opacity: 0.9;

      svg {
        transform: translateX(4px);
      }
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
