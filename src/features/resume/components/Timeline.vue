<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface JourneyItem {
  id: number;
  title: string;
  organization: string;
  date: string;
  description: string;
  grade?: string;
}

const journey: JourneyItem[] = [
  {
    id: 1,
    title: "Voice Agent and Rag Developer",
    organization: "Simmy AI",
    date: "Jan 2026 - Mar 2026",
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
    organization: "MSC, Amaravati",
    date: "Jan 2025",
    description: "Participated in an inter-college hackathon, contributed front-end components and secured 4th place."
  },
  {
    id: 5,
    title: "B.Tech in Computer Science and Engineering",
    organization: "SRM University, Amaravati",
    date: "2024 – Present",
    description: "Specialization in AI & ML. Exploring deep learning, agentic AI, and scalable backend engineering."
  },
  {
    id: 6,
    title: "Higher Secondary (CBSE)",
    organization: "Delhi Public School, Berhampur",
    date: "2022 – 2024",
    description: "Completed higher secondary education with a focus on science and mathematics."
  },
  {
    id: 7,
    title: "Secondary School Education (ICSE)",
    organization: "De Paul School, Berhampur",
    date: "2022",
    description: "Completed secondary education under the ICSE board. Active in school leadership and served as the Vice Captain of the school."
  }
];

const containerRef = ref<HTMLElement | null>(null);
const svgPathRef = ref<SVGPathElement | null>(null);
const itemsRef = ref<HTMLElement[]>([]);

let ctx: gsap.Context | null = null;

onMounted(() => {
  if (!containerRef.value || !svgPathRef.value) return;

  ctx = gsap.context(() => {
    const path = svgPathRef.value!;
    const length = path.getTotalLength();
    
    gsap.set(path, {
      strokeDasharray: length,
      strokeDashoffset: length,
    });

    gsap.set(itemsRef.value, { opacity: 0, y: 50 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.value,
        start: "top 70%",
        end: "bottom 85%",
        scrub: 1,
      }
    });

    tl.to(path, {
      strokeDashoffset: 0,
      ease: "none",
    });

    itemsRef.value.forEach((item) => {
      gsap.to(item, {
        scrollTrigger: {
          trigger: item,
          start: "top 80%",
          end: "top 60%",
          scrub: false,
          toggleActions: "play none none reverse"
        },
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power2.out"
      });
    });
  }, containerRef.value);
});

onUnmounted(() => {
  ctx?.revert();
});
</script>

<template>
  <div class="timeline-container" ref="containerRef">
    <div class="timeline-section">
      <div class="section-header">
        <h2>My Journey</h2>
      </div>

      <div class="timeline">
        <!-- SVG Wavy Background Line -->
        <div class="timeline-wavy-line-container">
          <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 1000" class="wavy-svg">
            <!-- Background faint line -->
            <path d="M50 0 C70 100 30 200 50 300 C70 400 30 500 50 600 C70 700 30 800 50 900 C70 950 50 1000 50 1000" 
                  fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="4" stroke-linecap="round" />
            <!-- Animated foreground line -->
            <path ref="svgPathRef" d="M50 0 C70 100 30 200 50 300 C70 400 30 500 50 600 C70 700 30 800 50 900 C70 950 50 1000 50 1000" 
                  fill="none" stroke="var(--color-beige-600)" stroke-width="4" stroke-linecap="round" />
          </svg>
        </div>
        
        <div 
          v-for="(item, i) in journey" 
          :key="item.id" 
          class="timeline-item" 
          :class="i % 2 === 0 ? 'right' : 'left'"
          ref="itemsRef"
        >
          <div class="timeline-dot">
            <div class="dot-inner"></div>
          </div>
          <div class="timeline-content">
            <div class="content-header">
              <h3 class="title">{{ item.title }}</h3>
              <span v-if="item.grade" class="grade">{{ item.grade }}</span>
            </div>
            <p class="organization">{{ item.organization }}</p>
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
  overflow: hidden; /* Ensure wavy SVG doesn't break out */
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
  gap: 60px; /* Increased gap for visual flow with the wave */
  padding-bottom: 0;

  .timeline-wavy-line-container {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 20px; /* Mobile left-aligned */
    width: 100px; /* Enough width for the wave */
    transform: translateX(-50px);
    z-index: 0;
    
    @include mixins.mq("md") {
      left: 50%;
    }
  }

  .wavy-svg {
    width: 100%;
    height: 100%;
  }
}

.timeline-item {
  position: relative;
  display: flex;
  width: 100%;
  z-index: 1; /* Above SVG */
  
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
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #1a1a1a;
  border: 2px solid var(--color-beige-600);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;

  .dot-inner {
    width: 8px;
    height: 8px;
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
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
    border-color: rgba(var(--color-beige-600-rgb), 0.3);
  }

  @include mixins.mq("md") {
    width: calc(50% - 50px); /* 50px spacing from center */
    margin-left: 0;
  }
}

/* Horizontal connectors removed as they clash with wavy aesthetic, dot is enough */

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 4px;
}

.title {
  font-family: "ProFontWindows", sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  margin: 0;
}

.grade {
  font-size: 11px;
  color: var(--color-beige-600);
  border: 1px solid rgba(223, 209, 188, 0.3);
  padding: 4px 8px;
  border-radius: 12px;
  white-space: nowrap;
}

.organization {
  font-size: 14px;
  color: #ddd;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.date {
  font-size: 12px;
  color: #888;
  margin: 0 0 16px 0;
}

.description {
  font-size: 14px;
  color: #aaa;
  line-height: 1.6;
  margin: 0;
}
</style>
