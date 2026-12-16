<script setup lang="ts">
defineProps<{
  theme: "light" | "dark";
}>();

const emit = defineEmits<{
  (e: "toggle", event: MouseEvent): void;
}>();
</script>

<template>
  <button
    type="button"
    class="sky-toggle"
    :class="{ 'is-dark': theme === 'dark' }"
    role="switch"
    :aria-checked="theme === 'dark'"
    :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
    @click="emit('toggle', $event)"
  >
    <span class="sky-track" aria-hidden="true">
      <!-- Stars visible in night mode -->
      <span class="sky-stars">
        <span class="sky-star s1" />
        <span class="sky-star s2" />
        <span class="sky-star s3" />
        <span class="sky-star s4" />
        <span class="sky-star s5" />
      </span>

      <!-- Clouds visible in day mode -->
      <span class="sky-clouds">
        <span class="sky-cloud c1" />
        <span class="sky-cloud c2" />
      </span>

      <!-- Sliding sun / cratered moon knob -->
      <span class="sky-thumb">
        <span class="sky-craters">
          <span class="sky-crater cr1" />
          <span class="sky-crater cr2" />
          <span class="sky-crater cr3" />
        </span>
      </span>
    </span>
  </button>
</template>

<style scoped>
.sky-toggle {
  appearance: none;
  padding: 0;
  border: 1.5px solid var(--ink);
  border-radius: 999px;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  box-shadow: 2px 2px 0 var(--ink);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.sky-toggle:hover {
  transform: translate(-1px, -1px);
  box-shadow: 3px 3px 0 var(--ink);
}

.sky-toggle:active {
  transform: translate(1px, 1px);
  box-shadow: 1px 1px 0 var(--ink);
}

.sky-track {
  position: relative;
  display: block;
  width: 68px;
  height: 32px;
  border-radius: 999px;
  overflow: hidden;
  background-color: #3d7dc4;
  transition: background-color 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.sky-toggle.is-dark .sky-track {
  background-color: #191d2b;
}

/* Sun -> Moon thumb */
.sky-thumb {
  position: absolute;
  top: 3px;
  left: 4px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #ffd43b;
  border: 1.5px solid #141414;
  transform: translateX(0);
  transition:
    transform 0.45s cubic-bezier(0.34, 1.45, 0.64, 1),
    background-color 0.35s ease;
  z-index: 2;
}

.sky-toggle.is-dark .sky-thumb {
  transform: translateX(35px);
  background-color: #e6e2d8;
}

.sky-craters {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 0.25s ease;
}

.sky-toggle.is-dark .sky-craters {
  opacity: 1;
}

.sky-crater {
  position: absolute;
  border-radius: 50%;
  background-color: #b7b2a6;
}

.sky-crater.cr1 {
  width: 6px;
  height: 6px;
  top: 5px;
  left: 6px;
}

.sky-crater.cr2 {
  width: 4px;
  height: 4px;
  bottom: 5px;
  right: 5px;
}

.sky-crater.cr3 {
  width: 3px;
  height: 3px;
  top: 13px;
  left: 5px;
}

/* Clouds */
.sky-clouds {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transition: transform 0.45s ease, opacity 0.35s ease;
}

.sky-toggle.is-dark .sky-clouds {
  transform: translateY(14px);
  opacity: 0;
}

.sky-cloud {
  position: absolute;
  background-color: #ffffff;
  border-radius: 999px;
}

.sky-cloud.c1 {
  width: 22px;
  height: 8px;
  bottom: 4px;
  right: 8px;
}

.sky-cloud.c1::before {
  content: "";
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ffffff;
  top: -5px;
  left: 5px;
}

.sky-cloud.c2 {
  width: 16px;
  height: 6px;
  top: 6px;
  right: 12px;
  opacity: 0.9;
}

/* Stars */
.sky-stars {
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: translateY(-10px);
  transition: transform 0.45s ease, opacity 0.35s ease;
  pointer-events: none;
}

.sky-toggle.is-dark .sky-stars {
  opacity: 1;
  transform: translateY(0);
}

.sky-star {
  position: absolute;
  background-color: #f4f0e6;
  border-radius: 50%;
}

.sky-star.s1 {
  width: 3px;
  height: 3px;
  top: 7px;
  left: 10px;
}

.sky-star.s2 {
  width: 2px;
  height: 2px;
  top: 19px;
  left: 14px;
}

.sky-star.s3 {
  width: 2.5px;
  height: 2.5px;
  top: 11px;
  left: 24px;
}

.sky-star.s4 {
  width: 2px;
  height: 2px;
  bottom: 6px;
  left: 28px;
}

.sky-star.s5 {
  width: 2px;
  height: 2px;
  top: 6px;
  left: 33px;
}

@media (max-width: 540px) {
  .sky-track {
    width: 52px;
    height: 26px;
  }

  .sky-thumb {
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
  }

  .sky-toggle.is-dark .sky-thumb {
    transform: translateX(26px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sky-toggle,
  .sky-track,
  .sky-thumb,
  .sky-clouds,
  .sky-stars,
  .sky-craters {
    transition: none !important;
  }
}
</style>
