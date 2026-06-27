<script setup lang="ts">
import Link from "./Link.vue";
import NotchSection from "./NotchSection.vue";
import ButtonRound from "./ButtonRound.vue";
import { lenis } from "../composables/useScroll";
import ArrowRightLong from "./icons/ArrowRightLong.vue";
import { social } from "../content/social";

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
</script>

<template>
  <footer class="footer">
    <NotchSection class="footer-notch" />
    <div class="footer-content">
      <!-- Back to top button -->
      <div
        class="footer-back-to-top"
        tabindex="0"
        @click="handleBackToTop"
        @keydown.enter="handleBackToTop"
        data-cursor="circle-white"
        data-sound="click"
      >
        <ButtonRound renderAs="div" variant="border" class="children-unclickable" data-hoversound="hover">
          <ArrowRightLong class="footer-back-to-top-icon" />
        </ButtonRound>
      </div>

      <!-- Main footer row: connect links left, thank-you right -->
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
            >
              <span class="footer-connect-link-name">{{ getLabel(item.name) }}</span>
              <svg class="footer-connect-link-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="7" y1="17" x2="17" y2="7"></line>
                <polyline points="7 7 17 7 17 17"></polyline>
              </svg>
            </Link>
          </nav>
        </div>

        <!-- RIGHT: Thank you signature -->
        <div class="footer-thank-you">
          <p class="footer-thank-you-text">Thank you for visiting</p>
          <p class="footer-signature">Yeshwanth</p>
        </div>
      </div>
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
    position: relative;
  }

  &-back-to-top {
    cursor: pointer;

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

  /* ── Main footer row ── */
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

  /* ── LEFT: Connect ── */
  &-connect {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);

    &-heading {
      font-family: "ProFontWindows", sans-serif;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.12em;
      color: var(--color-text-300, #888);
      text-transform: uppercase;
      margin-bottom: var(--space-xs);
    }

    &-links {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    &-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      text-decoration: none;
      color: var(--color-text-400);
      font-family: "ProFontWindows", sans-serif;
      font-size: var(--font-size-lg);
      font-weight: 700;
      position: relative;
      width: fit-content;

      // Underline slide effect
      &::after {
        content: "";
        position: absolute;
        bottom: -2px;
        left: 0;
        width: 0;
        height: 2px;
        background: currentColor;
        transition: width 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      }

      &:hover {
        &::after {
          width: 100%;
        }

        .footer-connect-link-arrow {
          transform: translate(3px, -3px);
        }
      }

      &-name {
        transition: opacity 0.2s;
      }

      &-arrow {
        transition: transform 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        flex-shrink: 0;
      }
    }
  }

  /* ── RIGHT: Thank you ── */
  &-thank-you {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;

    @include mixins.mq("md") {
      align-items: flex-end;
      text-align: right;
    }

    &-text {
      font-family: "Urbanist", sans-serif;
      font-weight: 400;
      font-size: var(--font-size-sm);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--color-text-300, #888);
    }
  }

  &-signature {
    font-family: "Dancing Script", cursive;
    font-size: 56px;
    line-height: 1;
    color: var(--color-text-400);
    transform: rotate(-4deg);
    transform-origin: center;
    margin-top: 4px;
    margin-right: -4px;

    @include mixins.mq("md") {
      font-size: 72px;
    }
  }

  &-notch {
    position: absolute;
    top: 0;
    left: 0;
    transform: translateY(-100%);
    color: var(--color-background-300, var(--color-beige-400));
    --icon-color: var(--color-background-300, var(--color-beige-400));
  }
}
</style>
