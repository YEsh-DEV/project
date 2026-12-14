<script setup lang="ts">
import {
  projectId,
  projectVisible,
  recentIsNotFound,
  recentIsResume,
  recentProjectId,
} from "../../../composables/useRouteObserver";
import { isTransitioning } from "../../../composables/useProjectTransition";
import { ref, watch } from "vue";
import { projectIds, projectModules } from "../../../content/projects";
import ProjectContent from "./ProjectContent.vue";
import Button from "../../../components/Button.vue";
import { locale } from "../../../i18n/store";
import { LOCALE_DEFAULT } from "../../../i18n/constants";
import { lenis } from "../../../composables/useScroll";
import { useRouter } from "../../../composables/useRouter";
import { t } from "../../../i18n/utils/translate";

import type { Locale } from "../../../i18n/types";
import type { ProjectContent as ProjectContentType } from "../../../content/types";

const router = useRouter();
const loading = ref(true);
const content = ref<ProjectContentType | null>(null);
const error = ref<Error | null>(null);

const RESUME_PAGE_CONTENT: ProjectContentType = {
  title: "Resume & Stats",
  theme: "dark",
  tags: ["experience", "education", "skills"],
  description:
    "A concise overview of my experience, education, certifications, and technical skills.",
  components: [],
};

const fetchProject = async (project: string | null) => {
  error.value = null;
  content.value = null;

  if (!project) {
    loading.value = false;
    return;
  }

  if (recentIsResume.value) {
    content.value = RESUME_PAGE_CONTENT;
    loading.value = false;
    return;
  }

  if (recentIsNotFound.value) {
    error.value = new Error("Page not found");
    loading.value = false;
    return;
  }

  loading.value = true;
  try {
    if (!projectIds.includes(project)) {
      throw new Error(`Project "${project}" not found`);
    }
    const activeLocale = (locale.value ?? LOCALE_DEFAULT) as Locale;
    const module = projectModules[activeLocale]?.[project]?.default;
    if (!module) {
      throw new Error(`Project "${project}" content missing`);
    }
    content.value = module;
  } catch (err) {
    error.value = err instanceof Error ? err : new Error(`Failed to fetch project ${project}`);
  } finally {
    loading.value = false;
  }
};

watch(
  [recentProjectId, recentIsResume, recentIsNotFound, locale],
  () => {
    if (recentProjectId.value) {
      fetchProject(recentProjectId.value);
    }
  },
  { immediate: true },
);

const goHome = () => {
  router.push("/");
  queueMicrotask(() => {
    lenis.value?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  });
};

watch(
  [projectId, isTransitioning, locale],
  () => {
    if (!projectId.value || isTransitioning.value) return;
    lenis.value?.scrollTo(0, { immediate: true });
  },
  { immediate: true },
);
</script>

<template>
  <div
    :class="[
      'project',
      recentProjectId !== null && `project-${recentIsResume ? 'resume' : recentIsNotFound ? 'not-found' : recentProjectId}`,
      isTransitioning && `project-transitioning`,
      projectVisible && `project-visible`,
    ]"
  >
    <div :class="['project-content-wrapper', projectVisible && `project-content-wrapper-visible`]">
      <ProjectContent
        v-if="content && recentProjectId && projectVisible"
        :content="content"
        :projectId="recentProjectId"
        :isResume="recentIsResume"
      />
      <div v-else-if="error && !loading && projectVisible" class="project-not-found">
        <p class="project-not-found-code">404</p>
        <h1 class="project-not-found-title">{{ recentIsNotFound ? t("page-not-found") : t("project-not-found") }}</h1>
        <p class="project-not-found-desc">{{ recentIsNotFound ? t("page-not-found-desc") : t("project-not-found-desc") }}</p>
        <Button variant="accent" @click="goHome" data-cursor="circle-white" data-sound="click">
          {{ t("back-to-home") }}
        </Button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.project {
  min-height: calc(var(--lvh) * 100);
  background-color: var(--color-background-300);
  max-width: calc(var(--lvw) * 100);
  overflow: hidden;

  &-content-wrapper {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: calc(var(--lvh) * 100);
    width: 100%;
    opacity: 0;
    transition: opacity 0.4s ease-out;

    &-visible {
      opacity: 1;
    }
  }

  &-not-found {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: var(--space-md);
    padding: calc(var(--height-header) + var(--space-xxl)) var(--space-outer) var(--space-xxl);
    margin: auto 0;
    color: var(--color-text-400);

    &-code {
      font-family: var(--font-sans);
      font-size: var(--font-size-title-md);
      font-weight: 800;
      color: var(--color-text-300);
    }

    &-title {
      font-size: var(--font-size-title-md);
      font-weight: 800;
      line-height: 1.1;
    }

    &-desc {
      font-size: var(--font-size-lg);
      color: var(--color-text-300);
      max-width: 460px;
    }
  }

  ::selection {
    background: var(--color-accent-400);
    color: var(--color-accent-text-400);
    text-shadow: none;
  }

  ::-moz-selection {
    background: var(--color-accent-400);
    color: var(--color-accent-text-400);
    text-shadow: none;
  }
}
</style>
