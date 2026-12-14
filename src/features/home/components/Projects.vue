<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { previews } from "../../../content/projects/previews";
import { locale } from "../../../i18n/store";
import PreviewCard from "../../projects/components/PreviewCard.vue";
import NotchSection from "../../../components/NotchSection.vue";
import { t } from "../../../i18n/utils/translate";

import type { ProjectPreview } from "../../../content/types";

const loadedPreviews = ref<ProjectPreview[] | null>(null);
const stackRef = ref<HTMLDivElement | null>(null);
let ctx: gsap.Context | null = null;

const emit = defineEmits<{
  (e: "loaded", previews: ProjectPreview[]): void;
}>();

const totalCards = computed(() => loadedPreviews.value?.length ?? 0);

const setupStackAnimation = () => {
  ctx?.revert();
  ctx = null;

  if (!stackRef.value || totalCards.value === 0) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  ctx = gsap.context(() => {
    const cards = Array.from(stackRef.value!.querySelectorAll<HTMLElement>(".stack-card"));
    const count = cards.length;
    if (count === 0) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stackRef.value,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });

    cards.forEach((card, i) => {
      const targetScale = 1 - (count - i) * 0.05;
      const startAt = i / count;
      const duration = Math.max(0.05, 1 - startAt);
      tl.fromTo(card, { scale: 1 }, { scale: targetScale, ease: "none", duration }, startAt);
    });

    ScrollTrigger.refresh();
  }, stackRef.value);
};

const loadPreviews = async () => {
  if (!locale.value) return;
  const func = previews[locale.value as keyof typeof previews];
  if (!func) return;
  const module = await func();
  loadedPreviews.value = module.default;
  emit("loaded", module.default);
  await nextTick();
  setupStackAnimation();
};

watch(locale, loadPreviews);

onMounted(loadPreviews);

onUnmounted(() => {
  ctx?.revert();
  ctx = null;
});
</script>

<template>
  <div class="projects">
    <NotchSection class="projects-notch-start" />
    <NotchSection class="projects-notch-end" />
    <div class="projects-header">
      <h2 class="projects-title-copy">{{ t("projects") }}</h2>
    </div>
    <div ref="stackRef" class="projects-stack">
      <PreviewCard
        v-for="(preview, index) in loadedPreviews"
        :key="preview.slug"
        :preview="preview"
        :index="index"
        :total="totalCards"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.projects {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  width: 100%;
  background-color: var(--color-beige-400);
  padding-top: 84px;
  padding-bottom: 84px;

  @include mixins.mq("md") {
    padding-top: 128px;
    padding-bottom: 128px;
  }

  &-header {
    width: 100%;
    max-width: 1180px;
    padding: 0 var(--space-outer);
    margin-bottom: var(--space-sm);

    @include mixins.mq("md") {
      width: 94%;
    }

    @include mixins.mq("lg") {
      width: 92%;
    }
  }

  &-title-copy {
    font-family: var(--font-sans);
    font-weight: 800;
    letter-spacing: -0.02em;
    font-size: clamp(36px, 4.4vw, 60px);
    line-height: 1.1;
  }

  &-notch {
    &-start {
      position: absolute;
      top: 0;
      left: 0;
      transform: translateY(-100%);
      color: var(--color-beige-400);
      --icon-color: var(--color-beige-400);
    }

    &-end {
      position: absolute;
      bottom: 0;
      left: 0;
      color: var(--color-beige-600);
      --icon-color: var(--color-beige-600);
    }
  }

  &-stack {
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}
</style>
