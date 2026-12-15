<script setup lang="ts">
import Tag from "../../../components/Tag.vue";
import Button from "../../../components/Button.vue";
import { t } from "../../../i18n/utils/translate";
import Link from "../../../components/Link.vue";
import { projectId } from "../../../composables/useRouteObserver";
import { ref, watch } from "vue";

import type { ProjectContent } from "../../../content/types";

const { content, isResume = false } = defineProps<{
  content: ProjectContent;
  isResume?: boolean;
}>();

const animationKey = ref(0);

// Force animation restart when projectId changes
watch(projectId, () => {
  animationKey.value++;
});
</script>

<template>
  <div class="project-hero" :class="{ 'grid': !isResume, 'project-hero-resume': isResume }">
    <div class="project-hero-top" :class="{ 'project-hero-top-resume': isResume }">
      <div class="project-hero-title-wrapper">
        <h1 class="project-hero-title" :class="{ 'project-hero-title-animated': isResume, 'project-hero-title-resume': isResume }" :key="animationKey">
          <template v-if="isResume">
            RESUME &amp;<br />STATS
          </template>
          <template v-else>
            {{ content.title }}
          </template>
        </h1>
      </div>
      <div v-if="!isResume" class="project-hero-tags">
        <Tag v-for="tag in content.tags" :key="tag" :variant="tag" />
      </div>
      <div v-if="!isResume" class="project-hero-meta">
        <span v-if="content.subtitle" class="project-hero-meta-item">{{ content.subtitle }}</span>
        <span v-if="content.role" class="project-hero-meta-item">{{ content.role }}</span>
        <span v-if="content.timeline" class="project-hero-meta-item">{{ content.timeline }}</span>
        <span v-if="content.readTime" class="project-hero-meta-item">{{ content.readTime }} read</span>
      </div>
    </div>
    <div v-if="isResume" class="project-hero-image-wrapper">
      <img src="/picture.png" alt="Atmakuri Yeshwanth" class="project-hero-custom-image" :key="animationKey" />
    </div>
    <p v-if="!isResume" class="project-hero-description" v-html="content.description"></p>
    <div class="project-hero-buttons" v-if="!isResume">
      <Link v-if="content.live" :href="content.live" external class="project-hero-button" data-cursor="arrow-external">
        <Button renderAs="div" variant="accent" class="children-unclickable" data-hoversound="hover">{{
          t("live-view")
        }}</Button>
      </Link>
      <Link
        v-if="content.source"
        :href="content.source"
        external
        class="project-hero-button"
        data-cursor="arrow-external"
      >
        <Button renderAs="div" variant="border" class="children-unclickable" data-hoversound="hover">{{
          t("source-code")
        }}</Button>
      </Link>
    </div>
  </div>
</template>

<style scoped lang="scss">
.project-hero {
  padding: 0 var(--space-outer);
  padding-bottom: 48px;
  padding-top: calc(var(--height-header) + 24px);

  @include mixins.mq("md") {
    padding-bottom: 64px;
  }

  &-resume {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-end;
    padding-top: 0;
    padding-bottom: 0 !important;
    width: 100%;
    overflow: hidden;
  }

  &-button {
    flex: 0.5;

    @include mixins.mq("md") {
      width: fit-content;
    }
  }

  &-buttons {
    grid-row: 3;
    grid-column: 1 / 13;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-sm);
    margin-top: var(--space-md);
    width: 100%;

    @include mixins.mq("md") {
      gap: var(--space-md);
      width: fit-content;
      grid-column: 1 / 6;
      grid-row: 2;
      margin-top: 0;
    }

    @include mixins.mq("lg") {
      grid-column: 2 / 6;
    }
  }

  &-tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-sm);
  }

  &-meta {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-sm);
    margin-top: var(--space-xs);

    &-item {
      font-family: var(--font-body);
      font-size: var(--font-size-xs);
      font-weight: 600;
      letter-spacing: 0.08em;
      color: #0086bb;
      text-transform: uppercase;

      & + & {
        margin-left: var(--space-xs);
      }

      & + &::before {
        content: "·";
        margin-right: var(--space-xs);
        color: var(--color-beige-700);
      }
    }
  }

  &-title {
    font-family: var(--font-sans);
    font-size: var(--font-size-title-lg);
    color: var(--color-text-400);
    line-height: var(--line-height-title);
    transform: translateY(0%);
    animation: project-hero-title-visible 0.5s var(--ease-smooth);

    @include mixins.mq("md") {
      font-size: var(--font-size-title-xl);
    }

    @keyframes project-hero-title-visible {
      from {
        transform: translateY(100%);
      }
      to {
        transform: translateY(0);
      }
    }

    &-animated {
      animation: project-hero-title-special 0.8s cubic-bezier(0.16, 1, 0.3, 1) !important;
    }

    &-resume {
      text-align: center;
      line-height: 1.1;
      font-family: var(--font-sans);
      font-weight: 700;

      @media (max-width: 480px) {
        font-size: 24px;
      }
    }

    @keyframes project-hero-title-special {
      from {
        opacity: 0;
        transform: translateX(-50px) scale(0.9);
      }
      to {
        opacity: 1;
        transform: translateX(0) scale(1);
      }
    }

    &-wrapper {
      overflow: hidden;
    }
  }

  &-description {
    font-family: var(--font-body);
    color: var(--color-text-400);
    line-height: var(--line-height-copy);
    grid-column: 1 / 13;
    align-self: center;

    @include mixins.mq("md") {
      grid-row: 1;
      grid-column: 6 / 12;
    }

    @include mixins.mq("lg") {
      grid-row: 1;
      grid-column: 7 / 12;
    }

    @include mixins.mq("xl") {
      grid-row: 1;
      grid-column: 7 / 11;
    }
  }

  &-image-wrapper {
    width: 40%;
    max-width: 180px;
    margin: 0;
    display: flex;
    align-items: flex-end;
    margin-right: 2%;

    @include mixins.mq("md") {
      width: auto;
      max-width: 420px;
      margin-right: 8%;
    }
  }

  &-custom-image {
    width: 100%;
    height: auto;
    display: block;
    margin-top: -8.36%;
    animation: project-hero-image-slide-in 0.8s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes project-hero-image-slide-in {
    from {
      opacity: 0;
      transform: translateX(50px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateX(0) scale(1);
    }
  }

  &-top {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    grid-row: 1;
    align-self: top;
    grid-column: 1 / 13;

    @include mixins.mq("md") {
      grid-column: 1 / 6;
    }

    @include mixins.mq("lg") {
      grid-column: 2 / 6;
    }

    &-resume {
      align-items: center;
      text-align: center;
      justify-content: center;
      grid-column: auto;
      grid-row: auto;
      flex: 1;
      align-self: center;
      padding-top: calc(var(--height-header) + 20px);
      padding-bottom: 40px;
    }
  }
}
</style>
