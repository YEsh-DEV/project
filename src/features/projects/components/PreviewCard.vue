<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "../../../composables/useRouter";
import { t } from "../../../i18n/utils/translate";
import { tagLabels, type TagVariant } from "../../../../components/tagVariants";
import Link from "../../../../components/Link.vue";
import Button from "../../../../components/Button.vue";

import type { ProjectPreview } from "../../../../content/types";

const CARD_PALETTES = [
  {
    bg: "var(--color-beige-500)",
    border: "var(--color-beige-700)",
    text: "var(--color-text-400)",
    muted: "var(--color-text-300)",
    chipBg: "#ffffff",
    chipBorder: "var(--color-beige-700)",
    chipText: "var(--color-text-400)",
  },
  {
    bg: "var(--color-beige-600)",
    border: "#a3b5c9",
    text: "var(--color-text-400)",
    muted: "var(--color-text-300)",
    chipBg: "#ffffff",
    chipBorder: "var(--color-beige-700)",
    chipText: "var(--color-text-400)",
  },
  {
    bg: "#263c70",
    border: "#3b5696",
    text: "var(--color-beige-500)",
    muted: "#cfd9ef",
    chipBg: "rgba(255, 255, 255, 0.12)",
    chipBorder: "rgba(255, 255, 255, 0.35)",
    chipText: "#ffffff",
  },
  {
    bg: "var(--color-black-400)",
    border: "#2b374b",
    text: "var(--color-beige-500)",
    muted: "var(--color-beige-600)",
    chipBg: "rgba(255, 255, 255, 0.10)",
    chipBorder: "rgba(255, 255, 255, 0.28)",
    chipText: "#ffffff",
  },
] as const;

const props = defineProps<{
  preview: ProjectPreview;
  index: number;
  total: number;
  skills?: TagVariant[];
  liveUrl?: string;
  sourceUrl?: string;
}>();

const emit = defineEmits<{
  (e: "hover", index: number): void;
}>();

const router = useRouter();
const palette = computed(() => CARD_PALETTES[props.index % CARD_PALETTES.length]!);

const formattedIndex = computed(() => String(props.index + 1).padStart(2, "0"));
const hasMeta = computed(() => Boolean((props.skills ?? []).length || props.liveUrl || props.sourceUrl));

const navigateToProject = () => {
  router.push(`/project/${props.preview.slug}`);
};
</script>

<template>
  <div class="stack-slot" :style="{ '--stack-index': props.index }">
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
      @mouseenter="emit('hover', props.index)"
      @mouseleave="emit('hover', -1)"
      @click="navigateToProject"
      @keydown.enter.prevent="navigateToProject"
      @keydown.space.prevent="navigateToProject"
    >
      <div class="stack-card-header">
        <span class="stack-card-index">{{ formattedIndex }}</span>
        <h3 class="stack-card-title">{{ props.preview.title }}</h3>
      </div>

      <div class="stack-card-body">
        <p class="stack-card-description">{{ props.preview.description }}</p>

        <div v-if="hasMeta" class="stack-card-meta">
          <div class="stack-card-skills">
            <span
              v-for="skill in (props.skills ?? [])"
              :key="skill"
              class="stack-card-chip"
              :style="{
                backgroundColor: palette.chipBg,
                borderColor: palette.chipBorder,
                color: palette.chipText,
              }"
            >
              {{ tagLabels[skill] }}
            </span>
          </div>
          <div class="stack-card-links">
            <Link
              v-if="props.liveUrl"
              :href="props.liveUrl"
              external
              class="stack-card-link"
            >
              <Button renderAs="div" size="sm" variant="accent" data-hoversound="hover">
                {{ t("live-view") }}
              </Button>
            </Link>
            <Link
              v-if="props.sourceUrl"
              :href="props.sourceUrl"
              external
              class="stack-card-link"
            >
              <Button renderAs="div" size="sm" variant="border" data-hoversound="hover">
                {{ t("source-code") }}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.stack-slot {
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

  // Desktop split stage: cards pin to the right side of the page.
  @include mixins.mq("lg") {
    height: calc(100svh - var(--projects-slot-top));
    justify-content: flex-end;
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

  // Compact desktop work-stage card: right-aligned, ~280-340px tall.
  @include mixins.mq("lg") {
    width: 100%;
    max-width: 680px;
    height: clamp(280px, 30svh, 340px);
    padding: var(--space-md) var(--space-lg);
    top: calc(var(--stack-index, 0) * 14px);
    box-shadow: 0 12px 28px rgba(21, 28, 40, 0.10);
  }

  @include mixins.hover {
    &:hover {
      transform: translatey(-2px);
      border-color: color-mix(in srgb, var(--color-beige-700) 70%, #263c70);
    }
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
    font-size: clamp(20px, 4vw, 28px);
    font-weight: 800;
    letter-spacing: -0.015em;
    line-height: 1.15;

    @include mixins.mq("md") {
      font-size: clamp(24px, 2.6vw, 34px);
    }
  }

  &-body {
    display: flex;
    flex-direction: column;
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

  &-description {
    font-family: var(--font-body);
    font-size: var(--font-size-lg);
    line-height: 1.45;
    color: var(--card-muted);
    margin: 0;
    max-width: 100%;
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;

    @include mixins.mq("md") {
      font-size: clamp(17px, 1.5vw, 20px);
      line-height: 1.5;
    }
  }

  &-meta {
    margin-top: var(--space-xs);
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);

    @include mixins.mq("lg") {
      display: none;
    }

    &-skills {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-xs);
    }

    &-links {
      display: flex;
      gap: var(--space-sm);
    }

    &-link {
      flex: 1;
      max-width: 160px;
    }
  }

  .stack-card-chip {
    display: flex;
    align-items: center;
    height: 24px;
    padding: 0 var(--space-sm);
    border: 1px solid;
    border-radius: var(--radius-md);
    font-family: var(--font-body);
    font-size: var(--font-size-xs);
    font-weight: 700;
    line-height: 1;
    white-space: nowrap;
  }
}
</style>
