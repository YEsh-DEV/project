<script setup lang="ts">
// Simple wrapper for a stacking card
</script>

<template>
  <div class="scroll-stack-card-wrapper">
    <div class="scroll-stack-card">
      <slot></slot>
    </div>
  </div>
</template>

<style scoped lang="scss">
.scroll-stack-card-wrapper {
  position: relative;
  width: 100%;
}

.scroll-stack-card {
  transform-origin: top center;
  will-change: transform, filter;
  backface-visibility: hidden;
  transform-style: preserve-3d;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05);
  width: 100%;
  padding: 1.5rem;
  border-radius: var(--radius-xl);
  box-sizing: border-box;
  -webkit-transform: translateZ(0);
  transform: translateZ(0);
  position: relative;
  background-color: var(--color-beige-300);

  /* Give cards some visual breathing room by default, controlled via JS later */
  margin: 30px 0;
}
</style>
