<script setup lang="ts">
import Layout from "../../../components/Layout.vue";
import ProjectHero from "./ProjectHero.vue";
import ProjectComponent from "./ProjectComponent.vue";
import Link from "../../../components/Link.vue";
import NextProject from "./NextProject.vue";
import { locale } from "../../../i18n/store";
import { previews } from "../../../content/projects/previews";
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import ResumeStats from "../../resume/components/ResumeStats.vue";

import type { ProjectContent, ProjectPreview } from "../../../content/types";

const { content, projectId, isResume = false } = defineProps<{
  content: ProjectContent;
  projectId: string;
  isResume?: boolean;
}>();

const loadedPreviews = ref<ProjectPreview[] | null>(null);
const progressBarRef = ref<HTMLDivElement | null>(null);

const loadPreviews = async () => {
  if (isResume || !locale.value) return;
  const loader = previews[locale.value as keyof typeof previews];
  if (!loader) return;
  const module = await loader();
  loadedPreviews.value = module.default;
};

const nextProject = computed(() => {
  if (isResume) return null;
  const list = loadedPreviews.value;
  if (!list) return null;

  const currentIndex = list.findIndex((p) => p.slug === projectId);
  if (currentIndex === -1) return null;

  const nextIndex = (currentIndex + 1) % list.length;
  const project = list[nextIndex];
  if (!project) return null;

  return { project, index: nextIndex };
});

const nextIndex = computed(() => nextProject.value?.index ?? 0);

const hasComponents = computed(() => isResume || (content.components && content.components.length > 0));

const updateReadingProgress = () => {
  if (!progressBarRef.value) return;
  const doc = document.documentElement;
  const maxScroll = doc.scrollHeight - window.innerHeight;
  const progress = maxScroll <= 0 ? 0 : (window.scrollY / maxScroll) * 100;
  progressBarRef.value.style.width = `${Math.min(100, Math.max(0, progress))}%`;
};

const enableReadingProgress = () => {
  updateReadingProgress();
  window.addEventListener("scroll", updateReadingProgress, { passive: true });
};

const disableReadingProgress = () => {
  window.removeEventListener("scroll", updateReadingProgress);
};

watch(locale, loadPreviews);

onMounted(() => {
  loadPreviews();
  if (!isResume) enableReadingProgress();
});

onUnmounted(() => {
  disableReadingProgress();
});
</script>

<template>
  <Layout class="project-content">
    <div
      v-if="!isResume"
      class="project-reading-progress"
      aria-hidden="true"
    >
      <div ref="progressBarRef" class="project-reading-progress-fill"></div>
    </div>
    <ProjectHero :content="content" :isResume="isResume" />
    <div
      v-if="hasComponents"
      class="project-content-components"
      :class="{
        'project-content-components-resume': isResume,
        'project-content-components-dark': content.theme === 'dark',
      }"
    >
      <div class="project-content-column">
        <div
          v-for="(component, index) in content.components"
          :key="`${component.type}-${index}`"
          class="grid project-content-grid"
        >
          <ProjectComponent :type="component.type" :props="component.props" :index="index" />
        </div>

        <ResumeStats v-if="isResume" />
      </div>
    </div>
    <div v-if="nextProject" class="grid project-content-next-project-grid">
      <Link
        :to="`/project/${nextProject.project.slug}`"
        replace
        class="project-content-next-project"
        data-cursor="arrow"
        data-sound="click"
      >
        <NextProject :project="nextProject.project" :index="nextIndex" />
      </Link>
    </div>
  </Layout>
</template>

<style scoped lang="scss">
.project-content {
  color: var(--color-text-400);

  &-reading-progress {
    position: fixed;
    top: var(--height-header);
    left: 0;
    width: 100%;
    height: 2px;
    background-color: color-mix(in srgb, var(--color-beige-600) 60%, transparent);
    z-index: calc(var(--z-index-layout) + 10);
    overflow: hidden;

    &-fill {
      position: absolute;
      inset: 0;
      width: 0%;
      background: linear-gradient(90deg, #263c70, #0086bb, #81bdd8);
      transition: width 0.12s ease-out;
    }
  }

  &-grid {
    row-gap: var(--space-sm);

    @include mixins.mq("md") {
      row-gap: var(--space-xxl);
    }
  }

  &-next-project {
    grid-column: 1 / 13;

    @include mixins.mq("md") {
      grid-column: 3 / 11;
    }

    @include mixins.mq("lg") {
      grid-column: 4 / 10;
    }

    @include mixins.mq("xl") {
      grid-column: 5 / 9;
    }

    &-grid {
      padding: 0 var(--space-outer);
      padding-top: var(--space-xl);
      padding-bottom: var(--space-xxxl);
    }
  }

  &-components {
    padding: 20px var(--space-outer);
    background-color: var(--color-background-400);
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-xxl);
    gap: var(--space-xxl);

    @include mixins.mq("md") {
      padding: 64px var(--space-outer);
    }
  }

  &-column {
    max-width: 980px;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--space-xxl);
  }

  &-components-resume {
    @include mixins.mq("md") {
      padding-bottom: 24px;
    }
  }
}

// Dark theme overrides for project detail pages.
.project-content-components-dark {
  .project-content-column {
    // cards inside blocks bring their own dark surfaces
  }
}
</style>
