<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { Vector3 } from "three";
import { transitions } from "../../../animations";
import PaperPlane from "../../../components/PaperPlane.vue";
import MailIcon from "../../../components/icons/Mail.vue";
import GithubIcon from "../../../components/icons/Github.vue";
import LinkedinIcon from "../../../components/icons/Linkedin.vue";
import LeetcodeIcon from "../../../components/icons/Leetcode.vue";
import XIcon from "../../../components/icons/X.vue";
import InstagramIcon from "../../../components/icons/Instagram.vue";
import { social } from "../../../content/social";
import { camera } from "../../../three/core/camera";
import { contact as contact3D } from "../../../three/objects/contact";

const iconMap = {
  mail: MailIcon,
  github: GithubIcon,
  linkedin: LinkedinIcon,
  leetcode: LeetcodeIcon,
  x: XIcon,
  instagram: InstagramIcon,
} as const;

const labelMap = {
  mail: "Email Yeshwanth",
  github: "GitHub profile",
  linkedin: "LinkedIn profile",
  leetcode: "LeetCode profile",
  x: "X profile",
  instagram: "Instagram profile",
} as const;

const BOX_STACK_WORLD = new Vector3(2.05, -11.35, -0.35);

const contactElement = ref<HTMLElement | null>(null);

const getBoxTarget = () => {
  const projected = camera.project(BOX_STACK_WORLD);
  return {
    x: window.innerWidth * 0.5 + projected.x,
    y: window.innerHeight * 0.5 + projected.y,
  };
};

const handlePlaneArrive = () => {
  contact3D.receiveBounce();
};

onMounted(() => {
  if (contactElement.value) {
    transitions.contact.setup(contactElement.value);
  }
});

onUnmounted(() => {
  transitions.contact.destroy();
});
</script>

<template>
  <div class="contact grid" ref="contactElement">
    <div class="contact-content">
      <PaperPlane
        to="Yeshwanth"
        :flight-target="getBoxTarget"
        @arrive="handlePlaneArrive"
      />
    </div>
    <nav class="contact-socials" aria-label="Connect links">
      <a
        v-for="item in social"
        :key="item.name"
        :href="item.url"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="labelMap[item.name]"
        :title="labelMap[item.name]"
        class="contact-social-btn"
        data-cursor="circle-white"
        data-sound="click"
        data-hoversound="hover"
      >
        <component :is="iconMap[item.name]" class="contact-social-icon" aria-hidden="true" />
      </a>
    </nav>
  </div>
</template>

<style scoped lang="scss">
.contact {
  position: relative;
  width: 100%;
  max-width: calc(var(--svw) * 100);
  overflow: hidden;
  min-height: calc(var(--lvh) * 100);
  padding: var(--space-outer);
  padding-top: calc(var(--height-header) + var(--space-xs));
  padding-bottom: calc(var(--lvh) * 68);

  @media (max-width: 839px), (orientation: portrait) {
    &::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: calc(100% - var(--lvh) * 100 + 2px);
      background: linear-gradient(to bottom, var(--color-background-400) 0%, #c6d2df 100%);
      pointer-events: none;
    }
  }

  @media (min-width: 840px) and (orientation: landscape) {
    align-items: center;
    padding-top: calc(var(--height-header) + var(--space-xs));
    padding-bottom: var(--space-outer);
  }

  &-content {
    position: relative;
    padding-top: var(--space-xs);
    grid-column: 1 / 13;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    width: 100%;

    @include mixins.mq("sm") {
      grid-column: 2 / 12;
    }

    @media (min-width: 840px) and (orientation: landscape) {
      grid-column: 1 / 7;
      padding-top: 0;
      gap: 16px;
    }

    @media (min-width: 1200px) and (orientation: landscape) {
      grid-column: 2 / 7;
    }
  }

  &-socials {
    position: absolute;
    left: 50%;
    bottom: 16px;
    transform: translateX(-50%);
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 12px;
    width: max-content;
    max-width: calc(100% - var(--space-outer) * 2);

    @media (min-width: 840px) and (orientation: landscape) {
      left: 68%;
      bottom: clamp(26px, 6svh, 56px);
    }
  }

  &-social-btn {
    width: 44px;
    height: 44px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(247, 249, 252, 0.84);
    border: 1px solid var(--color-beige-700);
    color: var(--color-text-400);
    --icon-color: currentColor;
    box-shadow: 0 6px 16px -8px rgba(21, 28, 40, 0.22);
    backdrop-filter: blur(8px);
    transition:
      transform 0.2s var(--ease-power2-out),
      background-color 0.2s ease,
      border-color 0.2s ease,
      color 0.2s ease,
      box-shadow 0.2s ease;

    &:hover,
    &:focus-visible {
      transform: translateY(-2px);
      background-color: #263c70;
      border-color: #263c70;
      color: #ffffff;
      box-shadow: 0 10px 22px -8px rgba(38, 60, 112, 0.45);
      outline: none;
    }
  }

  &-social-icon {
    width: 18px;
    height: 18px;
    display: block;
    flex-shrink: 0;
  }
}
</style>
