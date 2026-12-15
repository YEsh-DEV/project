<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
import gsap from "gsap";
import { tagLabels, type TagVariant } from "../../../components/tagVariants";
import { t } from "../../../i18n/utils/translate";
import Link from "../../../components/Link.vue";
import Button from "../../../components/Button.vue";

import type { ProjectPreview } from "../../../content/types";

const props = defineProps<{
  preview: ProjectPreview;
  skills?: TagVariant[];
  liveUrl?: string;
  sourceUrl?: string;
  index: number;
  total: number;
  siblings?: ProjectPreview[];
}>();

const emit = defineEmits<{
  (e: "select", index: number): void;
}>();

const rootRef = ref<HTMLDivElement | null>(null);
const branchRefs = ref<(SVGPathElement | null)[]>([]);
const leafRefs = ref<(HTMLElement | null)[]>([]);
let ctx: gsap.Context | null = null;
let prefersReduced = false;

const formattedIndex = computed(() => String(props.index + 1).padStart(2, "0"));
const totalFormatted = computed(() => String(props.total).padStart(2, "0"));
const skills = computed(() => (props.skills ?? []).slice(0, 6));
const hasLinks = computed(() => Boolean(props.liveUrl || props.sourceUrl));

const shortTitle = computed(() => {
  const raw = props.preview.title;
  const idx = raw.indexOf(" – ");
  return idx > 0 ? raw.slice(0, idx) : raw;
});

const leafY = (i: number) => {
  const count = skills.value.length;
  if (count <= 1) return 50;
  const start = 14;
  const end = 86;
  return +(start + (i * (end - start)) / (count - 1)).toFixed(1);
};

const branchPath = (i: number) => {
  const y = leafY(i);
  return `M 36 50 C 45 50, 45 ${y}, 54 ${y}`;
};

const setBranchRef = (el: unknown, i: number) => {
  branchRefs.value[i] = el as SVGPathElement | null;
};

const setLeafRef = (el: unknown, i: number) => {
  leafRefs.value[i] = el as HTMLElement | null;
};

const animateTree = () => {
  if (!rootRef.value) return;
  ctx?.revert();
  ctx = gsap.context(() => {
    const branches = branchRefs.value.filter((el): el is SVGPathElement => Boolean(el));
    const leaves = leafRefs.value.filter((el): el is HTMLElement => Boolean(el));

    if (prefersReduced || branches.length === 0) {
      gsap.set(branches, { strokeDasharray: "none", strokeDashoffset: 0, opacity: 1 });
      gsap.set(leaves, { opacity: 1, x: 0, scale: 1 });
      return;
    }

    branches.forEach((branch) => {
      const len = branch.getTotalLength() || 60;
      gsap.set(branch, { strokeDasharray: len, strokeDashoffset: len, opacity: 0.9 });
    });
    gsap.set(leaves, { opacity: 0, x: -8, scale: 0.92 });

    const tl = gsap.timeline();
    tl.to(
      branches,
      {
        strokeDashoffset: 0,
        duration: 0.45,
        ease: "power2.out",
        stagger: 0.05,
      },
      0,
    );
    tl.to(
      leaves,
      {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 0.35,
        ease: "power2.out",
        stagger: 0.05,
      },
      0.12,
    );
  }, rootRef.value);
};

watch(
  [() => props.preview.slug, () => skills.value.join(",")],
  () => {
    branchRefs.value = [];
    leafRefs.value = [];
    nextTick().then(animateTree);
  },
);

onMounted(() => {
  prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  nextTick().then(animateTree);
});

onUnmounted(() => {
  ctx?.revert();
  ctx = null;
});
</script>

<template>
  <div ref="rootRef" class="skills-tree">
    <div class="skills-selector">
      <div class="skills-selector-meta">
        <span class="skills-selector-caption">{{ formattedIndex }} / {{ totalFormatted }}</span>
        <span class="skills-selector-label">Stack Tree</span>
      </div>
      <div v-if="(props.siblings ?? []).length > 1" class="skills-selector-pills">
        <button
          v-for="(sibling, i) in props.siblings"
          :key="sibling.slug"
          type="button"
          :class="[
            'skills-selector-pill',
            { 'skills-selector-pill-active': sibling.slug === props.preview.slug },
          ]"
          :aria-current="sibling.slug === props.preview.slug ? 'true' : 'false'"
          :aria-label="`Highlight ${sibling.title}`"
          data-sound="click"
          @click="emit('select', i)"
        >
          {{ String(i + 1).padStart(2, "0") }}
        </button>
      </div>
    </div>

    <div class="skills-tree-surface" role="region" :aria-label="`Skills used in ${shortTitle}`">
      <div class="skills-tree-hub">
        <span class="skills-tree-hub-idx">{{ formattedIndex }}</span>
        <p class="skills-tree-hub-title">{{ shortTitle }}</p>
      </div>

      <svg
        class="skills-tree-svg"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          v-for="(skill, i) in skills"
          :key="`${props.preview.slug}-${skill}`"
          :ref="(el) => setBranchRef(el, i)"
          class="skills-tree-branch"
          :d="branchPath(i)"
          vector-effect="non-scaling-stroke"
        />
      </svg>

      <div class="skills-tree-leaves">
        <div
          v-for="(skill, i) in skills"
          :key="`${props.preview.slug}-${skill}`"
          :ref="(el) => setLeafRef(el, i)"
          class="skills-tree-leaf"
          :style="{ top: `${leafY(i)}%` }"
        >
          <span class="skills-tree-leaf-dot" aria-hidden="true"></span>
          <span class="skills-tree-leaf-copy">{{ tagLabels[skill] }}</span>
        </div>
      </div>
    </div>

    <div v-if="hasLinks" class="skills-tree-actions">
      <Link
        v-if="props.liveUrl"
        :href="props.liveUrl"
        external
        class="skills-tree-action-link"
        data-cursor="arrow-external"
        data-sound="click"
      >
        <Button
          renderAs="div"
          size="sm"
          variant="accent"
          class="children-unclickable"
          data-hoversound="hover"
        >
          {{ t("live-view") }}
        </Button>
      </Link>
      <Link
        v-if="props.sourceUrl"
        :href="props.sourceUrl"
        external
        class="skills-tree-action-link"
        data-cursor="arrow-external"
        data-sound="click"
      >
        <Button
          renderAs="div"
          size="sm"
          variant="border"
          class="children-unclickable"
          data-hoversound="hover"
        >
          {{ t("source-code") }}
        </Button>
      </Link>
    </div>
  </div>
</template>

<style scoped lang="scss">
.skills-tree {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  border-radius: var(--radius-xl);
  border: 1.5px solid var(--color-beige-700);
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.72), var(--color-beige-500));
  box-shadow: 0 14px 34px rgba(21, 28, 40, 0.08);
}

.skills-selector {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);

  &-meta {
    display: flex;
    align-items: center;
    gap: var(--space-xs);
  }

  &-caption {
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
    font-weight: 700;
    color: #263c70;
    letter-spacing: 0.06em;
  }

  &-label {
    font-family: var(--font-body);
    font-size: var(--font-size-xs);
    font-weight: 600;
    color: var(--color-text-300);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  &-pills {
    display: flex;
    gap: 6px;
  }

  &-pill {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 30px;
    height: 28px;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-beige-700);
    background-color: #ffffff;
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
    font-weight: 700;
    color: var(--color-text-300);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: #263c70;
      color: #263c70;
    }

    &-active {
      border-color: #263c70;
      background-color: #263c70;
      color: #ffffff;
      box-shadow: 0 6px 16px rgba(38, 60, 112, 0.28);
    }
  }
}

.skills-tree-surface {
  position: relative;
  width: 100%;
  height: 248px;
}

.skills-tree-hub {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 36%;
  padding: 12px 14px;
  border: 1.5px solid #263c70;
  border-radius: var(--radius-lg);
  background-color: #151c28;
  color: #eef4fa;
  box-shadow: 0 12px 24px rgba(21, 28, 40, 0.16);
  display: flex;
  flex-direction: column;
  gap: 4px;
  z-index: 2;

  &-idx {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    color: #81bdd8;
    letter-spacing: 0.08em;
  }

  &-title {
    margin: 0;
    font-family: var(--font-sans);
    font-size: clamp(18px, 1.7vw, 22px);
    font-weight: 700;
    line-height: 1.15;
    color: #ffffff;
  }
}

.skills-tree-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.skills-tree-branch {
  stroke: #263c70;
  stroke-width: 1.8;
  stroke-opacity: 0.55;
  fill: none;
}

.skills-tree-leaves {
  position: absolute;
  inset: 0;
  z-index: 2;
}

.skills-tree-leaf {
  position: absolute;
  left: 54%;
  right: 0;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: fit-content;
  max-width: 46%;
  padding: 6px 12px;
  border: 1px solid var(--color-beige-700);
  border-radius: var(--radius-md);
  background-color: #ffffff;
  font-family: var(--font-body);
  font-size: 12.5px;
  font-weight: 600;
  color: #151c28;
  white-space: nowrap;
  box-shadow: 0 6px 14px rgba(21, 28, 40, 0.06);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    border-color: #263c70;
    box-shadow: 0 10px 20px rgba(38, 60, 112, 0.14);
  }

  &-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background-color: #0086bb;
    flex-shrink: 0;
  }

  &-copy {
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.1;
  }
}

.skills-tree-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
  padding-top: var(--space-sm);
  border-top: 1px solid color-mix(in srgb, var(--color-beige-700) 75%, transparent);
}

.skills-tree-action-link {
  flex: 1;
  min-width: 130px;
}
</style>
