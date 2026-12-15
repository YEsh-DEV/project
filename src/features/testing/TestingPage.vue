<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from "vue";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import YeshwanthSignature from "../../components/YeshwanthSignature.vue";
import PaperPlane from "../../components/PaperPlane.vue";
import Cursor from "../../components/Cursor.vue";
import { useAgent } from "../../composables/useAgent";
import enPreviews from "../../content/projects/previews/en";
import type { PaperPlaneData } from "../../components/PaperPlane.vue";

gsap.registerPlugin(ScrollTrigger);

const { isTouch } = useAgent();

type SectionId = "hero" | "about" | "projects" | "contact";

interface ExperienceCard {
  id: string;
  role: string;
  organization: string;
  period: string;
  summary: string;
  highlight: string;
}

const CARD_PALETTES = [
  {
    bg: "var(--color-beige-500)",
    border: "var(--color-beige-700)",
    text: "var(--color-text-400)",
    muted: "var(--color-text-300)",
    pillBg: "#263c70",
    pillText: "#ffffff",
  },
  {
    bg: "var(--color-beige-600)",
    border: "#a3b5c9",
    text: "var(--color-text-400)",
    muted: "var(--color-text-300)",
    pillBg: "var(--color-black-400)",
    pillText: "#ffffff",
  },
  {
    bg: "#263c70",
    border: "#3b5696",
    text: "var(--color-beige-500)",
    muted: "#cfd9ef",
    pillBg: "var(--color-beige-500)",
    pillText: "#263c70",
  },
  {
    bg: "var(--color-black-400)",
    border: "#2b374b",
    text: "var(--color-beige-500)",
    muted: "var(--color-beige-600)",
    pillBg: "var(--color-beige-500)",
    pillText: "var(--color-black-400)",
  },
] as const;

const experiences: ExperienceCard[] = [
  {
    id: "advfiction",
    role: "AI Automation Intern",
    organization: "Advfiction Company (Remote)",
    period: "Aug 2026 – Present",
    summary:
      "Designed automation workflows for a multi-sector Business OS integrating CRM, ERP, and AI services, plus a real-time hospital AI voice receptionist.",
    highlight: "Business OS · Voice AI",
  },
  {
    id: "srm-research",
    role: "Research Intern",
    organization: "SRM University AP (Remote)",
    period: "May 2026 – Jul 2026",
    summary:
      "Architected a GraphRAG Cyber Threat Intelligence framework with ChromaDB, Neo4j, and RotatE PyTorch predicting MITRE ATT&CK techniques (41.38% Hits@1).",
    highlight: "GraphRAG · 41.38% Hits@1",
  },
  {
    id: "utm-exchange",
    role: "Semester Exchange Program",
    organization: "Universiti Teknologi Malaysia",
    period: "Mar 2026 – Aug 2026",
    summary:
      "Completed an international semester exchange program in Computer Science and AI engineering in Johor Bahru.",
    highlight: "Global Exchange · AI",
  },
  {
    id: "simsy",
    role: "AI Engineering Intern",
    organization: "Simsy AI (Remote)",
    period: "Jan 2026 – Mar 2026",
    summary:
      "Deployed production Voice AI pipelines using Python, FastAPI, Docker, LightRAG, and LiveKit — cutting audio latency 32% and container size 45%.",
    highlight: "-32% Latency · -45% Size",
  },
];

const getCardPalette = (idx: number, offset = 0) =>
  CARD_PALETTES[(idx + offset) % CARD_PALETTES.length]!;

const pageRef = ref<HTMLElement | null>(null);
const heroRef = ref<HTMLElement | null>(null);
const heroSubRef = ref<HTMLDivElement | null>(null);
const aboutRef = ref<HTMLElement | null>(null);
const workRunwayRef = ref<HTMLElement | null>(null);
const workPinRef = ref<HTMLElement | null>(null);
const projectDeckRef = ref<HTMLDivElement | null>(null);
const experienceDeckRef = ref<HTMLDivElement | null>(null);
const sigOriginRef = ref<HTMLDivElement | null>(null);
const sigFloatRef = ref<HTMLDivElement | null>(null);
const navSlotRef = ref<HTMLDivElement | null>(null);

const replayKey = ref(0);
const isDocked = ref(false);
const isMobileScrolled = ref(false);
const isDarkHeader = ref(false);
const activeSection = ref<SectionId>("hero");
const activeWorkStep = ref(0);
const workProgress = ref(0);
const flourishOpacity = ref(1);

let workTrigger: ScrollTrigger | null = null;
let workMm: gsap.MatchMedia | null = null;

const openProject = (slug: string, event?: MouseEvent) => {
  if ((event?.target as HTMLElement | null)?.closest("a")) return;
  window.location.href = `/project/${slug}`;
};

const scrollToWorkStep = (idx: number) => {
  if (!workTrigger) return;
  const maxStep = Math.max(1, enPreviews.length - 1);
  const ratio = Math.max(0, Math.min(1, idx / maxStep));
  const targetY = workTrigger.start + (workTrigger.end - workTrigger.start) * ratio;
  window.scrollTo({ top: targetY, behavior: "smooth" });
};

const updateMobileScroll = () => {
  isMobileScrolled.value = window.scrollY > 12;
};

let ctx: gsap.Context | null = null;

const navInkColor = computed(() => (isDarkHeader.value && isDocked.value ? "#ffffff" : "#151c28"));
const navUnderlineColor = computed(() => (isDarkHeader.value && isDocked.value ? "#81bdd8" : "#263c70"));

const replay = () => {
  replayKey.value += 1;
};

const lastSentLetter = ref<PaperPlaneData | null>(null);
const handlePaperSubmit = (payload: PaperPlaneData) => {
  lastSentLetter.value = payload;
};

const scrollToSection = (id: SectionId) => {
  const target = document.getElementById(`testing-${id}`);
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth" });
};

const handleDockedClick = () => {
  if (!isDocked.value) return;
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const computeMetrics = () => {
  const origin = sigOriginRef.value;
  const slot = navSlotRef.value;
  if (!origin || !slot) {
    return { startX: 16, startY: 220, endX: 16, endY: 16, startW: 560, endScale: 0.25 };
  }

  const oRect = origin.getBoundingClientRect();
  const sRect = slot.getBoundingClientRect();
  const startW = Math.max(200, oRect.width);
  const startH = oRect.height || startW * (142 / 495);
  const endScale = Math.min(sRect.width / startW, sRect.height / startH);

  return {
    startX: oRect.left,
    // Add scrollY so page-top coordinate stays invariant when ScrollTrigger refreshes mid-scroll
    startY: oRect.top + window.scrollY,
    endX: sRect.left,
    endY: sRect.top + (sRect.height - startH * endScale) / 2,
    startW,
    endScale,
  };
};

onMounted(() => {
  const floatEl = sigFloatRef.value;
  const heroEl = heroRef.value;
  if (!floatEl || !heroEl) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  ctx = gsap.context(() => {
    const m = computeMetrics();
    gsap.set(floatEl, {
      width: m.startW,
      x: m.startX,
      y: m.startY,
      scale: 1,
      opacity: 1,
    });

    const syncDockState = (progress: number) => {
      isDocked.value = progress > 0.78;
      flourishOpacity.value = 1 - Math.min(1, Math.max(0, (progress - 0.12) / 0.45));
    };

    const dockEnd = () => Math.min(340, Math.max(220, Math.round(heroEl.offsetHeight * 0.38)));

    gsap.fromTo(
      floatEl,
      {
        width: () => computeMetrics().startW,
        x: () => computeMetrics().startX,
        y: () => computeMetrics().startY,
        scale: 1,
      },
      {
        width: () => computeMetrics().startW,
        x: () => computeMetrics().endX,
        y: () => computeMetrics().endY,
        scale: () => computeMetrics().endScale,
        ease: "power2.out",
        scrollTrigger: {
          trigger: heroEl,
          start: "top top",
          end: () => `+=${dockEnd()}`,
          scrub: prefersReduced ? true : 0.3,
          invalidateOnRefresh: true,
          onRefresh: (self) => syncDockState(self.progress),
          onUpdate: (self) => syncDockState(self.progress),
        },
      },
    );

    if (heroSubRef.value) {
      gsap.to(heroSubRef.value, {
        opacity: 0,
        y: 24,
        ease: "power1.in",
        scrollTrigger: {
          trigger: heroEl,
          start: "top top",
          end: () => `+=${Math.round(dockEnd() * 0.75)}`,
          scrub: prefersReduced ? true : 0.25,
          invalidateOnRefresh: true,
        },
      });
    }

    if (aboutRef.value) {
      ScrollTrigger.create({
        trigger: aboutRef.value,
        start: "top 36px",
        end: "bottom 36px",
        onToggle: (self) => {
          isDarkHeader.value = self.isActive;
        },
      });
    }

    workMm = gsap.matchMedia();

    workMm.add("(min-width: 960px)", () => {
      const runway = workRunwayRef.value;
      const pinEl = workPinRef.value;
      const pDeck = projectDeckRef.value;
      const eDeck = experienceDeckRef.value;
      if (!runway || !pinEl || !pDeck || !eDeck) return;

      const pCards = Array.from(pDeck.querySelectorAll<HTMLElement>(".t-work-card"));
      const eCards = Array.from(eDeck.querySelectorAll<HTMLElement>(".t-work-card"));
      const totalSteps = Math.max(pCards.length, eCards.length) - 1;

      const applyDepthPose = (cards: HTMLElement[], stepFloat: number, isLeft: boolean) => {
        cards.forEach((card, i) => {
          const d = stepFloat - i;
          const absD = Math.abs(d);
          const isCurrent = absD < 0.42;

          let yPct = 0;
          let z = 0;
          let rotX = 0;
          let rotY = 0;
          let xPx = 0;
          let scale = 1;
          let opacity = 1;

          if (d < 0) {
            // Upcoming card rising smoothly from foreground angle
            const k = -d;
            yPct = Math.min(130, k * 96);
            z = -Math.min(180, k * 110);
            rotX = Math.min(18, k * 13);
            rotY = (isLeft ? 1 : -1) * Math.min(10, k * 6);
            xPx = (isLeft ? -1 : 1) * Math.min(36, k * 24);
            scale = Math.max(0.84, 1 - k * 0.08);
            opacity = Math.max(0, Math.min(1, 1 - Math.max(0, k - 0.1) * 1.35));
          } else if (d > 0) {
            // Completed card peeling gently back into 3D depth
            yPct = -Math.min(48, d * 26);
            z = -Math.min(260, d * 175);
            rotX = Math.min(16, d * 10);
            rotY = (isLeft ? -1 : 1) * Math.min(8, d * 5);
            xPx = (isLeft ? -1 : 1) * Math.min(26, d * 16);
            scale = Math.max(0.78, 1 - d * 0.1);
            opacity = Math.max(0, Math.min(1, 1 - d * 1.45));
          }

          gsap.set(card, {
            x: xPx,
            yPercent: yPct,
            z: isCurrent ? Math.max(4, z) : z,
            rotateX: rotX,
            rotateY: rotY,
            scale,
            opacity,
            visibility: opacity > 0.02 ? "visible" : "hidden",
            zIndex: Math.round(30 - absD * 10),
            pointerEvents: isCurrent ? "auto" : "none",
          });
        });
      };

      const renderProgress = (progress: number) => {
        workProgress.value = progress;
        const stepFloat = progress * totalSteps;
        activeWorkStep.value = Math.round(stepFloat);
        applyDepthPose(pCards, stepFloat, true);
        applyDepthPose(eCards, stepFloat, false);
      };

      renderProgress(0);

      workTrigger = ScrollTrigger.create({
        trigger: runway,
        pin: pinEl,
        start: "top top",
        end: "bottom bottom",
        scrub: prefersReduced ? true : 0.45,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => renderProgress(self.progress),
        onRefresh: (self) => renderProgress(self.progress),
      });

      return () => {
        workTrigger?.kill();
        workTrigger = null;
      };
    });

    workMm.add("(max-width: 959px)", () => {
      if (prefersReduced) return;
      const cards = Array.from(workPinRef.value?.querySelectorAll<HTMLElement>(".t-work-card") ?? []);
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 34, rotateX: -10, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 88%",
              once: true,
            },
          },
        );
      });
    });

    (["hero", "about", "projects", "contact"] as const).forEach((section) => {
      const el = document.getElementById(`testing-${section}`);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: "top center",
        end: "bottom center",
        onEnter: () => (activeSection.value = section),
        onEnterBack: () => (activeSection.value = section),
      });
    });
  }, pageRef.value ?? undefined);

  window.addEventListener("scroll", updateMobileScroll, { passive: true });
  updateMobileScroll();
});

onBeforeUnmount(() => {
  workMm?.revert();
  workMm = null;
  ctx?.revert();
  window.removeEventListener("scroll", updateMobileScroll);
});
</script>

<template>
  <div ref="pageRef" class="testing-root">
    <!-- Fixed Header mirroring main site Header + HeaderHome geometry -->
    <header
      :class="[
        't-header',
        { 't-header-dark': isDarkHeader && isDocked, 't-header-glass': isMobileScrolled || isDocked },
      ]"
    >
      <div class="t-header-inner">
        <div class="t-header-left">
          <div ref="navSlotRef" class="t-nav-slot" aria-hidden="true"></div>
        </div>

        <nav class="t-nav-pill" aria-label="Testing sections">
          <button
            v-for="item in ([
              { id: 'about', label: 'About' },
              { id: 'projects', label: 'Work' },
              { id: 'contact', label: 'Contact' },
            ] as const)"
            :key="item.id"
            type="button"
            :class="['t-nav-link', { 't-nav-link-active': activeSection === item.id }]"
            @click="scrollToSection(item.id)"
          >
            {{ item.label }}
          </button>
        </nav>

        <div class="t-header-right">
          <button type="button" class="t-btn t-btn-desktop" @click="scrollToSection('contact')">
            Contact Test
          </button>
          <button type="button" class="t-btn t-btn-primary" @click="replay">
            Replay
          </button>
          <a class="t-btn" href="/">
            Main Site
          </a>
        </div>
      </div>
    </header>

    <!-- Floating Signature Wrapper: animates smoothly from Hero anchor to top-left Navbar slot -->
    <div
      ref="sigFloatRef"
      :class="['t-sig-float', { 't-sig-float-docked': isDocked }]"
      :role="isDocked ? 'button' : undefined"
      :tabindex="isDocked ? 0 : undefined"
      :aria-label="isDocked ? 'Scroll back to top' : undefined"
      @click="handleDockedClick"
      @keydown.enter="handleDockedClick"
    >
      <YeshwanthSignature
        :key="replayKey"
        :ink-color="navInkColor"
        :underline-color="navUnderlineColor"
        :flourish-opacity="flourishOpacity"
      />
    </div>

    <!-- Section 1: Hero -->
    <section id="testing-hero" ref="heroRef" class="t-section t-hero">
      <div class="t-hero-inner">
        <div ref="sigOriginRef" class="t-sig-origin" aria-hidden="true"></div>
        <div ref="heroSubRef" class="t-hero-sub">
          <p class="t-hero-hint">
            Scroll down to watch <strong>Yeshwanth</strong> dock smoothly into the top-left navbar corner (tested over light &amp; dark sections).
          </p>
        </div>
      </div>
    </section>

    <!-- Section 2: Mock Dark About (verifies navbar white contrast over dark background) -->
    <section id="testing-about" ref="aboutRef" class="t-section t-about">
      <div class="t-section-box">
        <span class="t-kicker">01 · ABOUT TRANSITION CHECK</span>
        <h2>Dark Section Header Adaptation</h2>
        <p>
          When scrolled into dark sections like <code>#about</code>, the docked wordmark in the top-left navbar corner smoothly transitions to white without overlapping the center nav pill or mobile action buttons.
        </p>
      </div>
    </section>

    <!-- Section 3: Pinned 3D Depth Showcase (Projects + Experience) -->
    <section id="testing-projects" ref="workRunwayRef" class="t-work-runway">
      <div ref="workPinRef" class="t-work-pin">
        <div class="t-work-container">
          <!-- Static top heading row (always pinned while cards transition beneath) -->
          <div class="t-work-headers">
            <div class="t-work-col-head-bar">
              <h2 class="t-work-col-title">Projects</h2>
              <span class="t-work-col-count">{{ String(enPreviews.length).padStart(2, "0") }}</span>
            </div>

            <div class="t-work-step-pill" aria-hidden="true">
              {{ String(activeWorkStep + 1).padStart(2, "0") }} / {{ String(enPreviews.length).padStart(2, "0") }}
            </div>

            <div class="t-work-col-head-bar t-work-col-head-exp">
              <h2 class="t-work-col-title">Experience</h2>
              <span class="t-work-col-count">{{ String(experiences.length).padStart(2, "0") }}</span>
            </div>
          </div>

          <div class="t-work-stage">
            <!-- Left Deck: Projects -->
            <div class="t-work-col">
              <div class="t-work-mobile-head">
                <div class="t-work-col-head-bar">
                  <h2 class="t-work-col-title">Projects</h2>
                  <span class="t-work-col-count">{{ String(enPreviews.length).padStart(2, "0") }}</span>
                </div>
              </div>

              <div ref="projectDeckRef" class="t-work-deck">
                <article
                  v-for="(project, index) in enPreviews"
                  :key="project.slug"
                  class="t-work-card t-work-card-project cursor-target"
                  data-cursor-target
                  data-cursor-label="Open Project →"
                  :data-cursor-tone="index >= 2 ? 'dark' : undefined"
                  data-sound="click"
                  :style="{
                    backgroundColor: getCardPalette(index).bg,
                    borderColor: getCardPalette(index).border,
                    color: getCardPalette(index).text,
                    '--card-muted': getCardPalette(index).muted,
                    '--card-pill-bg': getCardPalette(index).pillBg,
                    '--card-pill-text': getCardPalette(index).pillText,
                  }"
                  @click="openProject(project.slug, $event)"
                >
                  <div class="t-work-card-head">
                    <span class="t-work-card-index">{{ String(index + 1).padStart(2, "0") }}</span>
                    <h3 class="t-work-card-title">{{ project.title }}</h3>
                  </div>

                  <p class="t-work-card-desc">{{ project.description }}</p>

                  <div class="t-work-card-foot">
                    <a :href="`/project/${project.slug}`" class="t-work-card-cta">
                      View project →
                    </a>
                  </div>
                </article>
              </div>
            </div>

            <!-- Center Interactive Depth Rail (desktop only) -->
            <div class="t-work-rail" aria-label="Showcase steps">
              <div class="t-work-rail-track">
                <div
                  class="t-work-rail-fill"
                  :style="{ transform: `scaleY(${Math.max(0.06, workProgress)})` }"
                ></div>
              </div>
              <button
                v-for="(project, idx) in enPreviews"
                :key="project.slug"
                type="button"
                class="t-work-rail-dot"
                :class="{ 't-work-rail-dot-active': activeWorkStep === idx }"
                :aria-label="`Jump to item ${idx + 1}`"
                @click="scrollToWorkStep(idx)"
              >
                {{ String(idx + 1).padStart(2, "0") }}
              </button>
            </div>

            <!-- Right Deck: Experience -->
            <div class="t-work-col">
              <div class="t-work-mobile-head">
                <div class="t-work-col-head-bar">
                  <h2 class="t-work-col-title">Experience</h2>
                  <span class="t-work-col-count">{{ String(experiences.length).padStart(2, "0") }}</span>
                </div>
              </div>

              <div ref="experienceDeckRef" class="t-work-deck">
                <article
                  v-for="(exp, index) in experiences"
                  :key="exp.id"
                  class="t-work-card"
                  :data-cursor-tone="(index + 2) % 4 >= 2 ? 'dark' : undefined"
                  :style="{
                    backgroundColor: getCardPalette(index, 2).bg,
                    borderColor: getCardPalette(index, 2).border,
                    color: getCardPalette(index, 2).text,
                    '--card-muted': getCardPalette(index, 2).muted,
                    '--card-pill-bg': getCardPalette(index, 2).pillBg,
                    '--card-pill-text': getCardPalette(index, 2).pillText,
                  }"
                >
                  <div class="t-work-card-head">
                    <span class="t-work-card-index">{{ String(index + 1).padStart(2, "0") }}</span>
                    <div class="t-work-card-meta">
                      <h3 class="t-work-card-title">{{ exp.role }}</h3>
                      <p class="t-work-card-org">{{ exp.organization }} · {{ exp.period }}</p>
                    </div>
                  </div>

                  <p class="t-work-card-desc">{{ exp.summary }}</p>

                  <div class="t-work-card-foot">
                    <span class="t-work-card-badge">{{ exp.highlight }}</span>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 4: Paper Plane Contact Test -->
    <section id="testing-contact" class="t-section t-contact">
      <div class="t-contact-layout">
        <div class="t-contact-left">
          <h2 class="t-contact-heading">Let's talk</h2>
          <PaperPlane to="Yeshwanth" @submit="handlePaperSubmit" />
        </div>
        <div class="t-section-box t-section-box-light t-contact-preview-note">
          <span class="t-kicker">03 · PAPER PLANE TEST (/testing)</span>
          <h2>Left-Half Contact Layout Preview</h2>
          <p>
            Matched to your site palette (<code>#d4dde6</code> / <code>#c6d2df</code> / <code>#263c70</code> navy) and typography (<code>Dancing Script</code>, <code>Urbanist</code>, <code>ProFontWindows</code>). Write a message, fill in an email, and click <strong>Fold &amp; send</strong> to test the 3D origami plane flight.
          </p>
          <p v-if="lastSentLetter" class="t-contact-log">
            <strong>Last payload captured:</strong> {{ lastSentLetter.name || "Anonymous" }} ({{ lastSentLetter.email }})
          </p>
        </div>
      </div>
    </section>

    <Cursor v-if="!isTouch" />
  </div>
</template>

<style scoped lang="scss">
.testing-root {
  width: 100%;
  overflow-x: clip;
  background-color: var(--color-beige-400);
  color: var(--color-text-400);
}

/* Header matching Header.vue geometry */
.t-header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: var(--height-header);
  z-index: var(--z-index-header);
  display: flex;
  justify-content: center;
  pointer-events: none;
  transition: background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;

  @media (max-width: 1023px) {
    border-bottom: 1px solid transparent;

    &-glass {
      background-color: rgba(212, 221, 230, 0.74);
      backdrop-filter: blur(16px) saturate(160%);
      -webkit-backdrop-filter: blur(16px) saturate(160%);
      border-bottom-color: rgba(21, 28, 40, 0.12);
      box-shadow: 0 8px 24px -12px rgba(21, 28, 40, 0.16);
    }

    &-dark.t-header-glass {
      background-color: rgba(7, 30, 76, 0.72);
      border-bottom-color: rgba(129, 189, 216, 0.22);
      box-shadow: 0 8px 24px -12px rgba(0, 0, 0, 0.45);
    }
  }
}

.t-header-inner {
  position: relative;
  width: var(--breakpoint-xxxl);
  max-width: 100%;
  height: 100%;
  padding: 0 var(--space-outer);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.t-header-left {
  display: flex;
  align-items: center;
}

.t-nav-slot {
  width: 112px;
  height: 32px;

  @include mixins.mq("md") {
    width: 146px;
    height: 42px;
  }
}

.t-nav-pill {
  display: none;
  pointer-events: auto;
  background-color: var(--color-beige-500);
  border-radius: 999px;
  padding: 3px;
  gap: 2px;
  transition: background-color 0.2s ease, color 0.2s ease;

  @include mixins.mq("lg") {
    display: flex;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
  }

  .t-header-dark & {
    background-color: var(--color-dark-blue-500);
    color: var(--color-white-400);
  }
}

.t-nav-link {
  cursor: pointer;
  border: none;
  background: transparent;
  color: inherit;
  font-family: inherit;
  font-size: var(--font-size-xl);
  font-weight: 700;
  letter-spacing: 0.02em;
  padding: 6px 20px;
  border-radius: 999px;
  transition: background-color 0.2s ease, color 0.2s ease;

  &-active {
    background-color: #263c70;
    color: #ffffff;

    .t-header-dark & {
      background-color: var(--color-cyan-500);
    }
  }
}

.t-header-right {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.t-btn {
  cursor: pointer;
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-decoration: none;
  padding: 7px 14px;
  border-radius: 999px;
  background-color: var(--color-beige-500);
  color: var(--color-text-400);
  border: 1px solid var(--color-beige-700);
  transition: background-color 0.2s ease, color 0.2s ease;

  @include mixins.mq("sm") {
    font-size: 16px;
    padding: 7px 16px;
  }

  &:hover {
    background-color: var(--color-text-400);
    color: #ffffff;
  }

  &-desktop {
    display: none;

    @include mixins.mq("sm") {
      display: inline-flex;
    }
  }

  &-primary {
    background-color: #263c70;
    border-color: #263c70;
    color: #ffffff;

    .t-header-dark & {
      background-color: #ffffff;
      border-color: #ffffff;
      color: #263c70;
    }
  }
}

/* Floating signature wrapper */
.t-sig-float {
  position: fixed;
  top: 0;
  left: 0;
  transform-origin: top left;
  z-index: calc(var(--z-index-header) + 1);
  pointer-events: none;
  will-change: transform;
  opacity: 0;

  &-docked {
    pointer-events: auto;
    cursor: pointer;
  }
}

/* Sections */
.t-section {
  width: 100%;
  min-height: 100svh;
  padding: var(--space-outer);
  display: flex;
  align-items: center;
}

.t-hero {
  background-color: var(--color-beige-400);
}

.t-hero-inner {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-md);

  @include mixins.mq("md") {
    padding-left: 6%;
  }
}

.t-sig-origin {
  width: min(100%, 245px);
  aspect-ratio: 495 / 142;
  visibility: hidden;

  @include mixins.mq("sm") {
    width: min(100%, 390px);
  }
}

.t-hero-sub {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-md);
}

.t-hero-hint {
  margin-top: var(--space-sm);
  max-width: 48ch;
  font-size: 15px;
  line-height: 1.55;
  color: var(--color-text-300);
}

.t-about {
  background: linear-gradient(180deg, #071e4c 0%, #021231 100%);
  color: var(--color-text-cyan-400);
}

.t-work-runway {
  width: 100%;
  background-color: var(--color-beige-400);

  @media (min-width: 960px) {
    height: 350svh;
    position: relative;
  }
}

.t-work-pin {
  width: 100%;
  padding: calc(var(--height-header) + 12px) var(--space-outer) var(--space-xxl);

  @media (min-width: 960px) {
    height: 100svh;
    padding: calc(var(--height-header) + 12px) var(--space-outer) 28px;
    display: flex;
    align-items: stretch;
  }
}

.t-work-container {
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.t-work-headers {
  display: none;

  @media (min-width: 960px) {
    position: relative;
    z-index: 40;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 84px minmax(0, 1fr);
    gap: clamp(16px, 2vw, 28px);
    align-items: center;
    flex-shrink: 0;
    background-color: var(--color-beige-400);
    padding-bottom: 8px;
  }
}

.t-work-mobile-head {
  position: sticky;
  top: 0;
  z-index: 30;
  padding: calc(var(--height-header) + 6px) 0 14px;
  background: linear-gradient(180deg, var(--color-beige-400) 84%, rgba(212, 221, 230, 0) 100%);

  @media (min-width: 960px) {
    display: none;
  }
}

.t-work-step-pill {
  text-align: center;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(226, 233, 240, 0.9);
  border: 1px solid var(--color-beige-700);
  font-family: var(--font-sans);
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text-400);
}

.t-work-col-head-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-radius: var(--radius-lg);
  background: var(--color-beige-500);
  border: 1px solid var(--color-beige-700);
  box-shadow: 0 8px 20px -12px rgba(21, 28, 40, 0.2);
}

.t-work-col-title {
  margin: 0;
  font-family: var(--font-sans);
  font-size: clamp(28px, 3vw, 38px);
  font-weight: 700;
  line-height: 1.05;
  color: var(--color-text-400);
}

.t-work-col-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background-color: #263c70;
  color: #ffffff;
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 700;
}

.t-work-stage {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-xxl);
  flex: 1;
  min-height: 0;

  @media (min-width: 960px) {
    grid-template-columns: minmax(0, 1fr) 84px minmax(0, 1fr);
    gap: clamp(16px, 2vw, 28px);
    align-items: center;
  }
}

.t-work-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
}

.t-work-deck {
  display: flex;
  flex-direction: column;
  gap: 20px;

  @media (min-width: 960px) {
    position: relative;
    height: min(460px, 60svh);
    perspective: 1400px;
    transform-style: preserve-3d;
    pointer-events: none;
  }
}

.t-work-card {
  position: relative;
  width: 100%;
  min-height: clamp(290px, 40svh, 355px);
  border-radius: var(--radius-xl);
  border: 1px solid;
  padding: clamp(22px, 2.5vw, 32px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  transform-origin: center center;
  box-shadow: 0 22px 48px -20px rgba(21, 28, 40, 0.28);
  will-change: transform, opacity;

  @media (min-width: 960px) {
    position: absolute;
    inset: 0;
    min-height: 0;
    height: 100%;
  }

  &-project {
    cursor: pointer;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &:hover {
      box-shadow: 0 28px 58px -18px rgba(38, 60, 112, 0.36);
    }
  }
}

.t-work-rail {
  display: none;

  @media (min-width: 960px) {
    position: relative;
    height: min(320px, 44svh);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
  }
}

.t-work-rail-track {
  position: absolute;
  top: 16px;
  bottom: 16px;
  left: 50%;
  width: 2px;
  transform: translateX(-50%);
  background: rgba(38, 60, 112, 0.18);
  border-radius: 999px;
  overflow: hidden;
}

.t-work-rail-fill {
  width: 100%;
  height: 100%;
  background: #263c70;
  transform-origin: top center;
}

.t-work-rail-dot {
  position: relative;
  z-index: 2;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1.5px solid var(--color-beige-700);
  background: var(--color-beige-500);
  color: var(--color-text-300);
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;

  &-active {
    background: #263c70;
    border-color: #263c70;
    color: #ffffff;
    transform: scale(1.12);
    box-shadow: 0 8px 18px -6px rgba(38, 60, 112, 0.5);
  }
}

.t-work-card-head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid color-mix(in srgb, currentColor 20%, transparent);
}

.t-work-card-index {
  font-size: 18px;
  font-weight: 700;
  color: var(--card-muted);
  flex-shrink: 0;
}

.t-work-card-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.t-work-card-title {
  margin: 0;
  font-size: clamp(22px, 2.2vw, 28px);
  font-weight: 700;
  line-height: 1.15;
}

.t-work-card-org {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--card-muted);
}

.t-work-card-desc {
  margin: 0;
  font-size: clamp(17px, 1.4vw, 20px);
  line-height: 1.45;
  color: var(--card-muted);
}

.t-work-card-foot {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding-top: 4px;
}

.t-work-card-cta,
.t-work-card-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  border-radius: 999px;
  background-color: var(--card-pill-bg);
  color: var(--card-pill-text);
  font-family: var(--font-sans);
  font-size: 16px;
  font-weight: 700;
  text-decoration: none;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.t-work-card-cta:hover {
  opacity: 0.9;
  transform: translateX(2px);
}

.t-contact {
  background-color: var(--color-beige-600);
  padding-top: calc(var(--height-header) + var(--space-lg));
  padding-bottom: var(--space-xxl);
}

.t-contact-layout {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-xl);
  align-items: center;

  @include mixins.mq("lg") {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: var(--space-xxl);
  }
}

.t-contact-left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-md);
}

.t-contact-heading {
  margin: 0;
  font-family: var(--font-sans);
  font-weight: 800;
  letter-spacing: -0.02em;
  font-size: var(--font-size-title-md);
  line-height: 1.15;
  color: var(--color-text-400);

  @include mixins.mq("xl") {
    font-size: var(--font-size-title-lg);
  }
}

.t-contact-log {
  font-size: 14px;
  color: #263c70;
}

.t-section-box {
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  padding: var(--space-xl);
  border-radius: var(--radius-xl);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(129, 189, 216, 0.25);
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);

  h2 {
    font-family: var(--font-sans);
    font-weight: 800;
    font-size: var(--font-size-title-md);
    margin: 0;
  }

  p {
    font-size: 16px;
    line-height: 1.6;
    margin: 0;
  }

  code {
    font-family: ui-monospace, monospace;
    padding: 2px 6px;
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.12);
  }

  &-light {
    background-color: var(--color-beige-500);
    border-color: var(--color-beige-700);
    color: var(--color-text-400);

    code {
      background: var(--color-beige-400);
    }
  }
}

.t-kicker {
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  opacity: 0.8;
}
</style>
