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
    panelBg: "#151c28",
    panelBorder: "#263c70",
    panelStepBg: "#1b2638",
  },
  {
    bg: "var(--color-beige-600)",
    border: "#a3b5c9",
    text: "var(--color-text-400)",
    muted: "var(--color-text-300)",
    chipBg: "#ffffff",
    chipBorder: "var(--color-beige-700)",
    chipText: "var(--color-text-400)",
    panelBg: "#111b2e",
    panelBorder: "#263c70",
    panelStepBg: "#18253d",
  },
  {
    bg: "#263c70",
    border: "#3b5696",
    text: "var(--color-beige-500)",
    muted: "#cfd9ef",
    chipBg: "rgba(255, 255, 255, 0.12)",
    chipBorder: "rgba(255, 255, 255, 0.32)",
    chipText: "#ffffff",
    panelBg: "#0d1522",
    panelBorder: "rgba(129, 189, 216, 0.3)",
    panelStepBg: "#162238",
  },
  {
    bg: "var(--color-black-400)",
    border: "#2b374b",
    text: "var(--color-beige-500)",
    muted: "var(--color-beige-600)",
    chipBg: "rgba(255, 255, 255, 0.10)",
    chipBorder: "rgba(255, 255, 255, 0.25)",
    chipText: "#ffffff",
    panelBg: "#0b111c",
    panelBorder: "rgba(129, 189, 216, 0.28)",
    panelStepBg: "#162238",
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
        '--panel-bg': palette.panelBg,
        '--panel-border': palette.panelBorder,
        '--panel-step-bg': palette.panelStepBg,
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
        <div class="stack-card-info">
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

        <div
          v-if="props.preview.visual"
          class="stack-card-visual"
          aria-hidden="true"
        >
          <div class="stack-card-visual-top">
            <span class="stack-card-visual-eyebrow">{{ props.preview.visual.eyebrow }}</span>
            <span class="stack-card-visual-badge">{{ props.preview.visual.badge }}</span>
          </div>

          <div class="stack-card-visual-steps">
            <div
              v-for="(step, idx) in props.preview.visual.steps"
              :key="step"
              class="stack-card-visual-step"
            >
              <span class="stack-card-visual-step-num">{{ String(idx + 1).padStart(2, "0") }}</span>
              <span class="stack-card-visual-step-text">{{ step }}</span>
            </div>
          </div>

          <div class="stack-card-visual-metrics">
            <div
              v-for="metric in props.preview.visual.metrics"
              :key="metric.label"
              class="stack-card-visual-metric"
            >
              <span class="stack-card-visual-metric-val">{{ metric.value }}</span>
              <span class="stack-card-visual-metric-lbl">{{ metric.label }}</span>
            </div>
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
  border-radius: var(--radius-xl);
  border: 2px solid transparent;
  padding: var(--space-md);
  transform-origin: top center;
  will-change: transform;
  box-shadow: 0 18px 44px rgba(21, 28, 40, 0.14);
  overflow: hidden;
  top: calc(var(--stack-index, 0) * 10px);
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:focus-visible {
    outline: 2px solid #263c70;
    outline-offset: 4px;
  }

  @include mixins.mq("sm") {
    padding: var(--space-lg);
  }

  @include mixins.mq("md") {
    width: 94%;
    height: clamp(410px, 60svh, 580px);
    padding: var(--space-xl) var(--space-xxl);
    top: calc(var(--stack-index, 0) * 16px);
  }

  @include mixins.mq("lg") {
    width: 92%;
    height: clamp(430px, 61svh, 590px);
  }

  @include mixins.hover {
    &:hover {
      border-color: color-mix(in srgb, var(--color-beige-700) 45%, #0086bb);
      box-shadow: 0 22px 50px rgba(21, 28, 40, 0.18);
    }
  }

  &-header {
    display: flex;
    align-items: baseline;
    gap: var(--space-sm);
    padding-bottom: var(--space-sm);
    border-bottom: 1px solid color-mix(in srgb, currentColor 20%, transparent);
    flex-shrink: 0;

    @include mixins.mq("md") {
      gap: var(--space-md);
      padding-bottom: var(--space-md);
    }
  }

  &-index {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--font-size-md);
    font-weight: 700;
    color: var(--card-muted);
    flex-shrink: 0;
  }

  &-title {
    font-family: var(--font-sans);
    font-size: clamp(22px, 4.5vw, 34px);
    font-weight: 800;
    letter-spacing: -0.015em;
    line-height: 1.15;

    @include mixins.mq("md") {
      font-size: clamp(26px, 2.5vw, 38px);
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
      gap: var(--space-xl);
    }
  }

  &-info {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--space-md);

    @include mixins.mq("md") {
      width: 45%;
      padding: var(--space-xs) 0;
    }
  }

  &-description {
    font-family: var(--font-body);
    font-size: clamp(14.5px, 1.5vw, 17px);
    line-height: 1.55;
    color: var(--card-muted);
    margin: 0;
  }

  &-meta {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
  }

  &-skills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &-chip {
    display: inline-flex;
    align-items: center;
    height: 24px;
    padding: 0 10px;
    border: 1px solid;
    border-radius: 999px;
    font-family: var(--font-body);
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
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
    height: 36px;
    padding: 0 16px;
    border-radius: 999px;
    border: 1.5px solid color-mix(in srgb, currentColor 38%, transparent);
    background-color: transparent;
    color: inherit;
    font-family: var(--font-body);
    font-size: 13px;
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

  &-visual {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--space-sm);
    width: 100%;
    padding: var(--space-md);
    border-radius: var(--radius-lg);
    border: 1px solid var(--panel-border);
    background-color: var(--panel-bg);
    color: #eef4fa;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);

    @include mixins.mq("md") {
      width: 55%;
      height: 100%;
      padding: var(--space-md) var(--space-lg);
    }

    &-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(129, 189, 216, 0.18);
    }

    &-eyebrow {
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #81bdd8;
    }

    &-badge {
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 999px;
      background-color: rgba(0, 134, 187, 0.2);
      border: 1px solid rgba(129, 189, 216, 0.35);
      color: #e1f5ff;
    }

    &-steps {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin: auto 0;
    }

    &-step {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 7px 11px;
      border-radius: 8px;
      background-color: var(--panel-step-bg);
      border: 1px solid rgba(129, 189, 216, 0.14);

      &-num {
        font-family: var(--font-mono);
        font-size: 10.5px;
        font-weight: 700;
        color: #81bdd8;
        flex-shrink: 0;
      }

      &-text {
        font-family: var(--font-body);
        font-size: clamp(11.5px, 1.15vw, 13px);
        font-weight: 600;
        color: #e2e9f0;
        line-height: 1.3;
      }
    }

    &-metrics {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      padding-top: 10px;
      border-top: 1px solid rgba(129, 189, 216, 0.18);
    }

    &-metric {
      display: flex;
      flex-direction: column;
      gap: 2px;

      &-val {
        font-family: var(--font-mono);
        font-size: clamp(13px, 1.35vw, 16px);
        font-weight: 700;
        color: #ffffff;
        line-height: 1.15;
      }

      &-lbl {
        font-family: var(--font-body);
        font-size: 10.5px;
        color: #9fb4cc;
        line-height: 1.2;
      }
    }
  }
}
</style>
