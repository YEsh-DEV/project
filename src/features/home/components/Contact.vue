<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { transitions } from "../../../animations";
import { t } from "../../../i18n/utils/translate";
import Social from "../../../components/Social.vue";

const contactElement = ref<HTMLElement | null>(null);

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
      <h2 class="contact-title" v-html="t('lets-work-together')"></h2>
      <Social variant="background" />
      <div class="contact-thank-you">
        <p class="thank-you-text">Thank you for visiting</p>
        <p class="signature-text">Yeshwanth</p>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.contact {
  width: 100%;
  max-width: calc(var(--svw) * 100);
  overflow: hidden;
  min-height: calc(var(--lvh) * 100);
  padding: var(--space-outer);
  padding-top: var(--space-lg);

  @include mixins.mq("md") {
    padding-top: var(--space-xxl);
  }

  &-content {
    position: relative;
    padding-top: var(--space-md);
    grid-column: 1 / 13;
    display: flex;
    flex-direction: column;
    gap: var(--space-md);

    @include mixins.mq("sm") {
      grid-column: 1 / 8;
    }

    @include mixins.mq("md") {
      gap: var(--space-xl);
      grid-column: 1 / 6;
      padding-top: var(--space-lg);
    }

    @include mixins.mq("lg") {
      grid-column: 2 / 6;
    }
  }

  &-title {
    font-weight: 900;
    letter-spacing: 0.02em;
    font-size: var(--font-size-title-sm);

    @include mixins.mq("sm") {
      font-size: var(--font-size-title-md);
    }

    @include mixins.mq("xl") {
      font-size: var(--font-size-title-lg);
    }
  }

  &-thank-you {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding-top: var(--space-md);
    
    @include mixins.mq("md") {
      padding-top: var(--space-lg);
    }

    .thank-you-text {
      font-family: "Urbanist", sans-serif;
      font-weight: 400;
      font-size: var(--font-size-lg);
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .signature-text {
      font-family: "Dancing Script", cursive;
      font-size: 80px;
      line-height: 1;
      transform: rotate(-4deg);
      margin-top: 10px;
      margin-left: 20px;
    }
  }
}
</style>
