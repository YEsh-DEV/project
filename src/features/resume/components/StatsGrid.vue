<script setup lang="ts">
// LeetCode Stats from user profile
const stats = {
  total: 95,
  problems: 3985,
  easy: 40,
  easyTotal: 953,
  medium: 50,
  mediumTotal: 2081,
  hard: 5,
  hardTotal: 951
};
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
      <div class="card-header leetcode-header">
        <div>
          <h3 class="card-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right:8px; vertical-align:middle;">
              <path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>
            </svg>
            LeetCode &amp; DSA Stats
          </h3>
          <p class="card-subtitle">Daily algorithmic problem solving in C++</p>
        </div>
        <a
          href="https://leetcode.com/u/Yeshwanth-233"
          target="_blank"
          rel="noopener noreferrer"
          class="leetcode-profile-link"
        >
          Profile →
        </a>
      </div>
      
      <div class="leetcode-content">
        <div class="donut-container">
          <svg viewBox="0 0 100 100" class="donut-svg">
            <circle cx="50" cy="50" r="40" class="donut-bg" />
            <!-- Easy segment (Green) - 40/95 (42.1%) -->
            <circle cx="50" cy="50" r="40" class="donut-segment easy" stroke-dasharray="105.8 251.2" stroke-dashoffset="0" />
            <!-- Medium segment (Yellow) - 50/95 (52.6%) -->
            <circle cx="50" cy="50" r="40" class="donut-segment medium" stroke-dasharray="132.2 251.2" stroke-dashoffset="-105.8" />
            <!-- Hard segment (Red) - 5/95 (5.3%) -->
            <circle cx="50" cy="50" r="40" class="donut-segment hard" stroke-dasharray="13.2 251.2" stroke-dashoffset="-238.0" />
          </svg>
          <div class="donut-text">
            <span class="donut-number">{{ stats.total }}</span>
            <span class="donut-slash">/{{ stats.problems }}</span>
            <span class="donut-label">Solved</span>
          </div>
        </div>
        
        <div class="leetcode-legend">
          <div class="legend-item">
            <span class="dot easy"></span>
            <span class="label">Easy</span>
            <span class="value">{{ stats.easy }}<span class="slash">/{{ stats.easyTotal }}</span></span>
          </div>
          <div class="legend-item">
            <span class="dot medium"></span>
            <span class="label">Medium</span>
            <span class="value">{{ stats.medium }}<span class="slash">/{{ stats.mediumTotal }}</span></span>
          </div>
          <div class="legend-item">
            <span class="dot hard"></span>
            <span class="label">Hard</span>
            <span class="value">{{ stats.hard }}<span class="slash">/{{ stats.hardTotal }}</span></span>
          </div>
        </div>
      </div>

      <div class="core-focus">
        <span class="focus-label">CORE FOCUS AREAS:</span>
        <div class="tags">
          <span class="tag">DP</span>
          <span class="tag">Graphs</span>
          <span class="tag">Trees</span>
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

.card-header {
  margin-bottom: var(--space-md);
}

.leetcode-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-sm);
}

.leetcode-profile-link {
  font-family: "ProFontWindows", sans-serif;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-beige-600);
  text-decoration: none;
  border-bottom: 1px solid currentColor;
  white-space: nowrap;

  &:hover {
    opacity: 0.75;
  }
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
  top: 52%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.donut-number {
  font-family: "ProFontWindows", sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #fff;
}

.donut-slash {
  font-size: 11px;
  color: #666;
}

.donut-label {
  font-size: 10px;
  color: #888;
  letter-spacing: 1px;
  text-transform: uppercase;
  margin-top: 2px;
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
    
    .slash {
      color: #666;
      font-weight: 400;
      font-size: 12px;
      margin-left: 2px;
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
</style>
