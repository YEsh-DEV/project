<script setup lang="ts">
import ImageText from "./ImageText.vue";
import Text from "./Text.vue";
import List from "./List.vue";
import Media from "./Media.vue";
import MetricsStrip from "./blocks/MetricsStrip.vue";
import ArchitectureFlow from "./blocks/ArchitectureFlow.vue";
import IncidentLog from "./blocks/IncidentLog.vue";
import DecisionGrid from "./blocks/DecisionGrid.vue";
import BenchmarkBars from "./blocks/BenchmarkBars.vue";

import type { ProjectComponents, ProjectComponentProps } from "../types";

type Props = ProjectComponentProps & {
  index: number;
};

const { type, props, index } = defineProps<Props>();

const components = {
  imageText: ImageText,
  text: Text,
  list: List,
  media: Media,
  metricsStrip: MetricsStrip,
  architectureFlow: ArchitectureFlow,
  incidentLog: IncidentLog,
  decisionGrid: DecisionGrid,
  benchmarkBars: BenchmarkBars,
} as const satisfies Record<keyof ProjectComponents, any>;

const Component = components[type];
</script>

<template>
  <Component v-bind="props" :index="index" />
</template>
