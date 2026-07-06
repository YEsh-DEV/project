<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import gsap from 'gsap';

const props = withDefaults(defineProps<{
  texts: string[];
  rotationInterval?: number;
  staggerDuration?: number;
  mainClassName?: string;
  splitLevelClassName?: string;
  elementLevelClassName?: string;
}>(), {
  rotationInterval: 2000,
  staggerDuration: 0.03, // Faster stagger for smoother feel
});

const currentTextIndex = ref(0);
const textWrappers = ref<HTMLElement[]>([]);
const mainContainer = ref<HTMLElement | null>(null);

const splitIntoCharacters = (text: string) => {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), segment => segment.segment);
  }
  return Array.from(text);
};

const elementsList = computed(() => {
  return props.texts.map(text => {
    const words = text.split(' ');
    return words.map((word, i) => ({
      characters: splitIntoCharacters(word),
      needsSpace: i !== words.length - 1
    }));
  });
});

let intervalId: ReturnType<typeof setInterval>;
let isAnimating = false;

const animateText = () => {
  if (isAnimating) return;
  isAnimating = true;

  const previousIndex = currentTextIndex.value;
  const nextIndex = (currentTextIndex.value + 1) % props.texts.length;
  currentTextIndex.value = nextIndex;

  const outWrapper = textWrappers.value[previousIndex];
  const inWrapper = textWrappers.value[nextIndex];

  if (inWrapper && mainContainer.value) {
    // Animate container width to match incoming text
    gsap.to(mainContainer.value, {
      width: inWrapper.scrollWidth,
      duration: 0.5,
      ease: 'power2.out'
    });
  }

  if (outWrapper) {
    const outChars = outWrapper.querySelectorAll('.text-rotate-element');
    gsap.to(outChars, {
      y: '-120%',
      opacity: 0,
      duration: 0.4,
      stagger: props.staggerDuration,
      ease: 'power2.in'
    });
  }

  if (inWrapper) {
    const inChars = inWrapper.querySelectorAll('.text-rotate-element');
    // Ensure they start from the bottom
    gsap.set(inChars, { y: '100%', opacity: 0 });
    gsap.to(inChars, { 
      y: '0%', 
      opacity: 1, 
      duration: 0.5, 
      stagger: props.staggerDuration,
      ease: 'power2.out',
      onComplete: () => {
        isAnimating = false;
      }
    });
  } else {
    isAnimating = false;
  }
};

onMounted(() => {
  // Set initial GSAP states
  textWrappers.value.forEach((el, index) => {
    if (el) {
      if (index === 0) {
        gsap.set(el.querySelectorAll('.text-rotate-element'), { y: '0%', opacity: 1 });
        // Set initial width
        if (mainContainer.value) {
          gsap.set(mainContainer.value, { width: el.scrollWidth });
        }
      } else {
        gsap.set(el.querySelectorAll('.text-rotate-element'), { y: '100%', opacity: 0 });
      }
    }
  });

  if (props.texts.length > 1) {
    intervalId = setInterval(() => {
      animateText();
    }, props.rotationInterval);
  }
});

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId);
  gsap.killTweensOf('.text-rotate-element');
});
</script>

<template>
  <span class="text-rotate" :class="mainClassName">
    <!-- Screen reader sees all texts, or just current. We'll leave current -->
    <span class="text-rotate-sr-only">{{ texts[currentTextIndex] }}</span>
    
    <!-- We stack all texts absolutely, and animate the wrapper's width -->
    <span class="text-rotate-wrapper" aria-hidden="true" ref="mainContainer">
      <!-- Invisible dummy to enforce height -->
      <span style="visibility: hidden; pointer-events: none; opacity: 0; white-space: nowrap;">{{ texts[0] }}</span>
      
      <template v-for="(words, index) in elementsList" :key="index">
        <span 
          class="text-rotate-word-wrapper" 
          ref="textWrappers"
          :data-index="index"
        >
          <span v-for="(wordObj, wordIndex) in words" :key="wordIndex" class="text-rotate-word" :class="splitLevelClassName">
            <span 
              v-for="(char, charIndex) in wordObj.characters" 
              :key="charIndex" 
              class="text-rotate-element"
              :class="elementLevelClassName"
            >
              <span v-if="char === ' '" class="text-rotate-space">&nbsp;</span>
              <template v-else>{{ char }}</template>
            </span>
            <span v-if="wordObj.needsSpace" class="text-rotate-space">&nbsp;</span>
          </span>
        </span>
      </template>
    </span>
  </span>
</template>

<style scoped>
.text-rotate {
  display: inline-flex;
  flex-wrap: wrap;
  white-space: pre-wrap;
  position: relative;
  overflow: hidden; /* Ensures characters rising from y:100% don't peek out */
  vertical-align: bottom; /* Aligns correctly with surrounding text */
}
.text-rotate-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.text-rotate-wrapper {
  display: inline-block; /* Change to block context to accept explicit width */
  position: relative;
  vertical-align: bottom;
  overflow: hidden; /* Ensure it crops out the animating letters */
}
.text-rotate-word-wrapper {
  position: absolute; /* Stack elements absolutely again */
  top: 0;
  left: 0;
  white-space: nowrap; /* Prevent wrapping so scrollWidth is accurate */
  display: inline-flex;
}
.text-rotate-word {
  display: inline-flex;
}
.text-rotate-element {
  display: inline-block;
}
</style>
