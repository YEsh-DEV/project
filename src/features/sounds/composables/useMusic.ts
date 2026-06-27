import { onMounted, onUnmounted, watchEffect } from "vue";
import { path } from "../../../composables/useRouteObserver";
import gsap from "gsap";
import { BASE_VOLUMES, musicTracks } from "../definitions/music";
import { sceneWeights } from "../../../animations/scenes";
import { sizes } from "../../../utils/sizes";
import { howlerUnlocked, soundsEnabled } from "./useHowler";
import { clamp } from "../../../utils/math";
import { isFeatureEnabled } from "../../../utils/features";
import { useAgent } from "../../../composables/useAgent";

import type { MusicTrack } from "../types";

export const useMusic = () => {
  const { isTouch } = useAgent();

  const tickVolumes = () => {
    // Background music disabled - keep both tracks silent
    musicTracks.luci.volume(0);
    musicTracks.about.volume(0);
  };

  const tick = () => {
    if (!sizes.visible) return;
    if (!soundsEnabled.value || !howlerUnlocked.value || isTouch.value) return;
    tickVolumes();
  };

  // Background music (luci + ambient-pads) disabled.
  // Keyboard, scroll, birds, gasp and snore sounds are unaffected
  // because they are managed by separate composables (useHowler, useClickSounds, etc.)
  const play = (_trackId: MusicTrack) => {
    // intentionally disabled
  };

  watchEffect(() => {
    if (!isFeatureEnabled("sounds")) return;
    if (!howlerUnlocked.value || !soundsEnabled.value || isTouch.value) return;

    play("luci");
    play("about");
  });

  onMounted(() => {
    if (!isFeatureEnabled("sounds")) return;
    gsap.ticker.add(tick);
  });

  onUnmounted(() => {
    if (!isFeatureEnabled("sounds")) return;
    gsap.ticker.remove(tick);
    musicTracks.luci.stop();
    musicTracks.about.stop();
  });
};
