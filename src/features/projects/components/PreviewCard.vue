<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "../../../composables/useRouter";
import { t } from "../../../i18n/utils/translate";
import { tagLabels, type TagVariant } from "../../../components/tagVariants";
import Link from "../../../components/Link.vue";

import type { ProjectPreview } from "../../../content/types";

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
    chipBorder: "rgba(255, 255, 255, 0.32)",
    chipText: "#ffffff",
  },
  {
    bg: "var(--color-black-400)",
    border: "#2b374b",
    text: "var(--color-beige-500)",
    muted: "var(--color-beige-600)",
    chipBg: "rgba(255, 255, 255, 0.10)",
    chipBorder: "rgba(255, 255, 255, 0.25)",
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

const router = useRouter();
const palette = computed(() => CARD_PALETTES[props.index % CARD_PALETTES.length]!);

const formattedIndex = computed(() => String(props.index + 1).padStart(2, "0"));
const visibleSkills = computed(() => (props.skills ?? []).slice(0, 6));
const hasMeta = computed(() => Boolean(visibleSkills.value.length || props.liveUrl || props.sourceUrl));

const navigateToProject = () => {
  router.push(`/project/${props.preview.slug}`);
};

const handleCardClick = (e: MouseEvent) => {
  if ((e.target as HTMLElement | null)?.closest("a")) return;
  navigateToProject();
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
      @click="handleCardClick"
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
              v-for="skill in visibleSkills"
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
          <div v-if="props.liveUrl || props.sourceUrl" class="stack-card-links">
            <Link
              v-if="props.liveUrl"
              :href="props.liveUrl"
              external
              class="stack-card-link stack-card-link-primary"
              data-sound="click"
              data-hoversound="hover"
            >
              {{ t("live-view") }} ↗
            </Link>
            <Link
              v-if="props.sourceUrl"
              :href="props.sourceUrl"
              external
              class="stack-card-link"
              data-sound="click"
              data-hoversound="hover"
            >
              {{ t("source-code") }} ↗
            </Link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.stack-slot {
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  position: sticky;
  top: var(--projects-slot-top, calc(var(--height-header) + clamp(64px, 6.2vw, 90px)));
  min-height: 460px;
  width: 100%;
  padding: var(--space-sm) 0 var(--space-lg);

  @include mixins.mq("md") {
    height: calc(100svh - var(--projects-slot-top, 165px));
    min-height: 480px;
    padding: var(--space-sm) 0 var(--space-xl);
  }
}

.stack-card {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(100%, 370px);
  aspect-ratio: 1 / 1;
  border-radius: 2px;
  border: 2px solid transparent;
  padding: var(--space-md) var(--space-lg);
  transform-origin: top center;
  will-change: transform;
  box-shadow: 0 18px 40px rgba(21, 28, 40, 0.14);
  overflow: hidden;
  top: calc(var(--stack-index, 0) * 10px);
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:focus-visible {
    outline: 2px solid #263c70;
    outline-offset: 4px;
  }

  @include mixins.mq("md") {
    width: min(440px, 56svh);
    aspect-ratio: 1 / 1;
    padding: var(--space-lg) var(--space-xl);
    top: calc(var(--stack-index, 0) * 16px);
  }

  @include mixins.hover {
    &:hover {
      border-color: color-mix(in srgb, var(--color-beige-700) 45%, #0086bb);
      box-shadow: 0 22px 48px rgba(21, 28, 40, 0.2);
    }
  }

  &-header {
    display: flex;
    align-items: baseline;
    gap: var(--space-sm);
    padding-bottom: var(--space-sm);
    border-bottom: 1px solid color-mix(in srgb, currentColor 20%, transparent);
    flex-shrink: 0;
  }

  &-index {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--font-size-sm);
    font-weight: 700;
    color: var(--card-muted);
    flex-shrink: 0;
  }

  &-title {
    font-family: var(--font-sans);
    font-size: clamp(22px, 4.4vw, 28px);
    font-weight: 800;
    letter-spacing: -0.015em;
    line-height: 1.12;

    @include mixins.mq("md") {
      font-size: clamp(24px, 2.2vw, 30px);
    }
  }

  &-body {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
    min-height: 0;
    margin-top: var(--space-md);
    gap: var(--space-sm);
  }

  &-description {
    font-family: var(--font-body);
    font-size: clamp(13.5px, 1.35vw, 15.5px);
    line-height: 1.55;
    color: var(--card-muted);
    margin: 0;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 4;
    overflow: hidden;
  }

  &-meta {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    padding-top: var(--space-xs);
    border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  }

  &-skills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &-links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-xs);
  }

  &-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 1 1 120px;
    height: 34px;
    padding: 0 14px;
    border-radius: 2px;
    border: 1.5px solid color-mix(in srgb, currentColor 38%, transparent);
    background-color: transparent;
    color: inherit;
    font-family: var(--font-body);
    font-size: 12.5px;
    font-weight: 700;
    letter-spacing: 0.02em;
    text-decoration: none;
    transition: background-color 0.2s ease, border-color 0.2s ease;

    &:hover {
      border-color: currentColor;
      background-color: color-mix(in srgb, currentColor 10%, transparent);
    }

    &-primary {
      background-color: #263c70;
      border-color: #263c70;
      color: #ffffff;

      &:hover {
        background-color: #1c2e57;
        border-color: #1c2e57;
      }
    }
  }

  &-chip {
    display: inline-flex;
    align-items: center;
    height: 22px;
    padding: 0 9px;
    border: 1px solid;
    border-radius: 2px;
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
  }
}
</style>
