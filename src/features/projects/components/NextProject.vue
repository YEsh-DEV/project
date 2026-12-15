<script setup lang="ts">
import { computed } from "vue";
import ArrowRight from "../../../components/icons/ArrowRight.vue";
import { t } from "../../../i18n/utils/translate";

import type { ProjectPreview } from "../../../content/types";

const { project, index } = defineProps<{
  project: ProjectPreview;
  index?: number;
}>();

const formattedIndex = computed(() => String((index ?? 0) + 1).padStart(2, "0"));

</script>

<template>
  <div class="next-project children-unclickable" data-hoversound="hover">
    <div class="next-project-content">
      <p class="next-project-prefix">{{ t("next-project") }}:</p>
      <div class="next-project-headline">
        <span v-if="index !== undefined" class="next-project-card-index">{{ formattedIndex }}</span>
        <h3 class="next-project-title">{{ project.title }}</h3>
      </div>
    </div>
    <ArrowRight class="next-project-arrow" />
  </div>
</template>

<style scoped lang="scss">
.next-project {
  border: var(--stroke-md) solid var(--color-grayscale-400);
  padding: var(--space-xxs);
  padding-right: var(--space-sm);
  border-radius: var(--radius-md);
  color: var(--color-text-400);
  --icon-color: var(--color-text-400);
  transition: background-color 0.1s ease-in-out;
  display: flex;
  flex-direction: row;
  align-items: center;
  position: relative;
  justify-content: space-between;
  height: 64px;

  @include mixins.mq("sm") {
    height: 80px;
  }

  @include mixins.mq("md") {
    padding: var(--space-xs);
    padding-right: var(--space-md);
    height: 120px;
  }

  @include mixins.mq("lg") {
    padding-right: var(--space-lg);
  }

  &-prefix {
    color: var(--color-text-300);
    white-space: nowrap;
  }

  &-content {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding-left: var(--space-sm);
    gap: var(--space-xxs);

    @include mixins.mq("md") {
      padding-left: var(--space-md);
    }
  }

  &-headline {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
  }

  &-card-index {
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
    font-weight: 700;
    color: var(--color-text-300);
    border: var(--stroke-sm) solid var(--color-grayscale-400);
    border-radius: var(--radius-sm);
    padding: 1px 7px;
    white-space: nowrap;
    line-height: 1;
  }

  &-title {
    font-size: var(--font-size-title-xxs);
    line-height: var(--line-height-title);
    font-weight: 700;
    color: var(--color-text-400);
    font-family: var(--font-body);

    @include mixins.mq("md") {
      font-size: var(--font-size-title-xs);
    }
  }

  &-arrow {
    width: var(--icon-size-md);
    color: var(--color-text-300);
    --icon-color: var(--color-text-400);
  }

  @include mixins.hover {
    &:hover {
      background-color: var(--color-grayscale-400);
    }
  }
}
</style>
