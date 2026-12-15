<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { previews } from "../../../content/projects/previews";
import { projectModules } from "../../../content/projects";
import { locale } from "../../../i18n/store";
import PreviewCard from "../../projects/components/PreviewCard.vue";
import NotchSection from "../../../components/NotchSection.vue";
import { t } from "../../../i18n/utils/translate";
import { buildFlourishGuide, buildFlourishRibbon } from "../../../utils/flourish";

import type { ProjectPreview } from "../../../content/types";
import type { TagVariant } from "../../../components/tagVariants";

const loadedPreviews = ref<ProjectPreview[] | null>(null);
const headerRef = ref<HTMLDivElement | null>(null);
const flourishMaskPathRef = ref<SVGPathElement | null>(null);
const stackRef = ref<HTMLDivElement | null>(null);
let ctx: gsap.Context | null = null;

const flourishMaskId = `projects-flourish-mask-${Math.random().toString(36).slice(2, 8)}`;
const projectsFlourishRibbonD = buildFlourishRibbon(218, 8, 16, 0.85);
const projectsFlourishGuideD = buildFlourishGuide(218, 4, 16.5, 0.85);

const emit = defineEmits<{
  (e: "loaded", previews: ProjectPreview[]): void;
}>();

const totalCards = computed(() => loadedPreviews.value?.length ?? 0);

const projectMeta = computed(() => {
  const map = new Map<string, { skills: TagVariant[]; liveUrl?: string; sourceUrl?: string }>();
  const activeLocale = (locale.value ?? "en") as keyof typeof projectModules;
  const modules = projectModules[activeLocale] ?? projectModules.en;

  (loadedPreviews.value ?? []).forEach((preview) => {
    const mod = modules?.[preview.slug]?.default;
    const previewSkills = preview.skills ?? [];
    const modSkills = Array.isArray(mod?.tags) ? (mod.tags as TagVariant[]) : [];
    map.set(preview.slug, {
      skills: previewSkills.length ? previewSkills : modSkills,
      liveUrl: preview.liveUrl ?? mod?.live ?? undefined,
      sourceUrl: preview.sourceUrl ?? mod?.source ?? undefined,
    });
  });
  return map;
});

const metaFor = (slug: string) =>
  projectMeta.value.get(slug) ?? { skills: [] as TagVariant[], liveUrl: undefined, sourceUrl: undefined };

const setupStackAnimation = () => {
  ctx?.revert();
  ctx = null;

  if (!stackRef.value || totalCards.value === 0) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  ctx = gsap.context(() => {
    const cards = Array.from(stackRef.value!.querySelectorAll<HTMLElement>(".stack-card"));
    const slots = Array.from(stackRef.value!.querySelectorAll<HTMLElement>(".stack-slot"));
    const count = cards.length;
    if (count === 0) return;

    const getHeaderPinTop = () => {
      const headerHeight =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--height-header")) || 96;
      return headerHeight + 4;
    };

    const getSlotTop = () => {
      if (!slots[0]) return getHeaderPinTop() + 72;
      return parseFloat(getComputedStyle(slots[0]).top) || getHeaderPinTop() + 72;
    };

    if (headerRef.value && slots.length > 0) {
      ScrollTrigger.create({
        trigger: headerRef.value,
        start: () => `top ${getHeaderPinTop()}px`,
        endTrigger: slots[slots.length - 1],
        end: () => `top ${getSlotTop()}px`,
        pin: headerRef.value,
        pinSpacing: false,
        invalidateOnRefresh: true,
      });
    }

    const flEl = flourishMaskPathRef.value;
    if (flEl && headerRef.value) {
      if (prefersReduced) {
        gsap.set(flEl, { strokeDasharray: "none", strokeDashoffset: 0, strokeOpacity: 1 });
      } else {
        const flLen = flEl.getTotalLength();
        gsap.set(flEl, {
          strokeDasharray: flLen,
          strokeDashoffset: flLen,
          strokeOpacity: 0,
        });

        const flourishTl = gsap.timeline({
          scrollTrigger: {
            trigger: headerRef.value,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        });
        flourishTl.to(flEl, { strokeOpacity: 1, duration: 0.015 }, 0);
        flourishTl.to(flEl, { strokeDashoffset: 0, duration: 0.58, ease: "power3.out" }, 0);
      }
    }

    if (!prefersReduced) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stackRef.value,
          start: () => `top ${getSlotTop()}px`,
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      cards.forEach((card, i) => {
        const targetScale = 1 - (count - i) * 0.05;
        const startAt = i / count;
        const duration = Math.max(0.05, 1 - startAt);
        tl.fromTo(card, { scale: 1 }, { scale: targetScale, ease: "none", duration }, startAt);
      });
    }

    ScrollTrigger.refresh();
  }, stackRef.value.parentElement ?? stackRef.value);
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
    <div ref="headerRef" class="projects-header">
      <div class="projects-heading-wrap">
        <h2 class="projects-title-copy">{{ t("projects") }}</h2>
        <svg
          class="projects-flourish"
          viewBox="0 0 240 24"
          xmlns="http://www.w3.org/2000/svg"
          overflow="visible"
          aria-hidden="true"
        >
          <defs>
            <mask :id="flourishMaskId" maskUnits="userSpaceOnUse">
              <rect x="-20" y="-10" width="280" height="44" fill="black" />
              <path
                ref="flourishMaskPathRef"
                :d="projectsFlourishGuideD"
                fill="none"
                stroke="white"
                stroke-opacity="0"
                stroke-width="22"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </mask>
          </defs>
          <path
            :d="projectsFlourishRibbonD"
            fill="#263c70"
            :mask="`url(#${flourishMaskId})`"
          />
        </svg>
      </div>
    </div>

    <div ref="stackRef" class="projects-stack">
      <PreviewCard
        v-for="(preview, index) in loadedPreviews"
        :key="preview.slug"
        :preview="preview"
        :index="index"
        :total="totalCards"
        :skills="metaFor(preview.slug).skills"
        :liveUrl="metaFor(preview.slug).liveUrl"
        :sourceUrl="metaFor(preview.slug).sourceUrl"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.projects {
  --projects-slot-top: calc(var(--height-header) + clamp(64px, 6.2vw, 90px));
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  width: 100%;
  background-color: var(--color-beige-400);
  padding-top: 84px;
  padding-bottom: 84px;
  overflow-x: clip;

  @include mixins.mq("md") {
    padding-top: 128px;
    padding-bottom: 128px;
  }

  &-header {
    width: 100%;
    max-width: 1260px;
    padding: 0 var(--space-outer);
    margin-bottom: var(--space-sm);

    @include mixins.mq("md") {
      width: 94%;
    }

    @include mixins.mq("lg") {
      width: 92%;
    }
  }

  &-heading-wrap {
    position: relative;
    display: inline-block;
    width: fit-content;
    padding-bottom: clamp(12px, 1.3vw, 18px);
  }

  &-title-copy {
    font-family: var(--font-sans);
    font-weight: 800;
    letter-spacing: -0.02em;
    font-size: clamp(36px, 4.4vw, 60px);
    line-height: 1.05;
  }

  &-flourish {
    position: absolute;
    left: -2%;
    bottom: 0;
    display: block;
    width: 106%;
    height: auto;
    pointer-events: none;
    overflow: visible;
    filter: drop-shadow(0 3px 8px rgba(21, 28, 40, 0.1));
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
    max-width: 1260px;
    padding: 0 var(--space-outer);
    display: flex;
    flex-direction: column;
    align-items: flex-start;

    @include mixins.mq("md") {
      width: 94%;
    }

    @include mixins.mq("lg") {
      width: 92%;
    }
  }
}
</style>
