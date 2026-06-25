<script setup lang="ts">
import { computed } from 'vue';

// 52 weeks * 7 days for the GitHub heatmap mock
const heatmapData = Array.from({ length: 52 * 7 }, () => {
  const rand = Math.random();
  if (rand > 0.8) return 4;
  if (rand > 0.6) return 3;
  if (rand > 0.4) return 2;
  if (rand > 0.2) return 1;
  return 0;
});
</script>

<template>
  <div class="stats-grid">
    
    <!-- Profile Box -->
    <div class="stats-card profile-card">
      <div class="card-header">
        <h3 class="card-title">Developer Profile</h3>
      </div>
      <div class="profile-content">
        <div class="profile-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
            <line x1="8" y1="21" x2="16" y2="21"/>
            <line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
        </div>
        <p class="profile-text">
          I am an <strong>AI/ML Engineer & Full-Stack Developer</strong> obsessed with building intelligent, scalable systems. From crafting Dockerized Voice AI platforms to architecting domain-specific RAG pipelines, I bridge the gap between cutting-edge AI research and production-ready applications.
          <br><br>
          I specialize in blending complex backend logic with beautiful, high-performance web experiences using Python, TypeScript, and modern technologies. Beyond systems architecture, I am deeply committed to computer science fundamentals and algorithmic problem-solving.
        </p>
      </div>
    </div>

    <!-- LeetCode Box -->
    <div class="stats-card leetcode-card">
      <div class="card-header">
        <h3 class="card-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right:8px; vertical-align:middle;">
            <path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>
          </svg>
          LeetCode & DSA Stats
        </h3>
        <p class="card-subtitle">Daily algorithmic problem solving in C++</p>
      </div>
      
      <div class="leetcode-content">
        <div class="donut-container">
          <svg viewBox="0 0 100 100" class="donut-svg">
            <circle cx="50" cy="50" r="40" class="donut-bg" />
            <!-- Hard (Red) -->
            <circle cx="50" cy="50" r="40" class="donut-segment hard" stroke-dasharray="251.2" stroke-dashoffset="200" />
            <!-- Medium (Yellow) -->
            <circle cx="50" cy="50" r="40" class="donut-segment medium" stroke-dasharray="251.2" stroke-dashoffset="120" />
            <!-- Easy (Green) -->
            <circle cx="50" cy="50" r="40" class="donut-segment easy" stroke-dasharray="251.2" stroke-dashoffset="40" />
          </svg>
          <div class="donut-text">
            <span class="donut-number">300+</span>
            <span class="donut-label">SOLVED</span>
          </div>
        </div>
        
        <div class="leetcode-legend">
          <div class="legend-item">
            <span class="dot easy"></span>
            <span class="label">Easy</span>
            <span class="value">105 <span>solved</span></span>
          </div>
          <div class="legend-item">
            <span class="dot medium"></span>
            <span class="label">Medium</span>
            <span class="value">145 <span>solved</span></span>
          </div>
          <div class="legend-item">
            <span class="dot hard"></span>
            <span class="label">Hard</span>
            <span class="value">50 <span>solved</span></span>
          </div>
        </div>
      </div>

      <div class="core-focus">
        <span class="focus-label">CORE FOCUS AREAS:</span>
        <div class="tags">
          <span class="tag">DP</span>
          <span class="tag">Graphs</span>
          <span class="tag">Streaming</span>
        </div>
      </div>
    </div>

    <!-- GitHub Box -->
    <div class="stats-card github-card">
      <div class="github-header">
        <div class="card-header">
          <h3 class="card-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right:8px; vertical-align:middle;">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
            </svg>
            GitHub Activity Calendar
          </h3>
          <p class="card-subtitle">@Yesh / contributions in the last 365 days</p>
        </div>
        
        <div class="github-stats">
          <div class="stat-box">
            <span class="stat-value">720</span>
            <span class="stat-label">CONTRIBUTIONS</span>
          </div>
          <div class="stat-box">
            <span class="stat-value">45 <span style="color:#d19a66;">🔥</span></span>
            <span class="stat-label">MAX STREAK</span>
          </div>
          <div class="stat-box">
            <span class="stat-value">93.4%</span>
            <span class="stat-label">COMMIT RATIO</span>
          </div>
        </div>
      </div>

      <div class="heatmap-wrapper">
        <div class="heatmap-grid">
          <div v-for="(level, i) in heatmapData" :key="i" class="heatmap-cell" :class="`level-${level}`"></div>
        </div>
      </div>

      <div class="heatmap-footer">
        <span class="interactive-label">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right:4px; vertical-align:middle;">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="16" x2="12" y2="12"/>
            <line x1="12" y1="8" x2="12.01" y2="8"/>
          </svg>
          INTERACTIVE COMMIT GRID
        </span>
        <div class="heatmap-legend">
          <span>LESS</span>
          <div class="heatmap-cell level-0"></div>
          <div class="heatmap-cell level-1"></div>
          <div class="heatmap-cell level-2"></div>
          <div class="heatmap-cell level-3"></div>
          <div class="heatmap-cell level-4"></div>
          <span>MORE</span>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped lang="scss">
.stats-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-md);

  @include mixins.mq("lg") {
    grid-template-columns: 3fr 2fr;
  }
}

.stats-card {
  background-color: #1a1a1a;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: var(--space-md);
  display: flex;
  flex-direction: column;
}

.profile-card {
  @include mixins.mq("lg") {
    grid-column: 1 / 2;
  }
}

.leetcode-card {
  @include mixins.mq("lg") {
    grid-column: 2 / 3;
  }
}

.github-card {
  @include mixins.mq("lg") {
    grid-column: 1 / -1;
  }
}

.card-header {
  margin-bottom: var(--space-md);
}

.card-title {
  font-family: "ProFontWindows", sans-serif;
  font-weight: 700;
  font-size: 18px;
  color: #fff;
  margin: 0 0 4px 0;
}

.card-subtitle {
  font-size: 12px;
  color: #888;
  margin: 0;
}

/* Profile */
.profile-content {
  display: flex;
  gap: var(--space-md);
}
.profile-icon {
  color: #888;
  margin-top: 4px;
}
.profile-text {
  font-size: 15px;
  line-height: 1.6;
  color: #ddd;
  margin: 0;

  strong {
    color: var(--color-beige-600);
  }
}

/* LeetCode */
.leetcode-content {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.donut-container {
  position: relative;
  width: 120px;
  height: 120px;
}

.donut-svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.donut-bg {
  fill: none;
  stroke: rgba(255, 255, 255, 0.1);
  stroke-width: 8;
}

.donut-segment {
  fill: none;
  stroke-width: 8;
  stroke-linecap: round;
  transition: stroke-dashoffset 1s ease;
}

.donut-segment.hard { stroke: #f85149; }
.donut-segment.medium { stroke: #d29922; }
.donut-segment.easy { stroke: #2ea043; }

.donut-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  display: flex;
  flex-direction: column;
}

.donut-number {
  font-family: "ProFontWindows", sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #fff;
}

.donut-label {
  font-size: 10px;
  color: #888;
  letter-spacing: 1px;
}

.leetcode-legend {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.legend-item {
  display: flex;
  align-items: center;
  font-size: 14px;
  
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-right: 8px;
    
    &.easy { background-color: #2ea043; }
    &.medium { background-color: #d29922; }
    &.hard { background-color: #f85149; }
  }
  
  .label {
    color: #ddd;
    flex: 1;
  }
  
  .value {
    color: #fff;
    font-weight: 600;
    
    span {
      color: #666;
      font-weight: 400;
      font-size: 12px;
      margin-left: 4px;
    }
  }
}

.core-focus {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: var(--space-sm);
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.focus-label {
  font-size: 10px;
  color: #888;
  letter-spacing: 1px;
}

.tags {
  display: flex;
  gap: 8px;
}

.tag {
  font-size: 11px;
  color: #ddd;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: 12px;
}

/* GitHub */
.github-header {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  
  @include mixins.mq("md") {
    flex-direction: row;
    align-items: flex-start;
  }
}

.github-stats {
  display: flex;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
  
  @include mixins.mq("md") {
    margin-bottom: 0;
  }
}

.stat-box {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-family: "ProFontWindows", sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #fff;
}

.stat-label {
  font-size: 10px;
  color: #888;
  letter-spacing: 1px;
}

.heatmap-wrapper {
  overflow-x: auto;
  padding-bottom: 8px;
  margin-top: var(--space-md);
  
  /* hide scrollbar */
  &::-webkit-scrollbar {
    display: none;
  }
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.heatmap-grid {
  display: grid;
  grid-template-rows: repeat(7, 10px);
  grid-template-columns: repeat(52, 10px);
  gap: 3px;
  width: max-content;
}

.heatmap-cell {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  
  &.level-0 { background-color: #2d333b; }
  &.level-1 { background-color: #0e4429; }
  &.level-2 { background-color: #006d32; }
  &.level-3 { background-color: #26a641; }
  &.level-4 { background-color: #39d353; }
}

.heatmap-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: var(--space-md);
}

.interactive-label {
  font-size: 10px;
  color: #666;
}

.heatmap-legend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  color: #888;
  
  span {
    margin: 0 4px;
  }
}
</style>
