<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
import gsap from "gsap";
import { tagLabels, type TagVariant } from "../../../../components/tagVariants";
import { t } from "../../../../i18n/utils/translate";
import Link from "../../../../components/Link.vue";
import Button from "../../../../components/Button.vue";

import type { ProjectPreview } from "../../../../content/types";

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
const leafRefs = ref<(HTMLElement | null)[]>([]);
const branchRefs = ref<(SVGLineElement | null)[]>([]);
let ctx: gsap.Context | null = null;

const formattedIndex = computed(() => String(props.index + 1).padStart(2, "0"));
const totalFormatted = computed(() => String(props.total).padStart(2, "0"));
const skills = computed(() => (props.skills ?? []).slice(0, 6));
const hasLinks = computed(() => Boolean(props.liveUrl || props.sourceUrl));

let prefersReduced = false;

const registerBranch = (el: SVGLineElement | null, i: number) => {
  branchRefs.value[i] = el;
};
const registerLeaf = (el: HTMLElement | null, i: number) => {
  leafRefs.value[i] = el;
};

// Evenly spread leaf positions along the tree height (0-100%).
const leafY = (i: number) => {
  const count = skills.value.length;
  if (count <= 1) return 50;
  const start = 24;
  const end = 76;
  return +(start + (i * (end - start)) / (count - 1)).toFixed(1);
};

const selectSibling = (index: number) => {
  emit("select", index);
};

const animateTree = () => {
  if (!rootRef.value) return;
  ctx?.revert();
  ctx = gsap.context(() => {
    const branches = branchRefs.value.filter(Boolean) as SVGLineElement[];
    const leaves = leafRefs.value.filter(Boolean) as HTMLElement[];

    if (prefersReduced || branches.length === 0) {
      gsap.set(branches, { strokeDasharray: "none", strokeDashoffset: 0 });
      gsap.set(leaves, { opacity: 1, scale: 1, y: 0, clearProps: "opacity,scale,y" });
      return;
    }

    gsap.set(branches, (el) => {
      const len = el.getTotalLength() || 0;
      return { strokeDasharray: len, strokeDashoffset: len };
    });
    gsap.set(leaves, { opacity: 0, scale: 0.85, y: 10 });

    const tl = gsap.timeline();
    tl.to(branches, {
      strokeDashoffset: 0,
      duration: 0.55,
      ease: "power3.out",
      stagger: 0.07,
    }, 0);
    tl.to(leaves, {
      opacity: 1,
      scale: 1,
      y: 0,
      duration: 0.4,
      ease: "power2.out",
      stagger: 0.09,
    }, 0.1);
  }, rootRef.value);
};

watch(
  [() => props.preview.slug, () => skills.value.join(",")],
  () => {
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
      <span class="skills-selector-caption">{{ formattedIndex }} / {{ totalFormatted }}</span>
      <div
        v-if="(props.siblings ?? []).length > 1"
        class="skills-selector-pills"
      >
        <button
          v-for="(sibling, i) in props.siblings"
          :key="sibling.slug"
          type="button"
          :class="[
            'skills-selector-pill',
            { 'skills-selector-pill-active': sibling.slug === props.preview.slug },
          ]"
          :aria-current="sibling.slug === props.preview.slug ? 'true' : 'false'"
          @click="selectSibling(i)"
        >
          {{ String(i + 1).padStart(2, "0") }}
        </button>
      </div>
    </div>

    <div class="skills-tree-surface">
      <div class="skills-tree-root">{{ props.preview.title }}</div>
      <svg
        class="skills-tree-svg"
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        pointer-events="none"
      >
        <line
          v-for="(skill, i) in skills"
          :key="skill"
          ref="el => registerBranch(el, i)"
          class="skills-tree-branch"
          x1="30%"
          y1="50%"
          x2="56%"
          :y2="`${leafY(i)}%`"
          stroke="var(--color-beige-600)"
          stroke-width="2"
          stroke-linecap="round"
          fill="none"
        />
      </svg>
      <div class="skills-tree-leaves">
        <div
          v-for="(skill, i) in skills"
          :key="skill"
          ref="el => registerLeaf(el, i)"
          class="skills-tree-leaf"
          :style="{ top: `${leafY(i)}%` }"
        >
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
}

.skills-selector {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
}

.skills-selector-caption {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  font-weight: 700;
  color: var(--color-text-300);
  letter-spacing: 0.05em;
  flex-shrink: 0;
}

.skills-selector-pills {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.skills-selector-pill {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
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
    box-shadow: 0 8px 20px rgba(38, 60, 112, 0.35);
  }
}

.skills-tree-surface {
  position: relative;
  width: 100%;
  height: 236px;
}

.skills-tree-root {
  position: absolute;
  left: 4%;
  top: 50%;
  transform: translatey(-50%);
  font-family: var(--font-body);
  font-size: var(--font-size-md);
  font-weight: 700;
  color: #151c28;
  padding: calc(var(--space-xxs) + 2px) var(--space-md);
  border: 1px solid var(--color-beige-700);
  border-radius: var(--radius-lg);
  background-color: #ffffff;
  box-shadow: 0 10px 24px rgba(21, 28, 40, 0.08);
}

.skills-tree-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.skills-tree-branch {
  stroke: var(--color-beige-600);
  stroke-width: 2;
  fill: none;
}

.skills-tree-leaves {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.skills-tree-leaf {
  position: absolute;
  left: 66%;
  transform: translatey(-50%);
  display: inline-flex;
  align-items: center;
  gap: var(--space-xxs);
  padding: calc(var(--space-xxs) + 2px) var(--space-sm);
  border: 1px solid var(--color-beige-700);
  border-radius: var(--radius-lg);
  background-color: #ffffff;
  font-family: var(--font-body);
  font-size: var(--font-size-xs);
  font-weight: 700;
  color: #151c28;
  white-space: nowrap;
  box-shadow: 0 8px 18px rgba(21, 28, 40, 0.06);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    border-color: #263c70;
    transform: translatey(-50%) translate3d(0, -3px, 0);
    box-shadow: 0 14px 26px rgba(21, 28, 40, 0.12);
  }

  &-copy {
    line-height: 1;
  }
}

.skills-tree-actions {
  display: flex;
  gap: var(--space-sm);
  margin-top: var(--space-xs);
  padding-top: var(--space-md);
  border-top: 1px solid var(--color-beige-700);
}

.skills-tree-action-link {
  flex: 1;
}
</style>
