<script setup lang="ts">
const education = [
  {
    id: 1,
    title: "B.Tech in Computer Science and Engineering",
    organization: "SRM University, Amaravati",
    date: "2024 – Present",
    description: "Specialization in AI & ML. Exploring deep learning, agentic AI, and scalable backend engineering.",
    score: "9.08 CGPA"
  },
  {
    id: 2,
    title: "Higher Secondary (CBSE)",
    organization: "Delhi Public School, Berhampur",
    date: "2022",
    description: "Completed higher secondary education with a focus on science and mathematics.",
    score: "74%"
  }
];

const experience = [
  {
    id: 1,
    title: "Simmy AI Developer",
    organization: "Simmy AI",
    date: "Jan 2026 – Present",
    description: "Contributing to a Dockerized Voice AI platform (Python & FastAPI) with LightRAG-based RAG, LiveKit real-time audio, Testing agents, production-ready integrations on AWS."
  },
  {
    id: 2,
    title: "Agent Builder (SIH)",
    organization: "Smart India Hackathon",
    date: "Oct 2025",
    description: "Qualified among 500+ teams for an AR-based cultural heritage preservation solution. Developed an AI-driven query-response system using a domain-specific RAG pipeline."
  },
  {
    id: 3,
    title: "Associate",
    organization: "Next Tech Lab",
    date: "Mar 2025 – Present",
    description: "Engaged in peer-to-peer learning, built ML/AI projects. Focus areas: Deep Learning, Retrieval-Augmented Generation (RAG), Artificial Intelligence."
  },
  {
    id: 4,
    title: "Front-End Designer",
    organization: "MSC Hack, Amaravati",
    date: "Jan 2025",
    description: "Participated in an inter-college hackathon, contributed front-end components and secured 4th place."
  }
];
</script>

<template>
  <div class="timeline-container">
    
    <!-- Education Section -->
    <div class="timeline-section">
      <div class="section-header">
        <div class="icon-circle">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
          </svg>
        </div>
        <h2>Education</h2>
      </div>

      <div class="timeline">
        <div class="timeline-line"></div>
        
        <div v-for="(item, i) in education" :key="'edu-'+i" class="timeline-item" :class="i % 2 === 0 ? 'right' : 'left'">
          <div class="timeline-dot">
            <div class="dot-inner"></div>
          </div>
          <div class="timeline-content">
            <div class="content-header">
              <h3 class="title">{{ item.title }}</h3>
              <span v-if="item.grade" class="grade">{{ item.grade }}</span>
            </div>
            <p class="date">{{ item.date }}</p>
            <p class="description">{{ item.description }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Experience Section -->
    <div class="timeline-section">
      <div class="section-header">
        <div class="icon-circle">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
          </svg>
        </div>
        <h2>Experience</h2>
      </div>

      <div class="timeline">
        <div class="timeline-line"></div>
        
        <div v-for="(item, i) in experience" :key="'exp-'+i" class="timeline-item" :class="i % 2 === 0 ? 'right' : 'left'">
          <div class="timeline-dot">
            <div class="dot-inner"></div>
          </div>
          <div class="timeline-content">
            <h3 class="title">{{ item.title }}</h3>
            <p class="date">{{ item.date }}</p>
            <p class="description">{{ item.description }}</p>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped lang="scss">
.timeline-container {
  display: flex;
  flex-direction: column;
  gap: 80px;
  padding-top: var(--space-xl);
}

.timeline-section {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.section-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-bottom: 40px;

  .icon-circle {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background-color: #1a1a1a;
    border: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-beige-600);
  }

  h2 {
    font-family: "ProFontWindows", sans-serif;
    font-size: 32px;
    color: #fff;
    margin: 0;
  }
}

.timeline {
  position: relative;
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 40px;

  /* The center vertical line */
  .timeline-line {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 20px; /* Mobile left-aligned */
    width: 2px;
    background-color: rgba(255, 255, 255, 0.1);

    @include mixins.mq("md") {
      left: 50%;
      transform: translateX(-50%);
    }
  }
}

.timeline-item {
  position: relative;
  display: flex;
  width: 100%;
  
  @include mixins.mq("md") {
    justify-content: flex-end;
    
    &.left {
      justify-content: flex-start;
    }
  }
}

.timeline-dot {
  position: absolute;
  left: 20px;
  top: 24px;
  transform: translate(-50%, -50%);
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: #1a1a1a;
  border: 2px solid var(--color-beige-600);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;

  .dot-inner {
    width: 6px;
    height: 6px;
    background-color: var(--color-beige-600);
    border-radius: 50%;
  }

  @include mixins.mq("md") {
    left: 50%;
  }
}

.timeline-content {
  background-color: #1a1a1a;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 24px;
  width: calc(100% - 60px);
  margin-left: 60px;
  position: relative;
  transition: transform 0.3s, box-shadow 0.3s;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  }

  @include mixins.mq("md") {
    width: calc(50% - 40px);
    margin-left: 0;

    /* Draw horizontal line connector to center */
    &::before {
      content: '';
      position: absolute;
      top: 24px;
      width: 40px;
      height: 2px;
      background-color: rgba(255, 255, 255, 0.1);
    }
  }
}

/* Connectors for desktop */
.timeline-item.right .timeline-content {
  @include mixins.mq("md") {
    &::before {
      left: -40px;
    }
  }
}

.timeline-item.left .timeline-content {
  @include mixins.mq("md") {
    &::before {
      right: -40px;
    }
  }
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 8px;
}

.title {
  font-family: "ProFontWindows", sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  margin: 0;
}

.grade {
  font-size: 11px;
  color: #ddd;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 4px 8px;
  border-radius: 12px;
  white-space: nowrap;
}

.date {
  font-size: 12px;
  color: var(--color-beige-600);
  margin: 0 0 16px 0;
  font-weight: 600;
}

.description {
  font-size: 14px;
  color: #aaa;
  line-height: 1.6;
  margin: 0;
}
</style>
