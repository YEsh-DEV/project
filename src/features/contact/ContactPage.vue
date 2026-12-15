<script setup lang="ts">
import { ref, onUnmounted } from "vue";
import { social } from "../../content/social";

const EMAIL = "atmakuriyeshwanth@gmail.com";
const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | null = null;

const copyEmail = async () => {
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(EMAIL);
    copied.value = true;
    if (copiedTimer) clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`, "_blank", "noopener,noreferrer");
  }
};

onUnmounted(() => {
  if (copiedTimer) clearTimeout(copiedTimer);
});
</script>

<template>
  <main class="contact-page">
    <header class="contact-page-bar">
      <a class="contact-page-back" href="/">← Back to Main Site</a>
    </header>

    <section class="contact-page-stage">
      <span class="contact-page-kicker">CONTACT · /contact</span>
      <h1 class="contact-page-title">Let's talk</h1>
      <p class="contact-page-desc">
        Dedicated contact route ready for your upcoming contact features and components. Meanwhile, you can reach me directly below.
      </p>

      <div class="contact-page-actions">
        <button type="button" class="contact-page-btn contact-page-btn-primary" @click="copyEmail">
          {{ copied ? "Email Copied!" : `Copy ${EMAIL}` }}
        </button>
        <a
          v-for="item in social"
          :key="item.name"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="contact-page-btn"
        >
          {{ item.name }} →
        </a>
      </div>
    </section>
  </main>
</template>

<style scoped lang="scss">
.contact-page {
  min-height: 100svh;
  width: 100%;
  background-color: var(--color-beige-400);
  color: var(--color-text-400);
  padding: var(--space-outer);
  display: flex;
  flex-direction: column;
}

.contact-page-bar {
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
}

.contact-page-back {
  display: inline-flex;
  align-items: center;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 999px;
  background-color: var(--color-beige-500);
  border: 1px solid var(--color-beige-700);
  color: var(--color-text-400);
  transition: background-color 0.2s ease, color 0.2s ease;

  &:hover {
    background-color: #263c70;
    border-color: #263c70;
    color: #ffffff;
  }
}

.contact-page-stage {
  flex: 1;
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: var(--space-md);
}

.contact-page-kicker {
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--color-text-300);
}

.contact-page-title {
  font-family: var(--font-sans);
  font-size: var(--font-size-title-xl);
  font-weight: 800;
  margin: 0;
  color: var(--color-text-400);
}

.contact-page-desc {
  font-size: 17px;
  line-height: 1.6;
  color: var(--color-text-300);
  margin: 0;
}

.contact-page-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-xs);
  margin-top: var(--space-xs);
}

.contact-page-btn {
  cursor: pointer;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  text-decoration: none;
  padding: 10px 18px;
  border-radius: 999px;
  background-color: var(--color-beige-500);
  border: 1px solid var(--color-beige-700);
  color: var(--color-text-400);
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease;

  &:hover {
    transform: translateY(-2px);
    background-color: var(--color-text-400);
    color: #ffffff;
  }

  &-primary {
    background-color: #263c70;
    border-color: #263c70;
    color: #ffffff;
  }
}
</style>
