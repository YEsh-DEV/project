<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import YeshwanthSignature from "../../components/YeshwanthSignature.vue";
import SkyToggle from "./components/SkyToggle.vue";
import ResumeCursor from "./components/ResumeCursor.vue";
import SkillsArrows from "./components/SkillsArrows.vue";
import {
  ACHIEVEMENTS_AND_CERTIFICATIONS,
  JOURNEY_ENTRIES,
  PROFILE,
  SELECTED_WORK,
  SKILL_GROUPS,
} from "./data/resumeData";

gsap.registerPlugin(ScrollTrigger);

const rootRef = ref<HTMLElement | null>(null);
const journeyWrapRef = ref<HTMLElement | null>(null);
const journeyFillRef = ref<HTMLElement | null>(null);
const workListRef = ref<HTMLElement | null>(null);
const floodRef = ref<HTMLElement | null>(null);

const isScrolled = ref(false);
const theme = ref<"light" | "dark">("light");
const isFlooding = ref(false);
const floodTargetColor = ref("#121212");

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;
let gsapCtx: gsap.Context | null = null;
let floodTween: gsap.core.Tween | null = null;
let jsonLdScript: HTMLScriptElement | null = null;
let canonicalEl: HTMLLinkElement | null = null;

const signatureInk = computed(() => (theme.value === "dark" ? "#F4F0E6" : "#141414"));
const signatureUnderline = computed(() => (theme.value === "dark" ? "#FF5A36" : "#FF5A36"));

const commitTheme = (next: "light" | "dark") => {
  theme.value = next;
  const docEl = document.documentElement;
  docEl.classList.add("resume-root");
  docEl.setAttribute("data-resume-theme", next);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", next === "dark" ? "#121212" : "#F4F0E6");
  }

  try {
    localStorage.setItem("resume-theme", next);
  } catch {
    // ignore storage errors
  }
};

const handleThemeToggle = () => {
  const next = theme.value === "light" ? "dark" : "light";
  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  if (prefersReduced) {
    commitTheme(next);
    return;
  }

  floodTween?.kill();
  floodTargetColor.value = next === "dark" ? "#121212" : "#F4F0E6";
  isFlooding.value = true;

  requestAnimationFrame(() => {
    const el = floodRef.value;
    if (!el) {
      commitTheme(next);
      isFlooding.value = false;
      return;
    }

    gsap.set(el, { yPercent: 108, opacity: 1 });
    floodTween = gsap.to(el, {
      yPercent: -10,
      duration: 0.65,
      ease: "power3.inOut",
      onComplete: () => {
        commitTheme(next);
        gsap.to(el, {
          opacity: 0,
          duration: 0.22,
          ease: "power1.out",
          onComplete: () => {
            isFlooding.value = false;
          },
        });
      },
    });
  });
};

const updateHeaderBorder = () => {
  const y = lenis?.scroll ?? window.scrollY;
  isScrolled.value = y > 12;
};

const scrollToTop = () => {
  if (lenis) {
    lenis.scrollTo(0);
  } else {
    window.scrollTo({ top: 0 });
  }
};

const setupSeoMetadata = () => {
  document.title = `${PROFILE.name} — Resume & Profile | SDE & AI Systems`;

  const description =
    "Backend, distributed systems & AI/ML engineer — PayCore double-entry settlement ledger, Narada incident investigator, Nexi voice RAG, and Palm Vein Pi 5 ONNX terminal.";
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", description);

  const canonicalUrl = `${window.location.origin}/resume`;
  canonicalEl = document.querySelector('link[rel="canonical"]');
  if (!canonicalEl) {
    canonicalEl = document.createElement("link");
    canonicalEl.rel = "canonical";
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.href = canonicalUrl;

  const existing = document.getElementById("resume-jsonld");
  existing?.remove();

  jsonLdScript = document.createElement("script");
  jsonLdScript.id = "resume-jsonld";
  jsonLdScript.type = "application/ld+json";
  jsonLdScript.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.name,
    jobTitle: "AI Systems & Backend Software Engineer",
    url: canonicalUrl,
    email: `mailto:${PROFILE.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Berhampur",
      addressCountry: "India",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "SRM University AP",
    },
    sameAs: [PROFILE.links.github, PROFILE.links.linkedin, PROFILE.links.leetcode],
  });
  document.head.appendChild(jsonLdScript);
};

onMounted(() => {
  const saved = (() => {
    try {
      return localStorage.getItem("resume-theme");
    } catch {
      return null;
    }
  })();
  commitTheme(saved === "dark" ? "dark" : "light");
  setupSeoMetadata();

  window.addEventListener("scroll", updateHeaderBorder, { passive: true });
  updateHeaderBorder();

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!prefersReduced) {
    lenis = new Lenis({ autoRaf: false });
    lenis.on("scroll", () => {
      ScrollTrigger.update();
      updateHeaderBorder();
    });
    tickerFn = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);
  }

  const root = rootRef.value;
  if (!root || prefersReduced) {
    return;
  }

  gsapCtx = gsap.context(() => {
    const headings = Array.from(root.querySelectorAll<HTMLElement>("[data-heading-reveal]"));
    headings.forEach((heading) => {
      gsap.from(heading, {
        yPercent: 100,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: {
          trigger: heading,
          start: "top 95%",
          once: true,
        },
      });
    });

    const revealBlocks = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    revealBlocks.forEach((block) => {
      gsap.from(block, {
        y: 24,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
        scrollTrigger: {
          trigger: block,
          start: "top 88%",
          once: true,
        },
      });
    });

    const workRows = Array.from(root.querySelectorAll<HTMLElement>("[data-work-row]"));
    if (workRows.length && workListRef.value) {
      gsap.from(workRows, {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: workListRef.value,
          start: "top 86%",
          once: true,
        },
      });
    }

    if (journeyWrapRef.value && journeyFillRef.value) {
      gsap.to(journeyFillRef.value, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: journeyWrapRef.value,
          start: "top 72%",
          end: "bottom 70%",
          scrub: true,
        },
      });
    }

    const journeyItems = Array.from(root.querySelectorAll<HTMLElement>("[data-journey-entry]"));
    journeyItems.forEach((item) => {
      gsap.from(item, {
        y: 24,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
        scrollTrigger: {
          trigger: item,
          start: "top 70%",
          once: true,
        },
      });
    });
  }, root);

  document.fonts?.ready.then(() => {
    ScrollTrigger.refresh();
  });
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", updateHeaderBorder);
  floodTween?.kill();

  if (tickerFn) {
    gsap.ticker.remove(tickerFn);
    tickerFn = null;
  }

  lenis?.destroy();
  lenis = null;

  gsapCtx?.revert();
  gsapCtx = null;

  jsonLdScript?.remove();
  jsonLdScript = null;
});
</script>

<template>
  <div ref="rootRef" id="top" class="nb-page">
    <a href="#main-content" class="nb-skip-link">Skip to main content</a>

    <!-- Rising liquid water-fill theme transition layer -->
    <div v-if="isFlooding" ref="floodRef" class="nb-theme-flood" aria-hidden="true">
      <svg
        class="nb-theme-flood-wave"
        viewBox="0 0 1440 96"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          :fill="floodTargetColor"
          d="M0,48 C240,92 480,4 720,44 C960,84 1200,8 1440,46 L1440,96 L0,96 Z"
        />
      </svg>
      <div class="nb-theme-flood-body" :style="{ backgroundColor: floodTargetColor }" />
    </div>

    <!-- Minimal Navbar: Cursive Signature Left + Back to Portfolio / Contact / Sky Toggle Right -->
    <header class="nb-navbar" :class="{ 'is-scrolled': isScrolled }">
      <div class="nb-shell nb-navbar-inner">
        <a
          href="#top"
          class="nb-signature-link"
          aria-label="Yeshwanth — scroll to top"
          @click.prevent="scrollToTop"
        >
          <YeshwanthSignature
            :show="true"
            :ink-color="signatureInk"
            :underline-color="signatureUnderline"
          />
        </a>

        <nav class="nb-navbar-actions" aria-label="Portfolio navigation">
          <a href="/" class="nb-nav-btn">Main Website</a>
          <a href="/?go=contact" class="nb-nav-btn nb-nav-btn--accent">Contact Me</a>
          <SkyToggle :theme="theme" @toggle="handleThemeToggle" />
        </nav>
      </div>
    </header>

    <main id="main-content" tabindex="-1">
      <!-- HERO -->
      <section class="nb-hero" aria-label="Introduction">
        <div class="nb-shell">
          <div class="nb-hero-meta">
            <span>{{ PROFILE.location }}</span>
            <span class="nb-hero-status">{{ PROFILE.availability }}</span>
          </div>

          <h1 class="nb-h1">{{ PROFILE.headline }}</h1>
          <p class="nb-role">{{ PROFILE.role }}</p>

          <div class="nb-hero-actions">
            <a :href="PROFILE.resumePath" :download="PROFILE.resumeDownloadName" class="nb-btn-primary">
              Download Resume
            </a>
            <a href="/?go=contact" class="nb-text-link">Message via Contact</a>

            <div class="nb-hero-text-links" aria-label="External profiles">
              <a :href="PROFILE.links.github" target="_blank" rel="noopener noreferrer" class="nb-text-link">GitHub</a>
              <a :href="PROFILE.links.linkedin" target="_blank" rel="noopener noreferrer" class="nb-text-link">LinkedIn</a>
              <a :href="PROFILE.links.leetcode" target="_blank" rel="noopener noreferrer" class="nb-text-link">LeetCode</a>
            </div>
          </div>
        </div>
      </section>

      <!-- 01 / ABOUT -->
      <section id="about" class="nb-section" aria-labelledby="heading-about">
        <div class="nb-shell nb-grid-row">
          <div class="nb-section-head">
            <span class="nb-section-label">01 / About</span>
            <div class="nb-section-heading-mask">
              <h2 id="heading-about" class="nb-h2" data-heading-reveal>Profile</h2>
            </div>
          </div>

          <div class="nb-section-content nb-about-grid" data-reveal>
            <p class="nb-prose">{{ PROFILE.aboutParagraph }}</p>

            <dl class="nb-facts" aria-label="Quick facts">
              <div v-for="fact in PROFILE.aboutFacts" :key="fact.label" class="nb-fact-item">
                <dt>{{ fact.label }}</dt>
                <dd>{{ fact.value }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <!-- 02 / SELECTED WORK -->
      <section id="work" class="nb-section" aria-labelledby="heading-work">
        <div class="nb-shell nb-grid-row">
          <div class="nb-section-head">
            <span class="nb-section-label">02 / Selected Work</span>
            <div class="nb-section-heading-mask">
              <h2 id="heading-work" class="nb-h2" data-heading-reveal>Systems Built</h2>
            </div>
          </div>

          <div ref="workListRef" class="nb-section-content nb-work-list">
            <article
              v-for="project in SELECTED_WORK"
              :key="project.index"
              class="nb-work-row"
              data-work-row
              data-project-cursor="true"
            >
              <div class="nb-work-header">
                <span class="nb-work-index">{{ project.index }}</span>
                <h3 class="nb-work-title">
                  <a :href="project.blogPath" class="nb-work-primary-link">
                    {{ project.title }}
                  </a>
                </h3>
              </div>
              <p class="nb-work-summary">{{ project.summary }}</p>
              <div class="nb-work-footer">
                <span class="nb-work-stack">{{ project.stack }}</span>
                <div class="nb-work-links">
                  <a
                    :href="project.githubUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="nb-text-link"
                    data-cursor-secondary="true"
                  >
                    GitHub
                  </a>
                  <a
                    v-if="project.liveUrl"
                    :href="project.liveUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="nb-text-link"
                    data-cursor-secondary="true"
                  >
                    Live Demo
                  </a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- 03 / SKILLS -->
      <section id="skills" class="nb-section" aria-labelledby="heading-skills">
        <div class="nb-shell nb-grid-row">
          <div class="nb-section-head">
            <span class="nb-section-label">03 / Skills</span>
            <div class="nb-section-heading-mask">
              <h2 id="heading-skills" class="nb-h2" data-heading-reveal>Stack &amp; Core CS</h2>
            </div>
          </div>

          <div class="nb-section-content">
            <SkillsArrows />

            <div class="nb-skill-directory" data-reveal>
              <div v-for="group in SKILL_GROUPS" :key="group.category" class="nb-skill-row">
                <span class="nb-skill-cat">{{ group.category }}</span>
                <p class="nb-skill-items">{{ group.items }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 04 / JOURNEY -->
      <section id="journey" class="nb-section" aria-labelledby="heading-journey">
        <div class="nb-shell nb-grid-row">
          <div class="nb-section-head">
            <span class="nb-section-label">04 / Journey</span>
            <div class="nb-section-heading-mask">
              <h2 id="heading-journey" class="nb-h2" data-heading-reveal>Experience &amp; Education</h2>
            </div>
          </div>

          <div ref="journeyWrapRef" class="nb-section-content nb-journey-wrap">
            <div class="nb-journey-track" aria-hidden="true">
              <div ref="journeyFillRef" class="nb-journey-fill"></div>
            </div>

            <ol class="nb-journey-list">
              <li
                v-for="entry in JOURNEY_ENTRIES"
                :key="`${entry.organization}-${entry.period}`"
                class="nb-journey-item"
                data-journey-entry
              >
                <div class="nb-journey-top">
                  <h3 class="nb-journey-role">{{ entry.role }}</h3>
                  <span class="nb-journey-period">{{ entry.period }}</span>
                </div>
                <p class="nb-journey-org">{{ entry.organization }} · {{ entry.location }}</p>
                <p class="nb-journey-bullet">{{ entry.bullet }}</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <!-- 05 / ACHIEVEMENTS & CERTIFICATIONS -->
      <section id="achievements" class="nb-section" aria-labelledby="heading-achievements">
        <div class="nb-shell nb-grid-row">
          <div class="nb-section-head">
            <span class="nb-section-label">05 / Recognition</span>
            <div class="nb-section-heading-mask">
              <h2 id="heading-achievements" class="nb-h2" data-heading-reveal>Achievements &amp; Certs</h2>
            </div>
          </div>

          <div class="nb-section-content" data-reveal>
            <ul class="nb-honors-list">
              <li v-for="item in ACHIEVEMENTS_AND_CERTIFICATIONS" :key="item.title" class="nb-honor-row">
                <span class="nb-honor-title">{{ item.title }}</span>
                <span class="nb-honor-meta">{{ item.meta }}</span>
              </li>
            </ul>

            <p class="nb-leetcode-line">
              <span>
                LeetCode: {{ PROFILE.leetcodeStats.solved }} / {{ PROFILE.leetcodeStats.total }} solved (Easy
                {{ PROFILE.leetcodeStats.easy }} · Medium {{ PROFILE.leetcodeStats.medium }} · Hard
                {{ PROFILE.leetcodeStats.hard }})
              </span>
              <a :href="PROFILE.links.leetcode" target="_blank" rel="noopener noreferrer" class="nb-text-link">
                LeetCode Profile
              </a>
            </p>
          </div>
        </div>
      </section>
    </main>

    <ResumeCursor />
  </div>
</template>
