<script setup lang="ts">
import { ref } from 'vue';
import StatsGrid from "./StatsGrid.vue";
import Timeline from "./Timeline.vue";
import SkillsTimeline from "./SkillsTimeline.vue";

const pageRef = ref<HTMLElement | null>(null);

const certifications = [
  {
    title: "IBM Data Science Professional Certificate",
    issuer: "Coursera",
  },
  {
    title: "IBM Retrieval-Augmented Generation (RAG) and Agentic AI Professional Certificate",
    issuer: "Coursera",
  },
  {
    title: "Introduction to Software Engineering",
    issuer: "Coursera",
  },
] as const;
</script>

<template>
  <div class="resume-page" ref="pageRef">
    <div class="resume-container">
      <StatsGrid />

      <div class="resume-download-section">
        <div class="resume-download-content">
          <h2 class="resume-download-title">Download my professional blueprint</h2>
          <p class="resume-download-subtitle">A single-page overview of my experience, education, certifications, and technical skills.</p>
        </div>
        <a href="/Yeshwanth_Resume.pdf" download="Yeshwanth_Resume.pdf" class="resume-download-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Download Resume
        </a>
      </div>

      <section class="resume-certs" aria-label="Certifications">
        <h2 class="resume-certs-title">Certifications</h2>
        <div class="resume-certs-grid">
          <div v-for="cert in certifications" :key="cert.title" class="resume-cert-card">
            <p class="resume-cert-name">{{ cert.title }}</p>
            <span class="resume-cert-issuer">{{ cert.issuer }}</span>
          </div>
        </div>
      </section>

      <SkillsTimeline />
      <Timeline />
    </div>
  </div>
</template>

<style scoped lang="scss">
.resume-page {
  width: 100%;
  color: #fff;
}

.resume-container {
  width: var(--breakpoint-xxxl);
  max-width: 100%;
  margin: 0 auto;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-xl);
}

.resume-download-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  align-items: center;
  justify-content: space-between;
  background-color: #1a1a1a;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: var(--space-md) var(--space-lg);

  @include mixins.mq("md") {
    flex-direction: row;
  }
}

.resume-download-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.resume-download-title {
  font-family: "ProFontWindows", sans-serif;
  font-weight: 700;
  font-size: 20px;
  margin: 0;
  color: #fff;
}

.resume-download-subtitle {
  font-size: 14px;
  color: #aaa;
  margin: 0;
}

.resume-download-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: "ProFontWindows", sans-serif;
  font-weight: 700;
  font-size: 14px;
  text-transform: uppercase;
  text-decoration: none;
  padding: 12px 24px;
  border-radius: 30px;
  background-color: var(--color-beige-600);
  color: var(--color-background-400);
  transition: opacity 0.3s;
  white-space: nowrap;

  &:hover {
    opacity: 0.8;
  }
}

.resume-certs {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);

  &-title {
    font-family: "Urbanist", sans-serif;
    font-weight: 900;
    font-size: var(--font-size-title-sm);
    color: #fff;
    margin: 0;
  }

  &-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-md);

    @include mixins.mq("md") {
      grid-template-columns: repeat(3, 1fr);
    }
  }
}

.resume-cert-card {
  background-color: #1a1a1a;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: var(--space-md);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-sm);
}

.resume-cert-name {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.45;
  color: #eee;
  margin: 0;
}

.resume-cert-issuer {
  font-family: "ProFontWindows", sans-serif;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-beige-600);
}
</style>
