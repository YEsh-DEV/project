<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const timelineRef = ref<HTMLElement | null>(null);
const pathRef = ref<SVGPathElement | null>(null);
const arrowheadRef = ref<SVGPolylineElement | null>(null);

const logos = [
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/python/python-original.svg", title: "Python", x: 90, y: 30 },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/pytorch/pytorch-original.svg", title: "PyTorch", x: 80, y: 70 },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/tensorflow/tensorflow-original.svg", title: "TensorFlow", x: 72, y: 25 },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/scikitlearn/scikitlearn-original.svg", title: "scikit-learn", x: 65, y: 75 },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/fastapi/fastapi-original.svg", title: "FastAPI", x: 58, y: 30 },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/docker/docker-original.svg", title: "Docker", x: 50, y: 70 },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/amazonwebservices/amazonwebservices-original-wordmark.svg", title: "AWS", x: 42, y: 25 },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/postgresql/postgresql-original.svg", title: "PostgreSQL", x: 35, y: 75 },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/neo4j/neo4j-original.svg", title: "Neo4j", x: 28, y: 30 },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/react/react-original.svg", title: "React", x: 20, y: 70 },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/cplusplus/cplusplus-original.svg", title: "C++", x: 12, y: 25 },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/git/git-original.svg", title: "Git", x: 5, y: 75 },
];

let scrollTrigger: ScrollTrigger | null = null;

onMounted(() => {
  if (!timelineRef.value || !pathRef.value || !arrowheadRef.value) return;

  const path = pathRef.value;
  const length = path.getTotalLength();
  
  // Setup path for right-to-left drawing
  // Since path starts at 1000 and goes to 0, drawing it means
  // starting with offset = length, and animating offset to 0.
  gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
  gsap.set(arrowheadRef.value, { opacity: 0 });
  
  const icons = timelineRef.value.querySelectorAll('.skill-icon');
  gsap.set(icons, { scale: 0, opacity: 0 });

  scrollTrigger = ScrollTrigger.create({
    trigger: timelineRef.value,
    start: "top 80%",
    end: "bottom 50%",
    scrub: 1,
    animation: gsap.timeline()
      .to(path, {
        strokeDashoffset: 0,
        ease: "none",
        duration: 1
      }, 0)
      .to(arrowheadRef.value, {
        opacity: 1,
        duration: 0.1
      }, 0.9)
      .to(icons, {
        scale: 1,
        opacity: 1,
        stagger: {
          each: 0.1,
          from: "start" // from start of array (index 0 is x:90, index 11 is x:5)
        },
        duration: 0.4,
        ease: "back.out(1.7)"
      }, 0)
  });
});

onBeforeUnmount(() => {
  if (scrollTrigger) {
    scrollTrigger.kill();
  }
});
</script>

<template>
  <div class="skills-timeline" ref="timelineRef">
    <h2 class="skills-title">Skills</h2>
    <div class="timeline-container">
      <svg class="timeline-svg" viewBox="0 0 1000 200" preserveAspectRatio="none">
        <!-- Wavy path starting from right (1000) to left (0) -->
        <path 
          ref="pathRef"
          d="M 1000 100 C 800 150, 600 50, 500 100 C 400 150, 200 50, 20 100" 
          fill="none" 
          stroke="var(--color-text-400, #fff)" 
          stroke-width="4" 
          stroke-linecap="round"
        />
        <polyline 
          ref="arrowheadRef"
          points="40 85, 15 100, 40 115" 
          fill="none" 
          stroke="var(--color-text-400, #fff)" 
          stroke-width="4" 
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>

      <div 
        v-for="(logo, index) in logos" 
        :key="index"
        class="skill-icon"
        :style="{ left: `${logo.x}%`, top: `${logo.y}%` }"
      >
        <img :src="logo.src" :alt="logo.title" />
        <div class="skill-tooltip">{{ logo.title }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.skills-timeline {
  width: 100%;
  padding: var(--space-xl) 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-xl);
}

.skills-title {
  font-family: "Urbanist", sans-serif;
  font-weight: 900;
  font-size: var(--font-size-title-sm);
  color: #fff;
  margin-left: var(--space-md);
}

.timeline-container {
  position: relative;
  width: 100%;
  height: 200px;
  margin-top: 40px;
}

.timeline-svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.skill-icon {
  position: absolute;
  width: 38px;
  height: 38px;
  transform: translate(-50%, -50%);
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 7px;
  cursor: pointer;
  transition: border-color 0.3s ease, background 0.3s ease;
  z-index: 10;

  @include mixins.mq("sm") {
    width: 48px;
    height: 48px;
    padding: 10px;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
  }

  &:hover {
    border-color: #ffffff;
    background: #ffffff;

    .skill-tooltip {
      opacity: 1;
      transform: translate(-50%, -10px);
    }
  }
}

.skill-tooltip {
  position: absolute;
  top: -30px;
  left: 50%;
  transform: translate(-50%, 0);
  background: var(--color-beige-400, #d4dde6);
  color: var(--color-background-400, #111);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  font-family: "Urbanist", sans-serif;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}
</style>
