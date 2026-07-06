<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import gsap from 'gsap';

const props = withDefaults(defineProps<{
  itemDistance?: number;
  itemScale?: number;
  itemStackDistance?: number;
  stackPosition?: string;
  scaleEndPosition?: string;
  baseScale?: number;
  rotationAmount?: number;
  blurAmount?: number;
}>(), {
  itemDistance: 100,
  itemScale: 0.03,
  itemStackDistance: 30,
  stackPosition: '20%',
  scaleEndPosition: '10%',
  baseScale: 0.85,
  rotationAmount: 0,
  blurAmount: 0,
});

const emit = defineEmits<{
  (e: 'stack-complete'): void;
}>();

const scrollerRef = ref<HTMLDivElement | null>(null);
const stackCompletedRef = ref(false);
const cardsRef = ref<{ card: HTMLElement; wrapper: HTMLElement }[]>([]);
const lastTransformsRef = ref(new Map<number, any>());
let observer: MutationObserver | null = null;

const calculateProgress = (scrollTop: number, start: number, end: number) => {
  if (scrollTop < start) return 0;
  if (scrollTop > end) return 1;
  return (scrollTop - start) / (end - start);
};

const parsePercentage = (value: string | number, containerHeight: number) => {
  if (typeof value === 'string' && value.includes('%')) {
    return (parseFloat(value) / 100) * containerHeight;
  }
  return parseFloat(value as string);
};

const getScrollData = () => {
  return {
    scrollTop: window.scrollY,
    containerHeight: window.innerHeight,
  };
};

// --- Cache layout properties to avoid thrashing ---
const cardTopsRef = ref<number[]>([]);
const endElementTopRef = ref<number>(0);

const getElementOffset = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect();
  return rect.top + window.scrollY;
};

const cacheLayout = () => {
  if (!cardsRef.value.length || !scrollerRef.value) return;
  
  const endElement = scrollerRef.value.querySelector('.scroll-stack-end') as HTMLElement;
  endElementTopRef.value = endElement ? getElementOffset(endElement) : 0;
  
  cardTopsRef.value = cardsRef.value.map(({ wrapper }) => getElementOffset(wrapper));
};

const updateCardTransforms = () => {
  if (!cardsRef.value.length || !scrollerRef.value || cardTopsRef.value.length === 0) return;

  const { scrollTop, containerHeight } = getScrollData();
  const stackPositionPx = parsePercentage(props.stackPosition, containerHeight);
  const scaleEndPositionPx = parsePercentage(props.scaleEndPosition, containerHeight);

  const endElementTop = endElementTopRef.value;
  const firstCardTop = cardTopsRef.value[0] ?? 0;
  const stackPinStart = firstCardTop - stackPositionPx;
  const stackPinEnd = endElementTop - containerHeight / 2;
  const stackProgress = calculateProgress(scrollTop, stackPinStart, stackPinEnd);
  
  // Drift the entire stack upwards by the total accumulated stack distance so the last card perfectly fits
  const maxGlobalShift = (cardsRef.value.length - 1) * props.itemStackDistance;
  // We add a little extra multiplier (e.g. 1.2) to give the bottom cards even more breathing room
  const globalShiftUp = stackProgress * (maxGlobalShift * 1.5);

  cardsRef.value.forEach(({ card }, i) => {
    // Use cached wrapper offset
    const cardTop = cardTopsRef.value[i] ?? 0;
    const triggerStart = cardTop - stackPositionPx - props.itemStackDistance * i;
    const triggerEnd = cardTop - scaleEndPositionPx;
    const pinStart = cardTop - stackPositionPx - props.itemStackDistance * i;
    const pinEnd = endElementTop - containerHeight / 2;

    const scaleProgress = calculateProgress(scrollTop, triggerStart, triggerEnd);
    const targetScale = props.baseScale + i * props.itemScale;
    const scale = 1 - scaleProgress * (1 - targetScale);
    const rotation = props.rotationAmount ? i * props.rotationAmount * scaleProgress : 0;

    let blur = 0;
    if (props.blurAmount) {
      let topCardIndex = 0;
      for (let j = 0; j < cardsRef.value.length; j++) {
        const jCardTop = cardTopsRef.value[j] ?? 0;
        const jTriggerStart = jCardTop - stackPositionPx - props.itemStackDistance * j;
        if (scrollTop >= jTriggerStart) {
          topCardIndex = j;
        }
      }

      if (i < topCardIndex) {
        const depthInStack = topCardIndex - i;
        blur = Math.max(0, depthInStack * props.blurAmount);
      }
    }

    let translateY = -globalShiftUp;
    const isPinned = scrollTop >= pinStart && scrollTop <= pinEnd;

    if (isPinned) {
      translateY = scrollTop - cardTop + stackPositionPx + props.itemStackDistance * i - globalShiftUp;
    } else if (scrollTop > pinEnd) {
      translateY = pinEnd - cardTop + stackPositionPx + props.itemStackDistance * i - globalShiftUp;
    }

    const newTransform = {
      translateY: Math.round(translateY * 100) / 100,
      scale: Math.round(scale * 1000) / 1000,
      rotation: Math.round(rotation * 100) / 100,
      blur: Math.round(blur * 100) / 100
    };

    const lastTransform = lastTransformsRef.value.get(i);
    const hasChanged =
      !lastTransform ||
      Math.abs(lastTransform.translateY - newTransform.translateY) > 0.1 ||
      Math.abs(lastTransform.scale - newTransform.scale) > 0.001 ||
      Math.abs(lastTransform.rotation - newTransform.rotation) > 0.1 ||
      Math.abs(lastTransform.blur - newTransform.blur) > 0.1;

    if (hasChanged) {
      const transform = `translate3d(0, ${newTransform.translateY}px, 0) scale(${newTransform.scale}) rotate(${newTransform.rotation}deg)`;
      const filter = newTransform.blur > 0 ? `blur(${newTransform.blur}px)` : '';

      card.style.transform = transform;
      card.style.filter = filter;

      lastTransformsRef.value.set(i, newTransform);
    }

    if (i === cardsRef.value.length - 1) {
      const isInView = scrollTop >= pinStart && scrollTop <= pinEnd;
      if (isInView && !stackCompletedRef.value) {
        stackCompletedRef.value = true;
        emit('stack-complete');
      } else if (!isInView && stackCompletedRef.value) {
        stackCompletedRef.value = false;
      }
    }
  });
};

const initCards = () => {
  const scroller = scrollerRef.value;
  if (!scroller) return;

  const cards = Array.from(scroller.querySelectorAll('.scroll-stack-card')) as HTMLElement[];
  const wrappers = Array.from(scroller.querySelectorAll('.scroll-stack-card-wrapper')) as HTMLElement[];
  
  if (cards.length === 0) return;

  cardsRef.value = cards.map((card, i) => ({ card, wrapper: wrappers[i] || card }));

  cards.forEach((card, i) => {
    if (i < cards.length - 1) {
      card.style.marginBottom = `${props.itemDistance}px`;
    }
    card.style.willChange = 'transform, filter';
    card.style.transformOrigin = 'top center';
    card.style.backfaceVisibility = 'hidden';
    card.style.transform = 'translateZ(0)';
    // @ts-ignore
    card.style.webkitTransform = 'translateZ(0)';
    card.style.perspective = '1000px';
    // @ts-ignore
    card.style.webkitPerspective = '1000px';
  });

  cacheLayout();
};

onMounted(() => {
  initCards();

  if (scrollerRef.value) {
    observer = new MutationObserver(() => {
      initCards();
    });
    observer.observe(scrollerRef.value, { childList: true, subtree: true });
  }
  
  window.addEventListener('resize', cacheLayout);

  gsap.ticker.add(updateCardTransforms);
});

onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect();
  }
  window.removeEventListener('resize', cacheLayout);
  gsap.ticker.remove(updateCardTransforms);
  cardsRef.value = [];
  lastTransformsRef.value.clear();
  stackCompletedRef.value = false;
});
</script>

<template>
  <div class="scroll-stack-scroller" ref="scrollerRef">
    <div class="scroll-stack-inner">
      <slot></slot>
      <!-- Spacer so the last pin can release cleanly -->
      <div class="scroll-stack-end"></div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.scroll-stack-scroller {
  position: relative;
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
}

.scroll-stack-inner {
  padding-bottom: 50vh;
}

.scroll-stack-end {
  width: 100%;
  height: 1px;
}
</style>
