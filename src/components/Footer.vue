<script setup lang="ts">
import Link from "./Link.vue";
import NotchSection from "./NotchSection.vue";
import ButtonRound from "./ButtonRound.vue";
import { lenis } from "../composables/useScroll";
import ArrowRightLong from "./icons/ArrowRightLong.vue";
import { social } from "../content/social";
import { onUnmounted, ref } from "vue";

interface Props {
  withSocial?: boolean;
}

const handleBackToTop = () => {
  if (!lenis.value) return;
  lenis.value.scrollTo(0);
};

const { withSocial = true } = defineProps<Props>();

const getLabel = (name: string) =>
  name.charAt(0).toUpperCase() + name.slice(1);

// Scramble animation state per link
const scrambled = ref<Record<string, string>>({});
const scrambleChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz@#$%&";

let animFrames: Record<string, number> = {};

const startScramble = (name: string, original: string) => {
  if (animFrames[name]) cancelAnimationFrame(animFrames[name]);
  const start = Date.now();
  const duration = 380;

  const animate = () => {
    const elapsed = Date.now() - start;
    const progress = Math.min(elapsed / duration, 1);
    const resolvedCount = Math.floor(progress * original.length);

    scrambled.value[name] = original
      .split("")
      .map((char, i) => {
        if (char === " ") return " ";
        if (i < resolvedCount) return char;
        return scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
      })
      .join("");

    if (progress < 1) {
      animFrames[name] = requestAnimationFrame(animate);
    } else {
      scrambled.value[name] = original;
    }
  };

  animFrames[name] = requestAnimationFrame(animate);
};

const stopScramble = (name: string, original: string) => {
  if (animFrames[name]) cancelAnimationFrame(animFrames[name]);
  scrambled.value[name] = original;
};

const EMAIL = "atmakuriyeshwanth@gmail.com";
const copiedEmail = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | null = null;

const handleLetsTalk = async () => {
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
    await navigator.clipboard.writeText(EMAIL);
    copiedEmail.value = true;
    if (copiedTimer) clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      copiedEmail.value = false;
    }, 2000);
  } catch {
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`, "_blank", "noopener,noreferrer");
  }
};

onUnmounted(() => {
  Object.values(animFrames).forEach((id) => cancelAnimationFrame(id));
  if (copiedTimer) clearTimeout(copiedTimer);
});
</script>

<template>
  <footer class="footer">
    <NotchSection class="footer-notch" />
    <div class="footer-content">

      <!-- Back to top button -->
      <button
        type="button"
        aria-label="Back to top"
        class="footer-back-to-top"
        @click="handleBackToTop"
        data-cursor="circle-white"
        data-sound="click"
      >
        <ButtonRound renderAs="div" variant="border" class="children-unclickable" data-hoversound="hover">
          <ArrowRightLong class="footer-back-to-top-icon" />
        </ButtonRound>
      </button>

      <!-- 3-column footer row -->
      <div class="footer-top" v-if="withSocial">

        <!-- LEFT: Connect links -->
        <div class="footer-connect">
          <p class="footer-connect-heading">CONNECT</p>
          <nav class="footer-connect-links">
            <Link
              v-for="item in social"
              :key="item.name"
              external
              :href="item.url"
              :aria-label="`Go to ${getLabel(item.name)}`"
              class="footer-connect-link"
              data-cursor="circle-white"
              data-hoversound="hover"
              @mouseenter="startScramble(item.name, getLabel(item.name))"
              @mouseleave="stopScramble(item.name, getLabel(item.name))"
            >
              <span class="footer-connect-link-name">
                {{ scrambled[item.name] ?? getLabel(item.name) }}
              </span>
              <svg class="footer-connect-link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </Link>
          </nav>
        </div>

        <!-- CENTRE: Thank you signature -->
        <div class="footer-thank-you">
          <p class="footer-thank-you-text">Thank you for visiting</p>
          <p class="footer-signature">Yeshwanth</p>
        </div>

        <!-- RIGHT: Open to work -->
        <div class="footer-otw">
          <div class="footer-otw-badge">
            <span class="footer-otw-dot"></span>
            <span class="footer-otw-label">Open to Work</span>
          </div>
          <p class="footer-otw-desc">
            Available for full-time roles &amp;<br />freelance collaborations.
          </p>
          <button
            type="button"
            class="footer-otw-cta"
            :aria-label="`Copy email ${EMAIL}`"
            @click="handleLetsTalk"
            data-cursor="circle-white"
            data-sound="click"
            data-hoversound="hover"
          >
            {{ copiedEmail ? "Copied!" : "Let's talk →" }}
          </button>
        </div>

      </div>

      <!-- Original portfolio concept by David Heckhoff: https://david-hckh.com -->
    </div>
  </footer>
</template>

<style scoped lang="scss">
.footer {
  background: var(--color-background-300, var(--color-beige-400));
  width: 100%;
  display: flex;
  justify-content: center;
  position: relative;

  &-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-xl);
    width: 100%;
    max-width: var(--breakpoint-xxxl);
    padding: calc(var(--space-outer) + var(--space-sm)) var(--space-outer);
    padding-bottom: var(--space-xxl);
    position: relative;
  }

  &-back-to-top {
    cursor: pointer;
    border: none;
    background: transparent;
    padding: 0;

    @include mixins.mq("md") {
      position: absolute;
      top: calc(var(--space-outer) + var(--space-sm));
      left: 50%;
      transform: translateX(-50%);
    }

    &-icon {
      transform: rotate(-90deg);
    }
  }

  &-attribution {
    width: 100%;
    text-align: center;
    font-family: var(--font-sans);
    font-size: 13px;
    color: var(--color-text-300, #888);

    a {
      color: var(--color-text-400);
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  }

  /* ── 3-column row ── */
  &-top {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-xl);

    @include mixins.mq("md") {
      flex-direction: row;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--space-lg);
    }
  }

  /* ══════════════════════════════
     LEFT: Connect
  ══════════════════════════════ */
  &-connect {
    display: flex;
    flex-direction: column;
    gap: var(--space-xs);
    flex: 1;
    min-width: 0;

    &-heading {
      font-family: var(--font-sans);
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.15em;
      color: var(--color-text-300, #888);
      text-transform: uppercase;
      margin-bottom: var(--space-sm);
    }

    &-links {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    &-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      color: var(--color-text-400);
      font-family: var(--font-sans);
      font-size: clamp(17px, 1.6vw, 21px);
      font-weight: 700;
      line-height: 1.3;
      position: relative;
      overflow: hidden;
      padding: 2px 6px 2px 0;
      width: fit-content; /* constrain block to text width only */

      // Sliding highlight block behind the link on hover
      &::before {
        content: "";
        position: absolute;
        inset: 0;
        background: var(--color-text-400);
        transform: translateX(-101%);
        transition: transform 0.35s cubic-bezier(0.76, 0, 0.24, 1);
        z-index: 0;
        border-radius: 3px;
      }

      &:hover {
        color: var(--color-background-400);

        &::before {
          transform: translateX(0);
        }

        .footer-connect-link-arrow {
          transform: translateX(4px); /* slides right → */
          opacity: 1;
        }
      }

      &-name {
        position: relative;
        z-index: 1;
        font-variant-numeric: tabular-nums;
        min-width: 6ch; // prevent layout shift during scramble
        display: inline-block;
      }

      &-arrow {
        position: relative;
        z-index: 1;
        flex-shrink: 0;
        opacity: 0.4;
        transition: transform 0.22s cubic-bezier(0.25, 0.46, 0.45, 0.94),
                    opacity 0.2s;
        /* Default: pointing right → */
        transform: translateX(0);
      }
    }
  }

  /* ══════════════════════════════
     CENTRE: Thank you
  ══════════════════════════════ */
  &-thank-you {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    flex: 1;
    min-width: 0;

    @include mixins.mq("md") {
      align-items: center;
      text-align: center;
    }

    &-text {
      font-family: var(--font-sans);
      font-weight: 500;
      font-size: 18px; /* Slightly larger text */
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--color-text-300, #888);
    }
  }

  &-signature {
    font-family: var(--font-sans);
    font-weight: 800;
    font-size: clamp(42px, 4.4vw, 64px);
    line-height: 1;
    color: var(--color-text-400);
    margin-top: 6px;
  }

  /* ══════════════════════════════
     RIGHT: Open to work
  ══════════════════════════════ */
  &-otw {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-sm);
    flex: 1;
    min-width: 0;
    transition: transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);

    @include mixins.mq("md") {
      align-items: flex-end;
      text-align: right;
    }

    &:hover {
      transform: translateY(-2px);

      .footer-otw-badge {
        background: rgba(34, 197, 94, 0.18);
        border-color: rgba(34, 197, 94, 0.6);
        box-shadow: 0 0 16px rgba(34, 197, 94, 0.3);
        transform: scale(1.04) rotate(1deg);
      }

      .footer-otw-dot {
        animation: otw-pulse-fast 0.8s ease-in-out infinite;
        background: #4ade80;
      }
      
      .footer-otw-cta {
        opacity: 0.8;
      }
    }

    &-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(34, 197, 94, 0.12);
      border: 1px solid rgba(34, 197, 94, 0.35);
      color: rgb(34, 197, 94);
      padding: 5px 14px;
      border-radius: 100px;
      font-family: var(--font-sans);
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      position: relative;
      overflow: hidden;
      transition: background 0.3s, border-color 0.3s, box-shadow 0.3s, transform 0.3s;

      &::after {
        content: "";
        position: absolute;
        top: 0;
        left: -150%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.25), transparent);
      }
    }

    &:hover &-badge::after {
      left: 150%;
      transition: left 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    }

    &-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgb(34, 197, 94);
      display: inline-block;
      flex-shrink: 0;
      // Pulsing animation
      animation: otw-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }

    &-label {
      line-height: 1;
    }

    &-desc {
      font-family: var(--font-sans);
      font-size: 17px; /* Increased font size */
      line-height: 1.55;
      color: var(--color-text-300, #888);
    }

    &-cta {
      border: none;
      background: transparent;
      padding: 0 0 2px 0;
      font-family: var(--font-sans);
      font-size: 17px; /* Increased font size */
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-text-400);
      text-decoration: none;
      border-bottom: 1.5px solid currentColor;
      transition: opacity 0.2s;

      &:hover {
        opacity: 0.55;
      }
    }
  }

  /* ── Notch ── */
  &-notch {
    position: absolute;
    top: 0;
    left: 0;
    transform: translateY(-100%);
    color: var(--color-background-300, var(--color-beige-400));
    --icon-color: var(--color-background-300, var(--color-beige-400));
  }
}

/* Pulse keyframes for OTW dot */
@keyframes otw-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}

@keyframes otw-pulse-fast {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
  }
  50% {
    transform: scale(1.35);
    box-shadow: 0 0 10px 4px rgba(34, 197, 94, 0.5);
  }
}
</style>
