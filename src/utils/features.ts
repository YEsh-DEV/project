export const features = {
  sounds: true,
  music: false,
  introWave: true,
  startProject: false,
} as const;

export const isFeatureEnabled = (feature: keyof typeof features) => {
  return features[feature];
};
